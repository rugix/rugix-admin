//! Rugix Ctrl command lines that carry client-supplied values.
//!
//! [`CtrlArgs`] passes option values in `--name=value` form and places positional
//! values after a `--` separator, so Rugix Ctrl never parses a client-supplied value
//! as an option.

use std::fmt::Display;

/// Rugix Ctrl command line under construction.
#[derive(Debug, Clone)]
pub(crate) struct CtrlArgs {
    /// Subcommand and options, in order.
    options: Vec<String>,
    /// Positional values, passed after `--`.
    positionals: Vec<String>,
}

impl CtrlArgs {
    /// Starts a command line with a subcommand, for example, `["apps", "info"]`.
    pub(crate) fn new(subcommand: &[&str]) -> Self {
        Self {
            options: subcommand.iter().map(|&word| word.to_owned()).collect(),
            positionals: Vec::new(),
        }
    }

    /// Adds an option without a value, for example, `--keep-overlay`.
    pub(crate) fn flag(&mut self, name: &str) {
        self.options.push(name.to_owned());
    }

    /// Adds an option with a value as `name=value`.
    pub(crate) fn option(&mut self, name: &str, value: impl Display) {
        self.options.push(format!("{name}={value}"));
    }

    /// Adds a positional value.
    pub(crate) fn positional(&mut self, value: impl Into<String>) {
        self.positionals.push(value.into());
    }

    /// Returns the arguments to pass to `rugix-ctrl`.
    pub(crate) fn into_args(self) -> Vec<String> {
        let mut args = self.options;
        if !self.positionals.is_empty() {
            args.push("--".to_owned());
            args.extend(self.positionals);
        }
        args
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Verifies that values starting with a hyphen stay values of their option or
    /// positional arguments.
    #[test]
    fn keeps_hyphenated_values_out_of_option_positions() {
        let mut args = CtrlArgs::new(&["apps", "activate"]);
        args.flag("--skip-compatibility-check");
        args.option("--keep", "--config=/etc/shadow");
        args.positional("--config=/etc/shadow");
        args.positional("-");

        assert_eq!(
            args.into_args(),
            [
                "apps",
                "activate",
                "--skip-compatibility-check",
                "--keep=--config=/etc/shadow",
                "--",
                "--config=/etc/shadow",
                "-",
            ]
        );
    }
}
