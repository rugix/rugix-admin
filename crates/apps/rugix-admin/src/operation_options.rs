//! Request validation and Rugix Ctrl argument construction for privileged operations.
//!
//! Sidex-generated types define the public request shapes used by these helpers.

use axum::http::Uri;

use crate::ctrl_args::CtrlArgs;
use crate::error::ApiError;
use crate::generated::api;
use crate::ApiResult;

pub(crate) fn system_update_args(
    query: api::SystemInstallOptions,
    bundle: String,
    http_source: bool,
) -> ApiResult<Vec<String>> {
    let mut args = CtrlArgs::new(&["update", "install"]);
    apply_install_options(
        &mut args,
        query.bundle_hash.as_deref(),
        query.insecure_skip_bundle_verification,
        query.skip_compatibility_check,
    )?;
    if let Some(reboot) = query.reboot {
        args.option("--reboot", system_reboot_mode(&reboot));
    }
    if let Some(boot_group) = query.boot_group {
        args.option(
            "--boot-group",
            required_non_empty("boot group", &boot_group)?,
        );
    }
    if query.keep_overlay.unwrap_or(false) {
        args.flag("--keep-overlay");
    }
    apply_http_options(
        &mut args,
        query.disable_range_queries,
        query.http_max_retries,
        query.http_retry_initial_backoff,
        query.http_retry_max_backoff,
        http_source,
    )?;
    args.positional(bundle);
    Ok(args.into_args())
}

pub(crate) fn app_install_args(
    query: api::AppInstallOptions,
    bundle: String,
    http_source: bool,
) -> ApiResult<Vec<String>> {
    let mut args = CtrlArgs::new(&["apps", "install"]);
    apply_install_options(
        &mut args,
        query.bundle_hash.as_deref(),
        query.insecure_skip_bundle_verification,
        query.skip_compatibility_check,
    )?;
    apply_http_options(
        &mut args,
        None,
        query.http_max_retries,
        query.http_retry_initial_backoff,
        query.http_retry_max_backoff,
        http_source,
    )?;
    args.positional(bundle);
    Ok(args.into_args())
}

pub(crate) fn apply_compatibility_override(args: &mut CtrlArgs, enabled: Option<bool>) {
    if enabled.unwrap_or(false) {
        args.flag("--skip-compatibility-check");
    }
}

pub(crate) fn reject_unused_app_action_options(
    generation: Option<u64>,
    keep: Option<usize>,
    skip_compatibility_check: Option<bool>,
) -> ApiResult<()> {
    if generation.is_some() || keep.is_some() || skip_compatibility_check.unwrap_or(false) {
        return Err(invalid_action_options());
    }
    Ok(())
}

pub(crate) fn reject_generation_and_keep_options(
    generation: Option<u64>,
    keep: Option<usize>,
) -> ApiResult<()> {
    if generation.is_some() || keep.is_some() {
        return Err(invalid_action_options());
    }
    Ok(())
}

pub(crate) fn reject_keep_option(keep: Option<usize>) -> ApiResult<()> {
    if keep.is_some() {
        return Err(invalid_action_options());
    }
    Ok(())
}

pub(crate) fn required_non_empty_option(
    label: &str,
    value: Option<String>,
) -> ApiResult<Option<String>> {
    match value {
        Some(value) if value.trim().is_empty() => Err(ApiError::bad_request(
            "invalid-action-options",
            format!("{label} must not be empty"),
        )),
        Some(value) => Ok(Some(value.trim().to_owned())),
        None => Ok(None),
    }
}

/// Checks that a bundle URL is one that Rugix Ctrl downloads.
pub(crate) fn is_http_url(value: &str) -> bool {
    // URI parsing accepts schemes in any case, but Rugix Ctrl opens anything that does
    // not start with a lowercase `http://` or `https://` as a local file.
    (value.starts_with("http://") || value.starts_with("https://"))
        && value
            .parse::<Uri>()
            .is_ok_and(|uri| uri.authority().is_some())
}

fn apply_install_options(
    args: &mut CtrlArgs,
    bundle_hash: Option<&str>,
    insecure_skip_bundle_verification: Option<bool>,
    skip_compatibility_check: Option<bool>,
) -> ApiResult<()> {
    if insecure_skip_bundle_verification.unwrap_or(false) {
        args.flag("--insecure-skip-bundle-verification");
    }
    apply_compatibility_override(args, skip_compatibility_check);
    if let Some(bundle_hash) = bundle_hash {
        args.option(
            "--bundle-hash",
            required_non_empty("bundle hash", bundle_hash)?,
        );
    }
    Ok(())
}

fn apply_http_options(
    args: &mut CtrlArgs,
    disable_range_queries: Option<bool>,
    max_retries: Option<u32>,
    initial_backoff: Option<u64>,
    max_backoff: Option<u64>,
    http_source: bool,
) -> ApiResult<()> {
    let has_options = disable_range_queries.is_some()
        || max_retries.is_some()
        || initial_backoff.is_some()
        || max_backoff.is_some();
    if has_options && !http_source {
        return Err(ApiError::bad_request(
            "invalid-install-options",
            "HTTP retry and range options require a bundle URL",
        ));
    }
    if initial_backoff.unwrap_or(1) > max_backoff.unwrap_or(30) {
        return Err(ApiError::bad_request(
            "invalid-install-options",
            "initial HTTP retry backoff must not exceed the maximum backoff",
        ));
    }
    if disable_range_queries.unwrap_or(false) {
        args.flag("--disable-range-queries");
    }
    if let Some(value) = max_retries {
        args.option("--http-max-retries", value);
    }
    if let Some(value) = initial_backoff {
        args.option("--http-retry-initial-backoff", value);
    }
    if let Some(value) = max_backoff {
        args.option("--http-retry-max-backoff", value);
    }
    Ok(())
}

fn required_non_empty(label: &str, value: &str) -> ApiResult<String> {
    if value.trim().is_empty() {
        return Err(ApiError::bad_request(
            "invalid-install-options",
            format!("{label} must not be empty"),
        ));
    }
    Ok(value.trim().to_owned())
}

pub(crate) fn invalid_action_options() -> ApiError {
    ApiError::bad_request(
        "invalid-action-options",
        "the selected application action does not accept these options",
    )
}

fn system_reboot_mode(mode: &api::SystemRebootMode) -> &'static str {
    match mode {
        api::SystemRebootMode::Yes => "yes",
        api::SystemRebootMode::No => "no",
        api::SystemRebootMode::Set => "set",
        api::SystemRebootMode::Deferred => "deferred",
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Verifies that all daemon-gated install overrides reach Rugix Ctrl.
    #[test]
    fn forwards_install_options_for_daemon_authorization() {
        let mut args = CtrlArgs::new(&[]);

        apply_install_options(&mut args, Some("sha256:abc"), Some(true), Some(true)).unwrap();

        assert_eq!(
            args.into_args(),
            [
                "--insecure-skip-bundle-verification",
                "--skip-compatibility-check",
                "--bundle-hash=sha256:abc",
            ]
        );
    }

    /// Verifies that only URLs that Rugix Ctrl downloads are accepted.
    #[test]
    fn accepts_only_lowercase_http_urls() {
        for url in [
            "http://updates.example/a.rugixb",
            "https://192.0.2.1:8080/a",
        ] {
            assert!(is_http_url(url), "{url}");
        }
        for url in [
            "HTTP://updates.example/a.rugixb",
            "Https://updates.example/a.rugixb",
            "file:///etc/passwd",
            "/etc/passwd",
            "https:/etc/passwd",
            "https://",
        ] {
            assert!(!is_http_url(url), "{url}");
        }
    }

    /// Verifies that every system URL option is forwarded with its exact CLI spelling.
    #[test]
    fn forwards_complete_system_url_options() {
        let query = serde_urlencoded::from_str::<api::SystemInstallOptions>(
            "skipCompatibilityCheck=true&reboot=deferred&bootGroup=b&keepOverlay=true&disableRangeQueries=true&httpMaxRetries=8&httpRetryInitialBackoff=2&httpRetryMaxBackoff=45",
        )
        .unwrap();

        let args = system_update_args(
            query,
            "https://updates.example/update.rugixb".to_owned(),
            true,
        )
        .unwrap();

        assert_eq!(
            args,
            [
                "update",
                "install",
                "--skip-compatibility-check",
                "--reboot=deferred",
                "--boot-group=b",
                "--keep-overlay",
                "--disable-range-queries",
                "--http-max-retries=8",
                "--http-retry-initial-backoff=2",
                "--http-retry-max-backoff=45",
                "--",
                "https://updates.example/update.rugixb",
            ]
        );
    }

    /// Verifies that HTTP-only options are rejected for streamed file uploads.
    #[test]
    fn rejects_http_options_for_file_uploads() {
        let query =
            serde_urlencoded::from_str::<api::AppInstallOptions>("httpMaxRetries=2").unwrap();

        assert!(app_install_args(query, "-".to_owned(), false).is_err());
    }
}
