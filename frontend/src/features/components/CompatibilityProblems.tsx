import { CircleAlert } from "lucide-react";
import type { ReactNode } from "react";
import type { api } from "../../generated";
import { Surface } from "../../shared/components/Surface";
import { CodeText, sourceKindLabel } from "./presentation";

export function CompatibilityProblems({
  problems,
}: {
  problems: api.ComponentProblem[];
}) {
  if (problems.length === 0) return null;

  return (
    <Surface
      title="Compatibility problems"
      meta={problems.length}
      bodyClassName="p-0"
    >
      <ul className="divide-y divide-divider">
        {problems.map((problem, index) => (
          <li key={index} className="flex gap-3 px-4 py-3">
            <CircleAlert
              aria-hidden="true"
              size={16}
              className="mt-0.5 shrink-0 text-danger"
            />
            <div className="min-w-0">
              <div className="break-words text-sm font-medium">
                {problemTitle(problem)}
              </div>
              <div className="mt-0.5 break-words text-sm text-foreground-muted">
                {problemDescription(problem)}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Surface>
  );
}

function problemTitle(problem: api.ComponentProblem) {
  switch (problem.kind) {
    case "DuplicateComponent":
      return (
        <>
          Duplicate component <CodeText plain>{problem.id}</CodeText>
        </>
      );
    case "DuplicateClaim":
      return (
        <>
          Duplicate claim <CodeText plain>{problem.id}</CodeText>
        </>
      );
    case "UnsatisfiedRequirement":
      return (
        <>
          <CodeText plain>{problem.component.id}</CodeText> requires{" "}
          <CodeText plain>{selectorText(problem.selector)}</CodeText>
        </>
      );
    case "Conflict":
      return (
        <>
          <CodeText plain>{problem.component.id}</CodeText> conflicts with{" "}
          <CodeText plain>{problem.provider.id}</CodeText>
        </>
      );
  }
}

function problemDescription(problem: api.ComponentProblem) {
  switch (problem.kind) {
    case "DuplicateComponent":
      return (
        <>
          Declared by{" "}
          {joinNodes(
            problem.sources.map((source, index) => (
              <SourceSummary
                key={`${source.kind}:${source.path}:${index}`}
                source={source}
              />
            )),
          )}
          .
        </>
      );
    case "DuplicateClaim":
      return (
        <>
          Claimed by{" "}
          {joinNodes(
            problem.components.map((component, index) => (
              <ComponentRefSummary
                key={`${component.id}:${index}`}
                component={component}
              />
            )),
          )}
          .
        </>
      );
    case "UnsatisfiedRequirement":
      return (
        <>
          No loaded component provides{" "}
          <CodeText>{selectorText(problem.selector)}</CodeText>.
        </>
      );
    case "Conflict":
      return (
        <>
          <CodeText>{problem.provider.id}</CodeText> provides{" "}
          <CodeText>{selectorText(problem.capability)}</CodeText>, matching{" "}
          <CodeText>{selectorText(problem.selector)}</CodeText>.
        </>
      );
  }
}

function joinNodes(nodes: ReactNode[]) {
  return nodes.flatMap((node, index) => (index === 0 ? [node] : [", ", node]));
}

function ComponentRefSummary({ component }: { component: api.ComponentRef }) {
  if (!component.source) {
    return <CodeText>{component.id}</CodeText>;
  }
  if (component.source.kind === "App") {
    return (
      <>
        <CodeText>{component.id}</CodeText>
        {component.source.generation !== undefined && (
          <> (generation {String(component.source.generation)})</>
        )}
      </>
    );
  }
  return (
    <>
      <CodeText>{component.id}</CodeText> (
      <SourceSummary source={component.source} />)
    </>
  );
}

function SourceSummary({ source }: { source: api.ComponentSource }) {
  if (source.kind === "App" && source.app) {
    return (
      <>
        app <CodeText>{source.app}</CodeText>
        {source.generation !== undefined && (
          <>, generation {String(source.generation)}</>
        )}
      </>
    );
  }
  if (source.app || source.generation !== undefined) {
    return (
      <>
        {sourceKindLabel(source.kind)}
        {source.app && (
          <>
            {" "}
            app <CodeText>{source.app}</CodeText>
          </>
        )}
        {source.generation !== undefined && (
          <>, generation {String(source.generation)}</>
        )}
      </>
    );
  }
  return <>{sourceKindLabel(source.kind)} component</>;
}

function selectorText(selector: api.Capability | api.CapabilitySelector) {
  const version = selector.version ? ` ${selector.version}` : "";
  const value = selector.value ? ` = ${selector.value}` : "";
  return `${selector.id}${version}${value}`;
}
