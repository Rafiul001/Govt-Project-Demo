import {
  ModalBackdrop,
  ModalBody,
  ModalContainer,
  ModalDialog,
  ModalFooter,
  ModalHeader,
  ModalHeading,
  Modal as ModalRoot,
  useOverlayState,
} from "@heroui/react";
import type { ReactNode } from "react";

type ModalProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
};

/** Controlled modal wrapper around the HeroUI modal primitives. */
export function Modal({
  isOpen,
  onOpenChange,
  title,
  children,
  footer,
  size = "md",
}: ModalProps) {
  const state = useOverlayState({ isOpen, onOpenChange });

  return (
    <ModalRoot state={state}>
      <ModalBackdrop>
        <ModalContainer placement="center" size={size}>
          <ModalDialog>
            <ModalHeader>
              <ModalHeading>{title}</ModalHeading>
            </ModalHeader>
            <ModalBody>{children}</ModalBody>
            {footer ? <ModalFooter>{footer}</ModalFooter> : null}
          </ModalDialog>
        </ModalContainer>
      </ModalBackdrop>
    </ModalRoot>
  );
}
