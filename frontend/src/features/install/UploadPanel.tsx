import { useState } from "react";
import type { api } from "../../generated";
import { Button } from "../../shared/components/Button";
import { TextField } from "../../shared/components/Field";
import { DialogFooter } from "../../shared/components/ModalDialog";
import { SegmentedControl } from "../../shared/components/SegmentedControl";
import { BundleFilePicker } from "./BundleFilePicker";
import {
  InstallAdvancedOptions,
  useInstallOptions,
} from "./InstallAdvancedOptions";

type BundleSource = "file" | "url";

export function UploadPanel({
  urlLabel,
  system,
  allowUrl,
  dangerouslyInsecure,
  systemRebootEnabled,
  onCancel,
  onStarted,
  onUpload,
  onUrlInstall,
  busy,
}: {
  urlLabel: string;
  system?: boolean;
  allowUrl?: boolean;
  dangerouslyInsecure: boolean;
  systemRebootEnabled?: boolean;
  onCancel: () => void;
  onStarted?: () => void;
  onUpload: (file: File, options: api.SystemInstallOptions) => void;
  onUrlInstall?: (url: string, options: api.SystemInstallOptions) => void;
  busy: boolean;
}) {
  const [source, setSource] = useState<BundleSource>("file");
  const [file, setFile] = useState<File>();
  const [url, setUrl] = useState("");
  const optionControls = useInstallOptions({
    source,
    system,
    dangerouslyInsecure,
    systemRebootEnabled,
  });
  const validUrl = source !== "url" || isHttpUrl(url);
  const canInstall =
    (source === "file" ? !!file : validUrl) &&
    optionControls.httpError === undefined;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (source === "file" && file) {
          onUpload(file, optionControls.options);
          onStarted?.();
        } else if (source === "url" && validUrl && onUrlInstall) {
          onUrlInstall(url.trim(), optionControls.options);
          onStarted?.();
        }
      }}
    >
      <div className="space-y-4">
        {allowUrl && (
          <SegmentedControl
            label="Bundle source"
            value={source}
            options={[
              { value: "file", label: "File" },
              { value: "url", label: "URL" },
            ]}
            onChange={setSource}
          />
        )}

        {source === "file" ? (
          <BundleFilePicker file={file} onChange={setFile} />
        ) : (
          <TextField
            label={urlLabel}
            type="url"
            value={url}
            onChange={setUrl}
            placeholder="https://example.com/bundle.rugixb"
            error={
              url.trim() !== "" && !validUrl
                ? "Enter an absolute HTTP or HTTPS URL."
                : undefined
            }
          />
        )}

        {(system || dangerouslyInsecure || source === "url") && (
          <InstallAdvancedOptions
            source={source}
            system={system}
            dangerouslyInsecure={dangerouslyInsecure}
            systemRebootEnabled={systemRebootEnabled}
            controls={optionControls}
          />
        )}
      </div>

      <DialogFooter>
        <Button onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="primary" disabled={!canInstall || busy}>
          {busy ? "Starting…" : "Install"}
        </Button>
      </DialogFooter>
    </form>
  );
}

function isHttpUrl(value: string) {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
