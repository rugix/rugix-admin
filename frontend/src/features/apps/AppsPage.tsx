import { Plus } from "lucide-react";
import { useState } from "react";
import type { api } from "../../generated";
import { Button } from "../../shared/components/Button";
import { ModalDialog } from "../../shared/components/ModalDialog";
import { PageHeader } from "../../shared/components/PageHeader";
import { Surface } from "../../shared/components/Surface";
import { UploadPanel } from "../install/UploadPanel";
import { AppActionDialog, type AppApprovalAction } from "./AppActionDialog";
import { AppDetails } from "./AppDetails";
import { AppInventory } from "./AppInventory";
import { GarbageCollectDialog } from "./GarbageCollectDialog";

type PendingAppAction = {
  app: string;
  action: AppApprovalAction;
  generation?: api.AppGeneration["number"];
};

export function AppsPage({
  apps,
  dangerouslyInsecure,
  appLifecycleEnabled,
  selected,
  info,
  onSelect,
  onUpload,
  onUrlInstall,
  onAction,
  onGarbageCollect,
  loading,
  infoLoading,
  busy,
}: {
  apps?: api.AppSummary[];
  dangerouslyInsecure: boolean;
  appLifecycleEnabled: boolean;
  selected?: api.AppSummary;
  info?: api.AppInfoResponse;
  onSelect: (app?: string) => void;
  onUpload: (file: File, options: api.SystemInstallOptions) => void;
  onUrlInstall: (url: string, options: api.SystemInstallOptions) => void;
  onAction: (
    app: string,
    action: api.AppAction,
    query?: api.AppActionOptions,
  ) => void;
  onGarbageCollect: (
    keep: NonNullable<api.AppGarbageCollectionOptions["keep"]>,
  ) => void;
  loading?: boolean;
  infoLoading?: boolean;
  busy: boolean;
}) {
  const appSummaries = apps ?? [];
  const selectedInfo = info?.name === selected?.name ? info : undefined;
  const [installDialogOpen, setInstallDialogOpen] = useState(false);
  const [allAppsGarbageCollectDialogOpen, setAllAppsGarbageCollectDialogOpen] =
    useState(false);
  const [appToGarbageCollect, setAppToGarbageCollect] = useState<string>();
  const [pendingAppAction, setPendingAppAction] = useState<PendingAppAction>();

  function approveAppAction(skipCompatibilityCheck: boolean) {
    if (!pendingAppAction) return;
    const options: api.AppActionOptions = {
      generation: pendingAppAction.generation,
      skipCompatibilityCheck: skipCompatibilityCheck || undefined,
    };
    onAction(pendingAppAction.app, pendingAppAction.action, options);
    setPendingAppAction(undefined);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Apps"
        meta={
          apps && (
            <span className="tabular-nums">
              {appSummaries.length} installed
            </span>
          )
        }
        actions={
          <>
            {appLifecycleEnabled && appSummaries.length > 0 && (
              <Button
                aria-label="Garbage collect apps"
                disabled={busy}
                onClick={() => setAllAppsGarbageCollectDialogOpen(true)}
              >
                Garbage collect
              </Button>
            )}
            <Button
              variant="primary"
              aria-label="Install app"
              disabled={busy}
              onClick={() => setInstallDialogOpen(true)}
            >
              <Plus aria-hidden="true" size={15} />
              Install app
            </Button>
          </>
        }
      />

      <Surface bodyClassName="p-0">
        <AppInventory
          apps={appSummaries}
          loaded={apps !== undefined}
          loading={loading}
          selected={selected?.name}
          lifecycleEnabled={appLifecycleEnabled}
          busy={busy}
          onSelect={onSelect}
          onWorkloadAction={(app, action) => onAction(app, action)}
          onApprovalAction={(app, action) =>
            setPendingAppAction({ app, action })
          }
          onGarbageCollect={setAppToGarbageCollect}
          expandedContent={
            selected && (
              <AppDetails
                key={selected.name}
                app={selected}
                info={selectedInfo}
                lifecycleEnabled={appLifecycleEnabled}
                loading={infoLoading}
                busy={busy}
                onActivate={(generation) =>
                  setPendingAppAction({
                    app: selected.name,
                    action: "activate",
                    generation,
                  })
                }
              />
            )
          }
        />
      </Surface>

      {installDialogOpen && (
        <ModalDialog
          title="Install app"
          description="Upload an app bundle or install one from a URL."
          onClose={() => setInstallDialogOpen(false)}
        >
          <UploadPanel
            urlLabel="Bundle URL"
            allowUrl
            dangerouslyInsecure={dangerouslyInsecure}
            onCancel={() => setInstallDialogOpen(false)}
            onStarted={() => setInstallDialogOpen(false)}
            onUpload={onUpload}
            onUrlInstall={onUrlInstall}
            busy={busy}
          />
        </ModalDialog>
      )}

      {allAppsGarbageCollectDialogOpen && (
        <GarbageCollectDialog
          title="Garbage collect apps"
          description="Remove older generations from every installed app. Choose how many previously active generations to retain for each app."
          inputLabel="Previous generations to keep per app"
          busy={busy}
          onClose={() => setAllAppsGarbageCollectDialogOpen(false)}
          onGarbageCollect={(keep) => {
            onGarbageCollect(keep);
            setAllAppsGarbageCollectDialogOpen(false);
          }}
        />
      )}

      {appToGarbageCollect && (
        <GarbageCollectDialog
          title={`Garbage collect ${appToGarbageCollect}`}
          description={`Remove older generations from ${appToGarbageCollect}. Choose how many previously active generations to retain.`}
          inputLabel="Previous generations to keep"
          busy={busy}
          onClose={() => setAppToGarbageCollect(undefined)}
          onGarbageCollect={(keep) => {
            onAction(appToGarbageCollect, "gc", { keep });
            setAppToGarbageCollect(undefined);
          }}
        />
      )}

      {pendingAppAction && (
        <AppActionDialog
          app={pendingAppAction.app}
          action={pendingAppAction.action}
          generation={pendingAppAction.generation}
          dangerouslyInsecure={dangerouslyInsecure}
          busy={busy}
          onClose={() => setPendingAppAction(undefined)}
          onApprove={approveAppAction}
        />
      )}
    </div>
  );
}
