import { FileArchive, Upload } from "lucide-react";
import { useState } from "react";
import { classes } from "../../shared/lib/classes";
import { formatBytes } from "../../shared/lib/format";

/** Drop zone and file chooser for a single bundle file. */
export function BundleFilePicker({
  file,
  onChange,
}: {
  file?: File;
  onChange: (file?: File) => void;
}) {
  const [dragging, setDragging] = useState(false);

  return (
    <label
      className={classes(
        "flex min-h-28 cursor-pointer items-center justify-center rounded-lg border border-dashed px-4 py-5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-primary",
        dragging
          ? "border-primary bg-primary-muted"
          : "border-frame hover:border-foreground-subtle hover:bg-hover",
      )}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        const dropped = event.dataTransfer.files[0];
        if (dropped) onChange(dropped);
      }}
    >
      <input
        className="sr-only"
        type="file"
        onChange={(event) => onChange(event.target.files?.[0])}
      />
      {file ? (
        <span className="flex min-w-0 items-center gap-3">
          <FileArchive
            aria-hidden="true"
            size={20}
            className="shrink-0 text-foreground-muted"
          />
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium">
              {file.name}
            </span>
            <span className="block text-xs text-foreground-muted">
              {formatBytes(file.size)} · Click to choose another file
            </span>
          </span>
        </span>
      ) : (
        <span className="flex flex-col items-center gap-2 text-center">
          <Upload
            aria-hidden="true"
            size={18}
            className="text-foreground-subtle"
          />
          <span className="text-sm">
            <span className="font-medium text-primary-text">
              Choose a bundle file
            </span>{" "}
            <span className="text-foreground-muted">or drop it here</span>
          </span>
        </span>
      )}
    </label>
  );
}
