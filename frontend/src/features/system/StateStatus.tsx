import type { api } from "../../generated";
import { Status } from "../../shared/components/Status";

export function StateStatus({ state }: { state: api.SystemStateInfo }) {
  switch (state.status) {
    case "Active":
      return <Status tone="success">Active</Status>;
    case "Disabled":
      return <Status tone="neutral">Disabled</Status>;
    case "Error":
      return <Status tone="danger">Error</Status>;
  }
}
