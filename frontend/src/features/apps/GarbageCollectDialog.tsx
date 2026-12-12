import { useState } from "react";
import type { api } from "../../generated";
import { Button } from "../../shared/components/Button";
import { TextField } from "../../shared/components/Field";
import { DialogFooter, ModalDialog } from "../../shared/components/ModalDialog";
import { parseIdx } from "../../shared/lib/numbers";

export function GarbageCollectDialog({
  title,
  description,
  inputLabel,
  busy,
  onClose,
  onGarbageCollect,
}: {
  title: string;
  description: string;
  inputLabel: string;
  busy: boolean;
  onClose: () => void;
  onGarbageCollect: (
    keep: NonNullable<api.AppGarbageCollectionOptions["keep"]>,
  ) => void;
}) {
  const [keepGenerations, setKeepGenerations] = useState("1");
  const keep = parseIdx(keepGenerations);

  return (
    <ModalDialog title={title} className="max-w-md" onClose={onClose}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (keep !== undefined) onGarbageCollect(keep);
        }}
      >
        <p className="text-sm text-foreground-muted">{description}</p>
        <div className="mt-4 max-w-56">
          <TextField
            label={inputLabel}
            type="number"
            min="0"
            value={keepGenerations}
            onChange={setKeepGenerations}
            error={
              keep === undefined ? "Enter a non-negative integer." : undefined
            }
          />
        </div>
        <DialogFooter>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="submit"
            variant="danger"
            disabled={keep === undefined || busy}
          >
            Garbage collect
          </Button>
        </DialogFooter>
      </form>
    </ModalDialog>
  );
}
