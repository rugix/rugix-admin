import { useState } from "react";
import type { api } from "../../generated";
import { Button } from "../../shared/components/Button";
import { Checkbox } from "../../shared/components/Field";
import { DialogFooter, ModalDialog } from "../../shared/components/ModalDialog";
import { generationLabel } from "../../shared/lib/format";

export type AppApprovalAction = Extract<
  api.AppAction,
  "activate" | "deactivate" | "rollback" | "remove"
>;

export function AppActionDialog({
  app,
  action,
  generation,
  dangerouslyInsecure,
  busy,
  onClose,
  onApprove,
}: {
  app: string;
  action: AppApprovalAction;
  generation?: api.AppGeneration["number"];
  dangerouslyInsecure: boolean;
  busy: boolean;
  onClose: () => void;
  onApprove: (skipCompatibilityCheck: boolean) => void;
}) {
  const [skipCompatibilityCheck, setSkipCompatibilityCheck] = useState(false);
  const content = actionContent(app, action, generation);

  return (
    <ModalDialog title={content.title} className="max-w-md" onClose={onClose}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onApprove(skipCompatibilityCheck);
        }}
      >
        <p className="text-sm text-foreground-muted">{content.description}</p>
        {dangerouslyInsecure && (
          <div className="mt-4">
            <Checkbox
              label="Skip compatibility checks"
              checked={skipCompatibilityCheck}
              onChange={setSkipCompatibilityCheck}
              danger
            />
          </div>
        )}
        <DialogFooter>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="submit"
            variant={action === "remove" ? "danger" : "primary"}
            disabled={busy}
          >
            {content.buttonLabel}
          </Button>
        </DialogFooter>
      </form>
    </ModalDialog>
  );
}

function actionContent(
  app: string,
  action: AppApprovalAction,
  generation?: api.AppGeneration["number"],
) {
  const appName = <span className="font-medium text-foreground">{app}</span>;
  switch (action) {
    case "activate":
      return {
        title: "Activate generation",
        description: (
          <>
            Activate generation {generationLabel(generation)} for {appName}?
          </>
        ),
        buttonLabel: "Activate",
      };
    case "deactivate":
      return {
        title: "Deactivate app",
        description: <>Deactivate {appName} and its current generation?</>,
        buttonLabel: "Deactivate",
      };
    case "rollback":
      return {
        title: "Rollback app",
        description: (
          <>Roll back {appName} to its previously active generation?</>
        ),
        buttonLabel: "Rollback",
      };
    case "remove":
      return {
        title: "Remove app",
        description: (
          <>
            Remove {appName} and all of its generations? This action cannot be
            undone.
          </>
        ),
        buttonLabel: "Remove app",
      };
  }
}
