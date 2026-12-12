import { useState } from "react";
import type { api } from "../../generated";
import { Button } from "../../shared/components/Button";
import { PendingState } from "../../shared/components/EmptyState";
import { PageHeader } from "../../shared/components/PageHeader";
import { Status } from "../../shared/components/Status";
import { Surface } from "../../shared/components/Surface";
import { CompatibilityProblems } from "./CompatibilityProblems";
import { ComponentInventory } from "./ComponentInventory";
import { ScannedRootsDialog } from "./ScannedRootsDialog";

export function ComponentsPage({
  report,
  loading,
}: {
  report?: api.ComponentsCheckResponse;
  loading?: boolean;
}) {
  const [rootsDialogOpen, setRootsDialogOpen] = useState(false);

  if (!report) {
    return (
      <div className="space-y-6">
        <PageHeader title="Components" />
        <Surface>
          <PendingState
            label={
              loading
                ? "Component information is loading."
                : "Component information is unavailable."
            }
          />
        </Surface>
      </div>
    );
  }

  const components = [...report.components].sort((left, right) =>
    left.component.id.localeCompare(right.component.id),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Components"
        meta={
          <>
            <span className="tabular-nums">{components.length} loaded</span>
            <ConsistencyStatus consistent={report.consistent} />
          </>
        }
        actions={
          <Button onClick={() => setRootsDialogOpen(true)}>
            Scanned roots
            <span className="tabular-nums text-foreground-subtle">
              {report.roots.length}
            </span>
          </Button>
        }
      />

      <CompatibilityProblems problems={report.problems} />
      <ComponentInventory components={components} />

      {rootsDialogOpen && (
        <ScannedRootsDialog
          roots={report.roots}
          onClose={() => setRootsDialogOpen(false)}
        />
      )}
    </div>
  );
}

function ConsistencyStatus({ consistent }: { consistent?: boolean }) {
  if (consistent === undefined) {
    return <Status tone="neutral">Consistency unknown</Status>;
  }
  return consistent ? (
    <Status tone="success">Consistent</Status>
  ) : (
    <Status tone="danger">Inconsistent</Status>
  );
}
