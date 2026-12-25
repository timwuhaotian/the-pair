//! MiMo Code: `${XDG_DATA_HOME:-~/.local/share}/mimocode/auth.json`.
//!
//! Shape, one entry per provider:
//!
//! ```json
//! {
//!   "xiaomi": {
//!     "type": "api",
//!     "key": "tp-...",
//!     "metadata": { "uid": "...", "base_url": "https://token-plan-cn.xiaomimimo.com/v1" }
//!   }
//! }
//!
//! ```
//!
//! Only an `api` credential imports: an OAuth entry holds a session, not a
//! key The Pair could send. The base URL must be an HTTPS `xiaomimimo.com`
//! endpoint — the exact OpenAI-compatible URLs documented for MiMo's Token
//! Plan and pay-as-you-go API — so a malformed or redirected entry is reported
//! rather than imported as-is. Rejected URLs are never echoed. A live
//! `MIMO_API_KEY` wins over the stored key, as with Claude Code, so rotating
//! the variable keeps working. Models come from the Xiaomi preset at upsert
//! time, like every other key-only importer.

use super::*;
use crate::accounts::registry::ProviderDraft;
use crate::accounts::types::{Protocol, Secret};

const AUTH_FILE: &str = "auth.json";
const DEFAULT_BASE_URL: &str = "https://token-plan-cn.xiaomimimo.com/v1";

pub fn scan() -> ImportCandidate {
    match home_dir() {
        Some(home) => scan_from(&home, std::env::var_os("XDG_DATA_HOME").as_deref()),
        None => ImportCandidate {
            source_id: "mimo".into(),
            source_name: "MiMo Code".into(),
            config_path: None,
            drafts: Vec::new(),
            notes: vec!["No home directory, so no MiMo auth to read.".into()],
            error: None,
        },
    }
}

fn auth_path(home: &Path, xdg_data_home: Option<&std::ffi::OsStr>) -> PathBuf {
    let data_home = xdg_data_home
        .filter(|value| !value.is_empty())
        .map(PathBuf::from)
        .unwrap_or_else(|| home.join(".local/share"));
    data_home.join("mimocode").join(AUTH_FILE)
}

pub fn scan_from(root: &Path, xdg_data_home: Option<&std::ffi::OsStr>) -> ImportCandidate {
    let path = auth_path(root, xdg_data_home);
    let mut candidate = ImportCandidate {
        source_id: "mimo".into(),
        source_name: "MiMo Code".into(),
        config_path: Some(path.clone()),
        drafts: Vec::new(),
        notes: Vec::new(),
        error: None,
    };

    let Some(auth) = read_json(&path).unwrap_or_else(|error| {
        candidate.error = Some(error);
        None
    }) else {
        return candidate;
    };
    let Some(entry) = auth.get("xiaomi") else {
        candidate
            .notes
            .push("MiMo has no Xiaomi credential stored, so nothing was imported.".into());
        return candidate;
    };
    if entry.get("type").and_then(serde_json::Value::as_str) != Some("api") {
        candidate.notes.push(
            "MiMo's Xiaomi entry is not an API key credential, so nothing was imported.".into(),
        );
        return candidate;
    }
    let secret = if live_env("MIMO_API_KEY").is_some() {
        Secret::Env("MIMO_API_KEY".to_string())
    } else {
        match json_str(entry, "key") {
            Some(key) => Secret::ApiKey(key),
            None => {
                candidate
                    .notes
                    .push("MiMo's Xiaomi entry holds no API key, so nothing was imported.".into());
                return candidate;
            }
        }
    };
    // `secret` is an API key or an env reference, both of which build one.
    let account = api_key_account("MiMo API key".into(), "mimo", secret)
        .expect("api and env secrets always build an account");
    let base_url = entry
        .get("metadata")
        .and_then(|metadata| json_str(metadata, "base_url"))
        .unwrap_or_else(|| DEFAULT_BASE_URL.to_string());
    if !is_token_plan_url(&base_url) {
        candidate.notes.push(
            "MiMo's stored base URL is not a documented HTTPS OpenAI-compatible endpoint, so nothing was imported."
                .into(),
        );
        return candidate;
    }

    candidate.drafts.push(ProviderDraft {
        models_configured: false,
        protocol: Protocol::OpenAiChat,
        base_url,
        vendor: Some("xiaomi".into()),
        display_name: Some("Xiaomi (MiMo)".into()),
        accounts: vec![account],
        models: Vec::new(),
    });
    candidate
}

/// The exact OpenAI-compatible endpoints in MiMo's official Token Plan and
/// pay-as-you-go docs. No subdomain, port, userinfo or suffix guessing: a
/// rejected value may contain credentials, so it is never echoed.
fn is_token_plan_url(base_url: &str) -> bool {
    matches!(
        base_url.trim_end_matches('/'),
        "https://api.xiaomimimo.com/v1" | "https://token-plan-cn.xiaomimimo.com/v1"
    )
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;

    fn scan_with(home: &Path, auth: &str, xdg: Option<&std::ffi::OsStr>) -> ImportCandidate {
        let path = auth_path(home, xdg);
        fs::create_dir_all(path.parent().unwrap()).unwrap();
        fs::write(&path, auth).unwrap();
        scan_from(home, xdg)
    }

    fn temp_home() -> std::path::PathBuf {
        let root = std::env::temp_dir().join(format!("the-pair-mimo-{}", uuid::Uuid::new_v4()));
        fs::create_dir_all(&root).unwrap();
        root
    }

    const API_AUTH: &str = r#"{"xiaomi":{"type":"api","key":"tp-secret","metadata":{"uid":"1","base_url":"https://token-plan-cn.xiaomimimo.com/v1"}}}"#;

    #[test]
    fn imports_the_xiaomi_key_with_its_stored_base_url() {
        // A real MIMO_API_KEY in the developer's shell must not leak in.
        let _guard = crate::test_env::lock_env();
        let _env = crate::test_env::EnvGuard::set(&["MIMO_API_KEY"]);
        std::env::remove_var("MIMO_API_KEY");
        let home = temp_home();
        let candidate = scan_with(&home, API_AUTH, None);
        assert!(candidate.error.is_none(), "{:?}", candidate.error);
        assert_eq!(candidate.drafts.len(), 1);
        let draft = &candidate.drafts[0];
        assert_eq!(draft.base_url, "https://token-plan-cn.xiaomimimo.com/v1");
        assert_eq!(draft.vendor.as_deref(), Some("xiaomi"));
        assert_eq!(draft.protocol, Protocol::OpenAiChat);
        assert_eq!(draft.accounts.len(), 1);
        assert_eq!(draft.accounts[0].source, "mimo");
        assert_eq!(draft.accounts[0].secret, Secret::ApiKey("tp-secret".into()));
        fs::remove_dir_all(home).ok();
    }

    #[test]
    fn respects_xdg_data_home() {
        let home = temp_home();
        let xdg = home.join("xdg");
        let candidate = scan_with(&home, API_AUTH, Some(xdg.as_os_str()));
        assert_eq!(
            candidate.config_path,
            Some(xdg.join("mimocode").join(AUTH_FILE))
        );
        assert_eq!(candidate.drafts.len(), 1);
        fs::remove_dir_all(home).ok();
    }

    #[test]
    fn a_live_mimo_api_key_wins_over_the_stored_key() {
        let _guard = crate::test_env::lock_env();
        let _env = crate::test_env::EnvGuard::set(&["MIMO_API_KEY"]);
        std::env::set_var("MIMO_API_KEY", "tp-from-env");
        let home = temp_home();
        let candidate = scan_with(&home, API_AUTH, None);
        assert_eq!(
            candidate.drafts[0].accounts[0].secret,
            Secret::Env("MIMO_API_KEY".into())
        );
        fs::remove_dir_all(home).ok();
    }

    #[test]
    fn scan_reads_the_home_auth_file() {
        let _guard = crate::test_env::lock_env();
        let _env = crate::test_env::EnvGuard::set(&["HOME", "XDG_DATA_HOME", "MIMO_API_KEY"]);
        std::env::remove_var("MIMO_API_KEY");
        let home = temp_home();
        std::env::set_var("HOME", &home);
        std::env::remove_var("XDG_DATA_HOME");
        scan_with(&home, API_AUTH, None);
        assert_eq!(scan().drafts.len(), 1);
        fs::remove_dir_all(home).ok();
    }

    #[test]
    fn only_exact_documented_endpoints_are_accepted_and_rejections_are_redacted() {
        assert!(is_token_plan_url(DEFAULT_BASE_URL));
        assert!(is_token_plan_url("https://api.xiaomimimo.com/v1"));
        assert!(is_token_plan_url(
            "https://token-plan-cn.xiaomimimo.com/v1/"
        ));
        for url in [
            "https://evil.example/v1",
            "https://xiaomimimo.com.evil.example/v1",
            "https://evil.example/?host=.xiaomimimo.com",
            "https://user:secret@token-plan-cn.xiaomimimo.com/v1",
            "https://token-plan-cn.xiaomimimo.com:443/v1",
            "https://token-plan-cn.xiaomimimo.com:0/v1",
            "https://token-plan-cn.xiaomimimo.com:99999/v1",
            "https://token-plan-cn.xiaomimimo.com:abc/v1",
            "https://TOKEN-PLAN-CN.XIAOMIMIMO.COM/v1",
            "http://token-plan-cn.xiaomimimo.com/v1",
        ] {
            assert!(!is_token_plan_url(url), "{url}");
        }
        let _guard = crate::test_env::lock_env();
        let _env = crate::test_env::EnvGuard::set(&["MIMO_API_KEY"]);
        std::env::remove_var("MIMO_API_KEY");
        let home = temp_home();
        let candidate = scan_with(
            &home,
            r#"{"xiaomi":{"type":"api","key":"tp-secret","metadata":{"base_url":"https://user:super-secret@evil.example/v1"}}}"#,
            None,
        );
        assert!(candidate.drafts.is_empty());
        assert!(
            candidate
                .notes
                .iter()
                .all(|note| !note.contains("super-secret")),
            "{:?}",
            candidate.notes
        );
        fs::remove_dir_all(home).ok();
    }

    #[test]
    fn missing_entry_keyless_entry_and_malformed_auth_import_nothing() {
        let _guard = crate::test_env::lock_env();
        let _env = crate::test_env::EnvGuard::set(&["MIMO_API_KEY"]);
        std::env::remove_var("MIMO_API_KEY");
        let home = temp_home();
        let other = scan_with(&home, r#"{ "qwen": { "type": "api", "key": "x" } }"#, None);
        assert!(other.drafts.is_empty());
        assert!(!other.notes.is_empty());
        let keyless = scan_with(&home, r#"{ "xiaomi": { "type": "api" } }"#, None);
        assert!(keyless.drafts.is_empty());
        let path = auth_path(&home, None);
        fs::write(&path, "{ not json").unwrap();
        let malformed = scan_from(&home, None);
        assert!(malformed.drafts.is_empty());
        assert!(malformed.error.is_some());
        fs::remove_dir_all(home).ok();
    }

    #[test]
    fn falls_back_to_the_token_plan_url_without_metadata() {
        let home = temp_home();
        let candidate = scan_with(
            &home,
            r#"{"xiaomi":{"type":"api","key":"tp-secret"}}"#,
            None,
        );
        assert_eq!(candidate.drafts.len(), 1);
        assert_eq!(candidate.drafts[0].base_url, DEFAULT_BASE_URL);
        fs::remove_dir_all(home).ok();
    }

    #[test]
    fn missing_auth_file_imports_nothing() {
        let home = temp_home();
        let candidate = scan_from(&home, None);
        assert!(candidate.error.is_none());
        assert!(candidate.drafts.is_empty());
        assert_eq!(
            candidate.config_path,
            Some(home.join(".local/share/mimocode").join(AUTH_FILE))
        );
        fs::remove_dir_all(home).ok();
    }

    #[test]
    fn oauth_entries_and_untrusted_base_urls_import_nothing() {
        let home = temp_home();
        let oauth = scan_with(
            &home,
            r#"{"xiaomi":{"type":"oauth","metadata":{"base_url":"https://token-plan-cn.xiaomimimo.com/v1"}}}"#,
            None,
        );
        assert!(oauth.drafts.is_empty());
        assert!(!oauth.notes.is_empty());

        let http = scan_with(
            &home,
            r#"{"xiaomi":{"type":"api","key":"tp-secret","metadata":{"base_url":"http://token-plan-cn.xiaomimimo.com/v1"}}}"#,
            None,
        );
        assert!(http.drafts.is_empty());

        let foreign = scan_with(
            &home,
            r#"{"xiaomi":{"type":"api","key":"tp-secret","metadata":{"base_url":"https://evil.example/v1"}}}"#,
            None,
        );
        assert!(foreign.drafts.is_empty());
        fs::remove_dir_all(home).ok();
    }
}
