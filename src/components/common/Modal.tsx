import type { ReactNode } from "react";

type ModalProps = {
  children: ReactNode;
  onClose: () => void;
};

export default function Modal({ children, onClose }: ModalProps) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
