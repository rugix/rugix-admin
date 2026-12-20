# System Tests

The system tests run Rugix Admin on a real Rugix system. They bake an
operating system image with Rugix Bakery that contains Rugix Admin and the
privileged Rugix Ctrl daemon, boot it in a QEMU virtual machine (VM), and call
the Rugix Admin API from inside the VM to install a system update, reboot into
it, commit it, and manage an app's lifecycle. Another test disables the
daemon's insecure mode and checks that only signed bundles install. The tests
use [Rugix Testkit](https://github.com/rugix/rugix-testkit), which documents
the available fixtures.

## Running the Tests

The mise test task obtains QEMU, OVMF, mtools, and OpenSSL
from the pinned Nix environment. Install Nix with flakes enabled, mise,
and the repository's Python tools with `mise install`. The host must support
Podman or Docker for Rugix Bakery's container builds.

The tests install the musl build of Rugix Admin from
`../build/binaries/x86_64-unknown-linux-musl/rugix-admin`. Set
`RUGIX_ADMIN_BINARY` to test a different build. Rugix Ctrl comes from the Bakery
image named by `RUGIX_BAKERY_IMAGE`, which must be available locally. From the
repository root, run:

```sh
mise run build x86_64-unknown-linux-musl
export RUGIX_BAKERY_IMAGE=ghcr.io/rugix/rugix-bakery:branch-main
podman pull "$RUGIX_BAKERY_IMAGE"
mise run test:system
```

The serial output and command history of each test's VM end up in
`test-outputs/`.
