"""Rugix Admin manages a Rugix system through the Rugix Ctrl daemon.

The daemon permits commits, reboots, app lifecycle operations, and insecure
installations, but not factory resets. The production policy test disables
insecure installations and requires signatures from a test root.
"""

from __future__ import annotations

import subprocess
import uuid
from collections.abc import Callable
from pathlib import Path
from typing import Any

import pytest
from rugix_testkit import BakeryBuilder, RugixCtrl, VMHandle

from admin_api import AdminApi

APP_NAME = "hello"
REMOTE_APP_BUNDLE = "/tmp/hello.rugixb"
REMOTE_ROOT_CERT = "/etc/rugix/root.crt"


@pytest.fixture(scope="module")
def update_bundle(bakery: BakeryBuilder) -> Path:
    return bakery.bake_bundle("admin")


@pytest.fixture(scope="module")
def app_bundle(bakery: BakeryBuilder, rugix_project: Path) -> Path:
    """A generic app bundle packed with the Bundler of the Bakery image."""
    output = rugix_project / "build" / "hello.rugixb"
    output.unlink(missing_ok=True)
    pack = ["bundler", "apps", "pack", "generic", "--app", APP_NAME]
    relative_output = str(output.relative_to(rugix_project))
    bakery.run([*pack, "apps/hello/orchestrator", relative_output])
    return output


@pytest.fixture(scope="module")
def update_keys(rugix_project: Path) -> Path:
    """Directory with ``root.crt``, ``signer.crt``, which the root issued, and
    the signer's key."""
    keys = rugix_project / "build" / "keys"
    if not (keys / "signer.crt").exists():
        _generate_update_keys(keys)
    return keys


@pytest.fixture(scope="module")
def signed_update_bundle(
    bakery: BakeryBuilder, rugix_project: Path, update_bundle: Path, update_keys: Path
) -> Path:
    return _sign(bakery, rugix_project, update_bundle, update_keys)


@pytest.fixture(scope="module")
def signed_app_bundle(
    bakery: BakeryBuilder, rugix_project: Path, app_bundle: Path, update_keys: Path
) -> Path:
    return _sign(bakery, rugix_project, app_bundle, update_keys)


def test_updates_system(
    update_bundle: Path,
    admin: AdminApi,
    vm: VMHandle,
    rugix: RugixCtrl,
    bundle_url: Callable[[Path], str],
) -> None:
    """Serve the frontend and report the daemon policy. Install an update from
    a URL, reboot into it, and commit it. A denied action fails its job with
    the daemon's reason."""
    assert admin.get("/api/health") == {"status": "ok"}
    assert "/assets/" in admin.get_text("/")
    assert admin.get("/api/daemon") == {
        "dangerouslyInsecure": True,
        "features": {
            "factoryReset": False,
            "systemCommit": True,
            "systemReboot": True,
            "appLifecycle": True,
        },
    }

    denied = admin.finish(admin.post("/api/system/actions/factory-reset")["job"]["id"])
    assert denied["status"]["status"] == "failed"
    assert "factory reset operations are disabled" in denied["status"]["message"]

    job_id = str(uuid.uuid4())
    admin.post(
        f"/api/system/update/{job_id}/url?insecureSkipBundleVerification=true&reboot=set",
        {"url": bundle_url(update_bundle)},
    )
    admin.wait_for_job(job_id)
    events = admin.events(job_id)
    progress = [
        event["progress"] for event in events if event["type"] == "install-progress"
    ]
    assert progress and progress[-1] == 100
    assert not any(
        event["line"].startswith('{"event"')
        for event in events
        if event["type"] == "job-output"
    ), "Rugix Admin passed structured Rugix Ctrl events through as output"
    rugix.assert_boot(default="a", active="a")

    admin.post_disconnecting("/api/system/actions/reboot")
    vm.wait_for_reboot()
    rugix.assert_boot(default="a", active="b")

    admin.wait_until_ready()
    admin.wait_for_job(admin.post("/api/system/actions/commit")["job"]["id"])
    rugix.assert_boot(default="b", active="b")


def test_manages_app_lifecycle(
    app_bundle: Path,
    admin: AdminApi,
    vm: VMHandle,
) -> None:
    """Install an uploaded app and walk it through its lifecycle."""
    vm.upload(app_bundle, REMOTE_APP_BUNDLE)
    job_id = str(uuid.uuid4())
    admin.upload(
        f"/api/apps/install/{job_id}?insecureSkipBundleVerification=true",
        REMOTE_APP_BUNDLE,
    )
    admin.wait_for_job(job_id)
    info = _app_info(admin)
    assert info["status"]["state"] == "running"
    assert (info["lifecycle"]["state"], info["lifecycle"]["generation"]) == (
        "active",
        1,
    )
    assert info["orchestrator"] == "generic"

    _app_action(admin, "deactivate")
    info = _app_info(admin)
    assert (info["status"]["state"], info["lifecycle"]["state"]) == (
        "stopped",
        "inactive",
    )

    events = _app_action(admin, "activate?generation=1")
    results = [event for event in events if event["type"] == "app-activation-result"]
    assert [(result["generation"], result["outcome"]) for result in results] == [
        (1, "activated")
    ]
    assert _app_info(admin)["lifecycle"]["state"] == "active"

    _app_action(admin, "stop")
    info = _app_info(admin)
    assert (info["status"]["state"], info["lifecycle"]["state"]) == (
        "stopped",
        "active",
    )
    _app_action(admin, "start")
    assert _app_info(admin)["status"]["state"] == "running"

    admin.wait_for_job(admin.post("/api/apps/actions/gc")["job"]["id"])
    _app_action(admin, "remove")
    assert APP_NAME not in {app["name"] for app in admin.get("/api/apps")["apps"]}


def test_enforces_production_policy(
    update_bundle: Path,
    signed_update_bundle: Path,
    app_bundle: Path,
    signed_app_bundle: Path,
    update_keys: Path,
    admin: AdminApi,
    vm: VMHandle,
    rugix: RugixCtrl,
    bundle_url: Callable[[Path], str],
) -> None:
    """Without `dangerously-insecure`, Rugix Admin installs only signed system
    and app bundles and cannot skip their verification. Started as root, Rugix
    Admin refuses to run."""
    vm.upload(update_keys / "root.crt", REMOTE_ROOT_CERT)
    ctrl_config = f'[signatures]\nroots = ["{REMOTE_ROOT_CERT}"]\n'
    vm.run(["sh", "-c", f"printf '%s' '{ctrl_config}' >/etc/rugix/ctrl.toml"])
    vm.run(
        [
            "sed",
            "-i",
            "s/^dangerously-insecure = true$/dangerously-insecure = false/",
            "/etc/rugix/daemon.toml",
        ]
    )
    vm.run(["systemctl", "restart", "rugix-ctrl-daemon", "rugix-admin"])
    admin.wait_until_ready()
    assert admin.get("/api/daemon")["dangerouslyInsecure"] is False

    # A Rugix Admin that does not refuse would serve until the timeout.
    as_root = vm.run(
        ["timeout", "10", "rugix-admin", "--address", "127.0.0.1:0"],
        check=False,
        hide=True,
    )
    assert not as_root.ok
    assert "refusing to run as root" in as_root.stderr

    skipped = _install_system_from_url(
        admin, bundle_url(update_bundle), "insecureSkipBundleVerification=true&"
    )
    assert skipped["status"]["status"] == "failed"
    assert "security overrides are disabled" in skipped["status"]["message"]
    unsigned = _install_system_from_url(admin, bundle_url(update_bundle))
    assert unsigned["status"]["status"] == "failed"
    signed = _install_system_from_url(admin, bundle_url(signed_update_bundle))
    assert signed["status"]["status"] == "succeeded", signed["status"]
    rugix.assert_boot(default="a", active="a")

    assert _upload_app(admin, vm, app_bundle)["status"]["status"] == "failed"
    installed = _upload_app(admin, vm, signed_app_bundle)
    assert installed["status"]["status"] == "succeeded", installed["status"]
    assert _app_info(admin)["lifecycle"]["state"] == "active"


def _install_system_from_url(admin: AdminApi, url: str, query: str = "") -> Any:
    """Install a system bundle without changing the boot selection and return
    the finished job."""
    job_id = str(uuid.uuid4())
    admin.post(f"/api/system/update/{job_id}/url?{query}reboot=no", {"url": url})
    return admin.finish(job_id)


def _upload_app(admin: AdminApi, vm: VMHandle, bundle: Path) -> Any:
    """Install an app bundle as an upload and return the finished job."""
    vm.upload(bundle, REMOTE_APP_BUNDLE)
    job_id = str(uuid.uuid4())
    admin.upload(f"/api/apps/install/{job_id}", REMOTE_APP_BUNDLE)
    return admin.finish(job_id)


def _sign(bakery: BakeryBuilder, project: Path, bundle: Path, keys: Path) -> Path:
    """Sign *bundle* with the signer key using the Bundler of the Bakery image."""
    output = project / "build" / f"signed-{bundle.parent.name}-{bundle.name}"
    paths = [bundle, keys / "signer.crt", keys / "signer.key", output]
    relative = [str(path.relative_to(project)) for path in paths]
    bakery.run(["bundler", "signatures", "sign", *relative])
    return output


def _generate_update_keys(keys: Path) -> None:
    keys.mkdir(parents=True, exist_ok=True)
    ec_key = ["ecparam", "-name", "prime256v1", "-genkey", "-noout", "-out"]
    _openssl(keys, *ec_key, "root.key")
    _openssl(
        keys,
        *["req", "-x509", "-new", "-key", "root.key", "-out", "root.crt"],
        *["-days", "3650", "-subj", "/CN=Update CA"],
    )
    _openssl(keys, *ec_key, "signer.key")
    _openssl(
        keys,
        *["req", "-new", "-key", "signer.key", "-out", "signer.csr"],
        *["-subj", "/CN=Update Signer"],
    )
    (keys / "signer.ext").write_text(
        "basicConstraints=CA:FALSE\nkeyUsage=digitalSignature\n"
    )
    _openssl(
        keys,
        *["x509", "-req", "-in", "signer.csr", "-CA", "root.crt", "-CAkey", "root.key"],
        *["-CAcreateserial", "-out", "signer.crt", "-days", "3650"],
        *["-extfile", "signer.ext"],
    )


def _openssl(keys: Path, *args: str) -> None:
    subprocess.run(["openssl", *args], cwd=keys, check=True, capture_output=True)


def _app_info(admin: AdminApi) -> Any:
    return admin.get(f"/api/apps/{APP_NAME}")


def _app_action(admin: AdminApi, action: str) -> list[dict[str, Any]]:
    """Run an app action and return the events of its job."""
    job = admin.post(f"/api/apps/{APP_NAME}/actions/{action}")["job"]
    admin.wait_for_job(job["id"])
    return admin.events(job["id"])
