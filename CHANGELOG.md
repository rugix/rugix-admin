# Changelog

## Unreleased

- Add Bash, Fish and Zsh completions for `rugix-admin`.
- Redesign the web interface. Rugix Admin now embeds the Inter and JetBrains
  Mono fonts, which are licensed under the SIL Open Font License 1.1.
- Remove the build version from the top bar. `rugix-admin --version` and
  `GET /api/info` still report it.
- API clients must send `X-Rugix-Admin: 1` with every POST and use UUIDs for
  client-supplied installation job IDs.
- Add the `allowed-hosts` setting for access by DNS name. IP literals and
  `localhost` are accepted by default.
- Restrict how browsers load and embed Rugix Admin, and bound job history,
  concurrent operations, JSON request sizes, and job output line lengths.
- On new standalone installations, enable system commit and reboot by default.
  Set `RUGIX_DAEMON_FEATURES` to select the daemon features to enable.
- Remove the "Allow missing block index" install option and the
  `insecureAllowMissingBlockIndex` install parameter, which Rugix Ctrl no longer
  supports. Rugix Ctrl refuses payloads without a block index.
- Refuse to run as root. As root, Rugix Ctrl performs operations itself, so the
  daemon's policy would not apply. The provided service definitions already run
  Rugix Admin under an unprivileged account.
- Upload routes take the bundle as the raw request body with
  `Content-Type: application/octet-stream` instead of a multipart form.
- Remove the `rootCert` install parameter, which made Rugix Ctrl read a
  caller-chosen file on the device.
- Accept only bundle URLs that start with `http://` or `https://` in lowercase,
  which Rugix Ctrl downloads instead of opening as a file.
- Pass client-supplied values to Rugix Ctrl so that it never parses them as
  options, for example, app names that start with a hyphen.
- Update `serde_json` to 1.0.157 and `tokio` to 1.54.2, which fix
  RUSTSEC-2026-0649, RUSTSEC-2026-0650, RUSTSEC-2026-0659, and
  RUSTSEC-2026-0386.
- The Nix flake builds with NixOS 26.11 and the current Rugix, and fetches the
  frontend dependencies with version 5 of the pnpm fetcher, which 26.11
  requires for pnpm 11.

## 0.6.0 - 2026-11-02

Behavior Changes:

- Require Rugix Ctrl 1.4.0 or later. Follow its application inspection format, which reports persisted state as `lifecycle` instead of `state`. Upgrade Rugix Ctrl before upgrading Rugix Admin.

- Add a Nix flake with frontend and backend source builds, an overlay, and a NixOS service module. Pin Rugix Ctrl to 1.4.0.
- Report the orchestrator of an application's current generation through the applications API.
- Report the application configuration revisions that Rugix Ctrl tracks: the revision each generation last activated with, the revision of the active deployment, and the desired revision. These were silently dropped before, because the application state contract had drifted from Rugix Ctrl's.
- Tolerate an application generation without recorded metadata, whose creation timestamp Rugix Ctrl now omits rather than reporting as an empty string.
- Report the reason of a failed Rugix Ctrl command in a job's failure message, for example, a daemon policy denial. Failure messages showed a source location of Rugix Ctrl's error report instead.

## 0.5.0 - 2026-08-21

- Move Rugix Admin into its own repository with a standalone installer and
  release pipeline.
- Introduce a redesigned interface for managing system updates, applications,
  and component compatibility from a single embedded web application.
- Expand privileged operations and improve progress, diagnostics, failure, and
  device-state reporting across the API and interface.
- Define configuration and HTTP contracts in Sidex and strengthen typed Rugix
  Ctrl integration and contextual error reporting.
- Use safer deployment defaults with loopback-only binding, an unprivileged
  service account, restricted daemon access, and visible security-policy status.
- Refresh dependencies and add reproducible release versioning, combined
  frontend and backend SBOMs, signed provenance, and browser-driven CI tests.
