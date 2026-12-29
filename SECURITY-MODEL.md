# Rugix Admin Security Model

> [!WARNING]
> This model describes the first Rugix Admin release after 0.6.0, used with
> the first Rugix Ctrl release after 1.5.1. Rugix Admin 0.6.0 and earlier lack
> the browser protections, the resource limits, and the safeguards for running
> Rugix Ctrl. Never run them as root: Rugix Ctrl then performs operations
> itself, so anyone who can reach Rugix Admin can install unverified bundles.
> Rugix Ctrl 1.5.1 lacks the product and minimum-version checks and the
> daemon's time limits.
>
> Two changes are still pending:
>
> 1. **Rugix Ctrl version:** once that Rugix Ctrl release exists, the Nix
>    flake pins it. Until then, it pins Rugix Ctrl 1.4.0.
> 2. **Required review:** branch protection requires a code owner's review.

This document explains what Rugix Admin protects, against whom, and where its
protection ends. It is written for three groups of readers:

- **Contributors and reviewers** judge changes against it. The code that
  implements its protections is listed in [`CODEOWNERS`](.github/CODEOWNERS).
- **Integrators** who ship Rugix Admin on their devices learn which protections
  it provides and what their product must do. The
  [secure deployment guide](https://rugix.org/docs/admin/security) explains how
  to configure Rugix Admin accordingly.
- **Security researchers** can tell a vulnerability from intended behavior.
  Please report vulnerabilities privately, as the
  [security policy](https://github.com/rugix/.github/blob/main/SECURITY.md#reporting-a-vulnerability)
  describes.

The model covers the code in this repository at the same commit: the Rugix
Admin service, its embedded web interface, and the NixOS module in
[`nix/`](nix). Rugix Ctrl and its privileged daemon are covered by the
[Rugix security model](https://github.com/rugix/rugix/blob/main/SECURITY-MODEL.md),
which this model builds on. The installer in [`installer/`](installer), which
sets up evaluation systems, is not covered.

## What Rugix Admin Does

Rugix Admin is a web interface for operating a single device that runs Rugix
Ctrl. Operators use it in a browser to inspect the system, install system and
app updates from an upload or a URL, and, where the device permits it, manage
apps, commit, reboot, and reset the device. Rugix Admin runs on the device as
an unprivileged service. It performs no privileged operation itself: for each
query and operation, it runs `rugix-ctrl`, which forwards the request to the
privileged Rugix Ctrl daemon.

Rugix Admin has no authentication and no TLS. Anyone who can reach it acts as
a client of the daemon: Rugix Admin's API defines which requests they can
make, and the daemon's policy decides which of them it admits. The Rugix
security model treats daemon clients as untrusted: by default, they can query
the device and install bundles that pass Rugix Ctrl's checks, and nothing else.
Rugix Admin's security rests on keeping it that way, so that Rugix Admin cannot
be used for anything that the daemon would not allow any untrusted client.

Installing Rugix Admin thus extends the daemon's socket group to everyone who
can reach it. On such a device, the daemon's policy must be safe for untrusted
clients, whoever else belongs to the group.

Rugix Admin is part of a product. The **integrator** who builds the product
decides whether to include it, on which addresses it listens, who can reach
it, and which operations the daemon permits. **Operators** are the people who
use it, for example service technicians or the device's owner.

## Trust Model

```mermaid
flowchart LR
    subgraph outside["Outside the device"]
        direction TB
        O["Browsers"]
        S["Other websites"]
    end
    subgraph device["Device"]
        direction TB
        A["Rugix Admin<br/>(unprivileged)"]
        C["Rugix Ctrl daemon<br/>(root)"]
        L["Local users<br/>and services"]
    end
    O -- "HTTP" --> A
    S -. "requests through<br/>a visitor's browser" .-> A
    L -- "TCP port" --> A
    A -- "daemon socket" --> C
```

Rugix Admin **trusts**:

- **Root and the configuration.** `/etc/rugix/admin.toml`, the service
  definition, and the daemon's policy come from the integrator. Anyone who can
  change them controls what Rugix Admin can do.
- **The Rugix Ctrl daemon.** Rugix Admin relies on the daemon to authorize
  operations and to check bundles. It adds no access control of its own.
- **The browser of each visitor,** including its extensions. Rugix Admin
  defends against other websites that the browser loads, not against the
  browser itself.

Rugix Admin does **not trust**:

- **Anyone who can reach its port.** This includes every network peer that can
  connect to its address and every local user and service on the device, even
  when Rugix Admin listens only on loopback. They are untrusted daemon
  clients.
- **Networks** between browsers and the device. Anyone on them may observe or
  modify traffic.
- **Other websites** that a visitor's browser loads while it can reach the
  device.
- **Content that it displays,** such as app names, app metadata, and log
  output, which may originate from bundles, download servers, or other
  clients.
- **Its own supply chain.** Dependencies and the build of releases are
  protected as described in [Development and Release](#development-and-release).

## Threats

Each untrusted party has its own ways to attack the device through Rugix
Admin. The guarantees below refer to these threats by number.

**Anyone who can reach Rugix Admin.** Rugix Admin is a member of the daemon's
socket group, and every network peer and local process that can connect to its
port can use it. Such a party may try to perform operations beyond those of an
untrusted daemon client, for example to install a bundle that the device's
signature policy refuses, to skip a check, or to reach an operation that the
daemon's policy disables (**T1**<a id="t1"></a>). Requests carry values, such
as app names and URLs, that Rugix Admin passes to Rugix Ctrl, and a crafted
value may try to add options that the API does not offer
(**T2**<a id="t2"></a>). Large or slow requests and many concurrent operations
may try to exhaust the device's memory, its processes, or the operations that
Rugix Admin runs at a time (**T3**<a id="t3"></a>).

**Network attackers.** Anyone on a network between a browser and the device can
read and modify unencrypted traffic. Beyond acting as a client, they may
deceive operators, for example by faking the displayed device state or job
results, or by replacing an uploaded bundle with another authentic one, such
as an older release (**T4**<a id="t4"></a>). Rugix Admin does not address this
threat. Only an access layer that encrypts does, as
[What Integrators Must Do](#what-integrators-must-do) describes.

**Malicious websites.** A browser that can reach the device may belong to
someone on a network that an attacker cannot reach, and every website that the
browser loads can make it send requests. Such a website may submit
state-changing requests through the browser, extending Rugix Admin's audience
to everyone on the Internet who can lure a visitor (**T5**<a id="t5"></a>). It
may also use DNS rebinding, in which a name that the attacker controls first
resolves to the attacker's server and then to the device. Rugix Admin then
appears to be part of the attacker's site, so the site can read its responses
and submit requests (**T6**<a id="t6"></a>). A website may also embed Rugix
Admin in a frame and trick the visitor into clicking its controls
(**T7**<a id="t7"></a>).

**Malicious content.** App names, app metadata, and log lines that Rugix Admin
displays may come from bundles, download servers, or other clients. Crafted
content may try to run script in a visitor's browser or to hide or fake
information through terminal control sequences (**T8**<a id="t8"></a>).

**Attackers who compromise releases.** An attacker who compromises one of Rugix
Admin's Rust or frontend dependencies or its build can reach every device that
ships the affected release (**T9**<a id="t9"></a>).

## Guarantees

### Delegation to the Daemon

**Guarantee.** Anyone who can reach Rugix Admin can perform only the
operations that its API defines, and only as far as the Rugix Ctrl daemon
allows its clients. This addresses [T1](#t1) and [T2](#t2).

**How it holds.** Rugix Admin runs under an unprivileged service account whose
only privilege is membership in the daemon's socket group. It refuses to
start the HTTP service as root, where `rugix-ctrl` would perform operations
itself instead of forwarding them to the daemon. Like `--help`,
`rugix-admin completions` prints built-in information and exits before the
service checks its user ID, reads configuration or opens a listening socket.

The service runs `rugix-ctrl` directly, without a shell,
with each value as a separate argument. Client-supplied positional arguments,
such as app names and URLs, follow `--`, and client-supplied option values,
such as a boot group, are passed in `--option=value` form, so Rugix Ctrl
cannot parse them as options. URLs must start with lowercase `http://` or
`https://`, so Rugix Ctrl downloads them instead of opening them as files,
and uploads reach Rugix Ctrl on its standard input. Callers therefore cannot
supply a local file path as an install input or a certificate override.

The daemon then applies its policy and Rugix Ctrl's checks, as the Rugix
security model describes. The API offers some overrides that Rugix Ctrl
supports, such as skipping bundle verification, but the daemon refuses them
unless it is configured with `dangerously-insecure = true`. The interface
hides operations that the daemon does not allow, but the daemon enforces its
policy regardless.

**Verification.**

- Unit tests in `crates/apps/rugix-admin/src/ctrl_args.rs` for values that
  start with a hyphen, and in
  `crates/apps/rugix-admin/src/operation_options.rs` for install options and
  URLs with other schemes or uppercase schemes.
- Browser tests in `frontend/tests/e2e/test_admin.py` for the exact Rugix Ctrl
  arguments of each operation.
- System tests: `tests/test_admin.py` runs Rugix Admin under its service
  account with the real daemon. With `dangerously-insecure` disabled, it
  installs signed system and app bundles and checks that the daemon refuses
  unsigned bundles and verification overrides. It also checks that Rugix Admin
  refuses to run as root and that the daemon refuses an operation that its
  policy disables.

**Limits.** Rugix Admin makes everyone who can reach it a daemon client,
whether or not they belong to the daemon's socket group. With the daemon's
default policy, such a client can do the following:

- Install any bundle that passes Rugix Ctrl's checks, even if the
  `system-reboot` feature is disabled. A full system update reboots the device
  into the new version by default, an incremental system update applies its
  payloads without a reboot, and an app update activates the app. Without a
  configured product and minimum versions, this includes older and foreign
  authentic bundles.
- Make the device download from any HTTP or HTTPS URL, so that it sends
  requests to anything it can reach.
- Hold Rugix Admin's operation slots for as long as an upload or a download
  keeps making progress, which delays other operations through Rugix Admin.
  With an authentic system bundle, the client also holds the daemon's update
  lock, which delays other system updates.
- Read the device's state, its apps, and the output of the operations that
  Rugix Admin has run.

Each feature that the daemon's policy enables, such as factory resets, is
available to the same audience. Rugix Admin does not restrict who may use an
operation that the daemon admits. The daemon attributes every request to
Rugix Admin's account, and Rugix Admin does not record who sent it, so the
device's logs cannot tell which client triggered an operation.

### Browser Isolation

**Guarantee.** Other websites cannot use a visitor's browser to change state
through Rugix Admin or to read its responses, and displayed content cannot run
script. Rugix Admin's audience is therefore limited to those who can reach it
directly. This holds as long as `allowed-hosts` lists only names that the
integrator controls and any proxy in front of Rugix Admin passes on the
browser's `Host` or accepts only such names itself. It addresses [T5](#t5),
[T6](#t6), [T7](#t7), and [T8](#t8).

**How it holds.**

- **Host check.** Rugix Admin accepts only requests whose `Host` is an IP
  literal, `localhost`, or a name in `allowed-hosts`. A rebinding attack uses a
  name that the attacker controls, so Rugix Admin refuses its requests
  ([T6](#t6)).
- **Same-origin requests.** Every state-changing API request must carry the
  `X-Rugix-Admin: 1` header, and its `Sec-Fetch-Site` must be absent,
  `same-origin`, or `none`. A browser sends a custom header to another origin
  only after a CORS preflight, which Rugix Admin never approves, so other
  websites cannot submit such requests ([T5](#t5)).
- **Response headers.** A content security policy allows only Rugix Admin's own
  scripts, styles, and connections and forbids framing, which
  `X-Frame-Options: DENY` repeats for older browsers ([T7](#t7)).
  `X-Content-Type-Options: nosniff` and `Referrer-Policy: no-referrer` apply to
  every response.
- **Rendering.** The interface renders all content as text through React,
  never as HTML. Rugix Admin removes terminal control sequences from log
  output before it stores or sends it ([T8](#t8)).

**Verification.** Unit tests in `crates/apps/rugix-admin/src/main.rs` cover the
host check, the `X-Rugix-Admin` header and fetch metadata, and the security
headers. Unit tests in `crates/apps/rugix-admin/src/terminal_output.rs` cover
control sequences.

**Limits.** A compromised browser or a malicious extension can use Rugix Admin
like any other client. Every IP literal passes the host check, because
rebinding requires a name. A proxy that rewrites every incoming `Host` to one
that Rugix Admin accepts, such as `localhost`, disables the host check.
Read-only requests need no header, so other websites can make a browser send
them, and thereby start Rugix Ctrl queries, but cannot read the responses.
Rugix Admin keeps Unicode formatting characters, such as bidirectional
overrides, so crafted app names and log lines can still reorder how text
appears.

### Bounded Resources

**Guarantee.** Rugix Admin bounds the request data it buffers, the number of
`rugix-ctrl` processes it runs at a time, and the jobs and events it keeps.
This addresses [T3](#t3).

**How it holds.** Rugix Admin waits at most 30 seconds for request headers and
limits JSON bodies to 64 KiB. Uploads carry the bundle as the raw request
body, which Rugix Admin streams to Rugix Ctrl without buffering it. It runs at
most four operations and eight queries at a time, keeps at most 50 jobs and
512 events per job, and truncates log lines after 16 KiB.

**Verification.** Unit tests in `crates/apps/rugix-admin/src/main.rs`,
`crates/apps/rugix-admin/src/ctrl.rs`, and
`crates/apps/rugix-admin/src/jobs.rs` cover body limits, raw uploads, the
operation limit, job retention, job IDs, and long log lines.

**Limits.** Anyone who can reach Rugix Admin can occupy all operation slots,
for example with slow uploads. Rugix Admin sets no overall deadline for
uploads or downloads. It limits neither connections nor event streams, and
each event stream receives its own copy of a job's event history. Rugix Admin
buffers the complete output of each query, which comes from Rugix Ctrl.

## Secure Defaults

Rugix Admin's defaults are secure wherever the right choice does not depend on
the product.

| Setting | Default | To change it |
| --- | --- | --- |
| Listen address | `127.0.0.1:7492` | `address` in `admin.toml` |
| Accepted host names | IP literals and `localhost` | `allowed-hosts` in `admin.toml` |
| Running the HTTP service as root | Refused | Not configurable |
| Overrides of Rugix Ctrl's checks | Refused by the daemon | `dangerously-insecure` in `daemon.toml` |
| Optional daemon operations | Disabled by the daemon | Feature flags in `daemon.toml` |

The signature policy, the product, and the minimum versions depend on the
product. The integrator configures them in Rugix Ctrl.

## What Integrators Must Do

A device is protected as described here only if its integrator does the
following. The [secure deployment guide](https://rugix.org/docs/admin/security)
covers Rugix Admin's settings, and the Rugix security model covers Rugix
Ctrl's.

- Configure Rugix Ctrl so that every bundle it accepts is one that anyone who
  can reach Rugix Admin may install: trusted roots or signature policies, the
  device's product, and minimum versions, as the Rugix security model
  describes. Never set `dangerously-insecure` on production devices.
- Enable only the daemon features that you accept from everyone who can reach
  Rugix Admin, including every local user and service on the device.
- Control who can reach Rugix Admin. Keep the loopback default where possible.
  To give access from other machines, listen only on a trusted management
  interface and restrict the port with a firewall, or use an access layer that
  authenticates and encrypts, such as an SSH tunnel, a VPN, or an
  authenticating TLS proxy. Only an encrypting access layer protects operators
  from network attackers ([T4](#t4)). Never expose Rugix Admin to the
  Internet.
- Add to `allowed-hosts` only names that you control. A proxy in front of
  Rugix Admin must pass on the original `Host` or accept only names that you
  control.
- Run Rugix Admin under its own unprivileged account, as the provided service
  definitions do.
- Build products from verified Rugix Admin releases and ship fixed versions in
  the product's updates.

## Development and Release

Rugix Admin's own development guards against compromised releases
([T9](#t9)). Changes to the code that implements the protections in this
document need a code owner's review, which branch protection enforces;
[`CODEOWNERS`](.github/CODEOWNERS) lists the paths. `Cargo.lock` and
`frontend/pnpm-lock.yaml` pin the dependencies of every build, and `mise.lock`
pins the tools that CI installs. On every pull request, CI checks both
lockfiles against known vulnerabilities with `osv-scanner`, and Rust
dependencies against advisories, licenses, and sources with `cargo-deny`. Each pull request also runs formatting, Clippy, unit tests, a
frontend build with type checks, browser tests against a simulated Rugix Ctrl,
and system tests against a real Rugix system in a virtual machine.

CI builds releases from release tags. Each binary archive contains a CycloneDX
SBOM that covers the Rust and the frontend dependencies, and each archive has a
signed build provenance attestation. The [README](README.md) explains how to
verify an archive. The
[security policy](https://github.com/rugix/.github/blob/main/SECURITY.md#supported-versions)
states which releases receive security fixes.

## What Is Not a Vulnerability

Rugix Admin does not aim to authenticate its users, to protect traffic, to
restrict operations beyond the daemon's policy, or to withstand network
floods. The following behaviors are therefore intended. If you are unsure, or
if Rugix Admin behaves differently than described here, please report
privately anyway.

- Anything that requires root, including changes to the configuration or the
  daemon's policy.
- Operations that the API offers and the daemon's policy allows, by anyone who
  can reach Rugix Admin, including installing authentic bundles, the reboots
  and activations that follow, downloads from any URL, holding the update
  lock, and the overrides that `dangerously-insecure` enables.
- Reading the device's state, its apps, and operation output without
  authentication.
- Observing or modifying unencrypted traffic between browsers and Rugix Admin
  ([T4](#t4)).
- Effects of a compromised browser or browser extension.
- Read-only requests that other websites make a browser send, and Unicode
  formatting characters in displayed text.
- Occupying Rugix Admin's operation slots and slowing down the device by
  flooding the network port ([T3](#t3)).
- The evaluation installer in [`installer/`](installer).

## Maintaining This Model

A change that adds or changes an API route, the browser protections, or the
way Rugix Admin runs Rugix Ctrl must update this document in the same pull
request.
