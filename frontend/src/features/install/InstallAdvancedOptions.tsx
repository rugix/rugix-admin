import { U64 } from "@sidex/types";
import { ChevronRight } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { api } from "../../generated";
import {
  Checkbox,
  SelectField,
  TextField,
} from "../../shared/components/Field";
import { Notice } from "../../shared/components/Notice";
import { parseU32, parseU64 } from "../../shared/lib/numbers";

type BundleSource = "file" | "url";

type InstallOptionValues = {
  bundleHash: string;
  rootCert: string;
  skipVerification: boolean;
  skipCompatibilityCheck: boolean;
  reboot: api.SystemInstallOptions["reboot"];
  bootGroup: string;
  keepOverlay: boolean;
  disableRangeQueries: boolean;
  httpMaxRetries: string;
  httpInitialBackoff: string;
  httpMaxBackoff: string;
};

export function useInstallOptions({
  source,
  system,
  dangerouslyInsecure,
  systemRebootEnabled,
}: {
  source: BundleSource;
  system?: boolean;
  dangerouslyInsecure: boolean;
  systemRebootEnabled?: boolean;
}) {
  const [values, setValues] = useState<InstallOptionValues>(() => ({
    bundleHash: "",
    rootCert: "",
    skipVerification: dangerouslyInsecure,
    skipCompatibilityCheck: false,
    reboot: system && systemRebootEnabled ? "yes" : undefined,
    bootGroup: "",
    keepOverlay: false,
    disableRangeQueries: false,
    httpMaxRetries: "",
    httpInitialBackoff: "",
    httpMaxBackoff: "",
  }));

  useEffect(() => {
    if (dangerouslyInsecure) {
      setValues((current) => ({ ...current, skipVerification: true }));
    }
  }, [dangerouslyInsecure]);

  useEffect(() => {
    if (system && systemRebootEnabled) {
      setValues((current) => ({
        ...current,
        reboot: current.reboot ?? "yes",
      }));
    }
  }, [system, systemRebootEnabled]);

  const http = parseHttpOptions(
    values.httpMaxRetries,
    values.httpInitialBackoff,
    values.httpMaxBackoff,
  );
  const options: api.SystemInstallOptions = {
    bundleHash: dangerouslyInsecure ? nonEmpty(values.bundleHash) : undefined,
    rootCert: dangerouslyInsecure ? nonEmpty(values.rootCert) : undefined,
    insecureSkipBundleVerification: dangerouslyInsecure
      ? values.skipVerification
      : undefined,
    skipCompatibilityCheck: dangerouslyInsecure
      ? values.skipCompatibilityCheck
      : undefined,
    reboot: system ? values.reboot : undefined,
    bootGroup: system ? nonEmpty(values.bootGroup) : undefined,
    keepOverlay: system ? values.keepOverlay : undefined,
    disableRangeQueries:
      system && source === "url" ? values.disableRangeQueries : undefined,
    ...http.options,
  };

  function update<K extends keyof InstallOptionValues>(
    key: K,
    value: InstallOptionValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  return { httpError: http.error, options, update, values };
}

export function InstallAdvancedOptions({
  source,
  system,
  dangerouslyInsecure,
  systemRebootEnabled,
  controls,
}: {
  source: BundleSource;
  system?: boolean;
  dangerouslyInsecure: boolean;
  systemRebootEnabled?: boolean;
  controls: ReturnType<typeof useInstallOptions>;
}) {
  const { httpError, update, values } = controls;

  return (
    <details className="group -mx-5 border-t border-divider px-5 pt-3">
      <summary className="-mx-1.5 flex h-7 cursor-pointer list-none items-center gap-1.5 rounded-md px-1.5 text-sm font-medium text-foreground-muted transition-colors hover:text-foreground">
        <ChevronRight
          aria-hidden="true"
          size={14}
          className="transition-transform group-open:rotate-90"
        />
        Advanced
      </summary>
      <div className="mt-3 space-y-5 pb-1">
        {dangerouslyInsecure && (
          <OptionGroup title="Security overrides">
            <Notice tone="danger">
              These overrides weaken bundle verification or compatibility
              enforcement.
            </Notice>
            <div className="grid gap-3 md:grid-cols-2">
              <TextField
                label="Bundle hash"
                value={values.bundleHash}
                onChange={(value) => update("bundleHash", value)}
              />
              <TextField
                label="Root certificate"
                value={values.rootCert}
                onChange={(value) => update("rootCert", value)}
              />
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <Checkbox
                label="Skip bundle verification"
                checked={values.skipVerification}
                onChange={(value) => update("skipVerification", value)}
              />
              <Checkbox
                label="Skip compatibility check"
                checked={values.skipCompatibilityCheck}
                onChange={(value) => update("skipCompatibilityCheck", value)}
              />
            </div>
          </OptionGroup>
        )}
        {system && (
          <OptionGroup title="System update">
            <div className="grid gap-3 md:grid-cols-2">
              <SelectField
                label="After installation"
                value={values.reboot ?? ""}
                onChange={(event) =>
                  update("reboot", parseRebootMode(event.target.value))
                }
              >
                {!systemRebootEnabled && (
                  <option value="">Use bundle default</option>
                )}
                {systemRebootEnabled && (
                  <option value="yes">Reboot immediately</option>
                )}
                <option value="set">Switch on next reboot</option>
                {systemRebootEnabled && (
                  <option value="deferred">Schedule for the next boot</option>
                )}
                <option value="no">Install without switching</option>
              </SelectField>
              <TextField
                label="Boot group"
                value={values.bootGroup}
                onChange={(value) => update("bootGroup", value)}
                placeholder="Spare boot group"
              />
            </div>
            <Checkbox
              label="Keep target overlay"
              checked={values.keepOverlay}
              onChange={(value) => update("keepOverlay", value)}
            />
          </OptionGroup>
        )}
        {source === "url" && (
          <OptionGroup title="HTTP download">
            <div className="grid gap-3 md:grid-cols-3">
              <TextField
                label="Maximum retries"
                value={values.httpMaxRetries}
                onChange={(value) => update("httpMaxRetries", value)}
                type="number"
                min="0"
              />
              <TextField
                label="Initial backoff (seconds)"
                value={values.httpInitialBackoff}
                onChange={(value) => update("httpInitialBackoff", value)}
                type="number"
                min="0"
              />
              <TextField
                label="Maximum backoff (seconds)"
                value={values.httpMaxBackoff}
                onChange={(value) => update("httpMaxBackoff", value)}
                type="number"
                min="0"
              />
            </div>
            {httpError && (
              <p className="text-xs text-danger" role="alert">
                {httpError}
              </p>
            )}
            {system && (
              <Checkbox
                label="Disable range requests"
                checked={values.disableRangeQueries}
                onChange={(value) => update("disableRangeQueries", value)}
              />
            )}
          </OptionGroup>
        )}
      </div>
    </details>
  );
}

function OptionGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h3 className="text-xs font-semibold text-foreground">{title}</h3>
      {children}
    </section>
  );
}

function parseHttpOptions(
  maxRetries: string,
  initialBackoff: string,
  maxBackoff: string,
) {
  const retries = maxRetries === "" ? undefined : parseU32(maxRetries);
  const initialValue =
    initialBackoff === "" ? undefined : parseU64(initialBackoff);
  const maximumValue = maxBackoff === "" ? undefined : parseU64(maxBackoff);
  if (
    (maxRetries !== "" && retries === undefined) ||
    (initialBackoff !== "" && initialValue === undefined) ||
    (maxBackoff !== "" && maximumValue === undefined)
  ) {
    return {
      options: {},
      error:
        "HTTP retry values must be non-negative integers within their supported ranges.",
    };
  }
  const initial = initialValue === undefined ? 1 : U64.toNumber(initialValue);
  const maximum = maximumValue === undefined ? 30 : U64.toNumber(maximumValue);
  if (initial > maximum) {
    return {
      options: {},
      error: "Initial retry backoff must not exceed the maximum.",
    };
  }
  return {
    options: {
      httpMaxRetries: retries,
      httpRetryInitialBackoff: initialValue,
      httpRetryMaxBackoff: maximumValue,
    },
    error: undefined,
  };
}

function parseRebootMode(value: string): api.SystemRebootMode | undefined {
  if (value === "") return undefined;
  if (!api.SystemRebootMode.is(value)) {
    throw new Error(
      `invalid reboot mode: ${api.SystemRebootMode.check(value)}`,
    );
  }
  return value;
}

function nonEmpty(value: string) {
  return value.trim() || undefined;
}
