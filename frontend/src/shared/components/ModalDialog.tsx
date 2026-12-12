import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { classes } from "../lib/classes";
import { buttonClasses } from "./Button";

export function ModalDialog({
  title,
  description,
  onClose,
  children,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Dialog.Root
      defaultOpen
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/30 transition-opacity duration-150 data-[starting-style]:opacity-0 dark:bg-black/60" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:pt-[12vh]">
          <Dialog.Popup
            className={classes(
              "flex max-h-[calc(100dvh-2rem)] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-divider bg-raised text-foreground shadow-popover outline-none transition-[opacity,transform] duration-150 data-[starting-style]:scale-[0.98] data-[starting-style]:opacity-0 sm:max-h-[76vh]",
              className,
            )}
          >
            <div className="flex items-start justify-between gap-4 px-5 pt-4">
              <div className="min-w-0">
                <Dialog.Title className="text-base font-semibold text-foreground">
                  {title}
                </Dialog.Title>
                {description && (
                  <Dialog.Description className="mt-1 text-sm text-foreground-muted">
                    {description}
                  </Dialog.Description>
                )}
              </div>
              <Dialog.Close
                className={classes(
                  buttonClasses({
                    variant: "ghost",
                    size: "sm",
                    iconOnly: true,
                  }),
                  "-mr-2 -mt-0.5",
                )}
                aria-label="Close"
              >
                <X size={16} />
              </Dialog.Close>
            </div>
            <div className="overflow-y-auto px-5 pb-5 pt-4">{children}</div>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Action row at the bottom of a dialog, visually separated from its content. */
export function DialogFooter({ children }: { children: ReactNode }) {
  return (
    <div className="sticky -bottom-5 -mx-5 -mb-5 mt-5 flex justify-end gap-2 border-t border-divider bg-raised px-5 py-3">
      {children}
    </div>
  );
}
