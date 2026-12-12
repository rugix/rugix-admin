import { Notice } from "./Notice";

export function ErrorBanner({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss?: () => void;
}) {
  return (
    <Notice tone="danger" onDismiss={onDismiss} className="whitespace-pre-line">
      {message}
    </Notice>
  );
}
