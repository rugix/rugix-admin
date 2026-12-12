import { useState } from "react";
import type { api } from "../../generated";
import { Button } from "../../shared/components/Button";
import { Checkbox, TextField } from "../../shared/components/Field";
import { DialogFooter, ModalDialog } from "../../shared/components/ModalDialog";

export function SystemActionDialog({
  action,
  bootGroup,
  busy,
  onClose,
  onApprove,
}: {
  action: api.SystemAction;
  bootGroup?: string;
  busy: boolean;
  onClose: () => void;
  onApprove: (options?: api.SystemActionOptions) => void;
}) {
  const [backupState, setBackupState] = useState(false);
  const [backupName, setBackupName] = useState("");
  const content = actionContent(action, bootGroup);
  const factoryReset = action === "factory-reset";

  return (
    <ModalDialog title={content.title} className="max-w-md" onClose={onClose}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onApprove(
            factoryReset
              ? {
                  backup: backupState || undefined,
                  backupName: backupState
                    ? backupName.trim() || undefined
                    : undefined,
                }
              : undefined,
          );
        }}
      >
        <p className="text-sm text-foreground-muted">{content.description}</p>
        {factoryReset && (
          <div className="mt-4 space-y-3">
            <Checkbox
              label="Preserve current state as a profile"
              checked={backupState}
              onChange={setBackupState}
            />
            {backupState && (
              <TextField
                label="Backup profile name (optional)"
                value={backupName}
                onChange={setBackupName}
              />
            )}
          </div>
        )}
        <DialogFooter>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="submit"
            variant={factoryReset ? "danger" : "primary"}
            disabled={busy}
          >
            {content.buttonLabel}
          </Button>
        </DialogFooter>
      </form>
    </ModalDialog>
  );
}

function actionContent(action: api.SystemAction, bootGroup?: string) {
  switch (action) {
    case "commit":
      return {
        title: "Commit system",
        description: bootGroup
          ? `Commit boot group ${bootGroup} as the default system?`
          : "Commit the currently active boot group as the default system?",
        buttonLabel: "Commit",
      };
    case "reboot":
      return {
        title: "Reboot system",
        description: bootGroup
          ? `Reboot the device into boot group ${bootGroup} now? Running services will be interrupted.`
          : "Reboot the device now? Running services will be interrupted.",
        buttonLabel: "Reboot",
      };
    case "reboot-spare":
      return {
        title: "Reboot into spare system",
        description: bootGroup
          ? `Reboot the device into boot group ${bootGroup}? Running services will be interrupted.`
          : "Reboot the device into its spare boot group? Running services will be interrupted.",
        buttonLabel: "Reboot spare",
      };
    case "factory-reset":
      return {
        title: "Factory reset",
        description:
          "Reset persistent state and reboot the device. Unless preserved below, the current state and installed app data will be permanently removed.",
        buttonLabel: "Factory reset",
      };
  }
}
