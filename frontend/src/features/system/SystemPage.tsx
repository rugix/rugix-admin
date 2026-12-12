import { entries } from "@sidex/types";
import { useState } from "react";
import type { api } from "../../generated";
import { Button } from "../../shared/components/Button";
import { ModalDialog } from "../../shared/components/ModalDialog";
import { Notice } from "../../shared/components/Notice";
import { PageHeader } from "../../shared/components/PageHeader";
import { Surface } from "../../shared/components/Surface";
import { Tooltip } from "../../shared/components/Tooltip";
import { UploadPanel } from "../install/UploadPanel";
import { BootGroups } from "./BootGroups";
import { SlotList } from "./SlotList";
import { StatePanel } from "./StatePanel";
import { SystemActionDialog } from "./SystemActionDialog";
import { SystemOverview } from "./SystemOverview";

type PendingSystemAction = {
  action: api.SystemAction;
  bootGroup?: string;
};

export function SystemPage({
  system,
  dangerouslyInsecure,
  features,
  onAction,
  onUpload,
  onUrlInstall,
  loading,
  busy,
}: {
  system?: api.SystemInfoResponse;
  dangerouslyInsecure: boolean;
  features?: api.DaemonFeatures;
  loading?: boolean;
  busy: boolean;
  onAction: (action: api.SystemAction, query?: api.SystemActionOptions) => void;
  onUpload: (file: File, options: api.SystemInstallOptions) => void;
  onUrlInstall: (url: string, options: api.SystemInstallOptions) => void;
}) {
  const [installDialogOpen, setInstallDialogOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingSystemAction>();
  const boot = system?.boot;
  const slots = entries(system?.slots ?? {});
  const canCommit = features?.systemCommit === true && boot !== undefined;
  const systemUncommitted =
    boot?.activeGroup !== undefined &&
    boot.defaultGroup !== undefined &&
    boot.activeGroup !== boot.defaultGroup;

  return (
    <div className="space-y-6">
      <PageHeader
        title="System"
        actions={
          boot &&
          (systemUncommitted ? (
            <Tooltip content="Commit the current system before installing another update.">
              <Button aria-label="Install system update" disabled>
                Install update
              </Button>
            </Tooltip>
          ) : (
            <Button
              variant="primary"
              aria-label="Install system update"
              disabled={busy}
              onClick={() => setInstallDialogOpen(true)}
            >
              Install update
            </Button>
          ))
        }
      />

      {systemUncommitted && (
        <Notice
          tone="warning"
          title={`Boot group ${boot.activeGroup} is running but not committed`}
          action={
            canCommit && (
              <Button
                variant="primary"
                size="sm"
                disabled={busy}
                onClick={() =>
                  setPendingAction({
                    action: "commit",
                    bootGroup: boot.activeGroup,
                  })
                }
              >
                Commit
              </Button>
            )
          }
        >
          Unless you commit it, the device boots into boot group{" "}
          {boot.defaultGroup} on the next reboot. Commit it before installing
          another update.
        </Notice>
      )}
      {!loading && system && !boot && (
        <Notice tone="warning">
          No boot flow is configured. System updates are unavailable on this
          device.
        </Notice>
      )}

      <SystemOverview system={system} />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Surface
          title="System slots"
          meta={system && slots.length > 0 ? slots.length : undefined}
          bodyClassName="p-0"
        >
          <SlotList
            slots={slots}
            loaded={system !== undefined}
            loading={loading}
          />
        </Surface>

        <div className="space-y-4">
          <BootGroups
            boot={boot}
            canReboot={features?.systemReboot === true}
            busy={busy}
            onReboot={(action, bootGroup) =>
              setPendingAction({ action, bootGroup })
            }
          />
          <StatePanel
            state={system?.state}
            loading={loading}
            canFactoryReset={features?.factoryReset === true}
            busy={busy}
            onFactoryReset={() => setPendingAction({ action: "factory-reset" })}
          />
        </div>
      </div>

      {installDialogOpen && boot && (
        <ModalDialog
          title="Install system update"
          description="Upload an update bundle or install one from a URL."
          onClose={() => setInstallDialogOpen(false)}
        >
          <UploadPanel
            urlLabel="Update URL"
            system
            allowUrl
            dangerouslyInsecure={dangerouslyInsecure}
            systemRebootEnabled={features?.systemReboot === true}
            onCancel={() => setInstallDialogOpen(false)}
            onStarted={() => setInstallDialogOpen(false)}
            onUpload={onUpload}
            onUrlInstall={onUrlInstall}
            busy={busy}
          />
        </ModalDialog>
      )}

      {pendingAction && (
        <SystemActionDialog
          action={pendingAction.action}
          bootGroup={pendingAction.bootGroup}
          busy={busy}
          onClose={() => setPendingAction(undefined)}
          onApprove={(options) => {
            onAction(pendingAction.action, options);
            setPendingAction(undefined);
          }}
        />
      )}
    </div>
  );
}
