import { useState } from "react";
import Modal from "../common/Modal";

type AddSpaceModalProps = {
  onClose: () => void;
  onCreate: (
    name: string,
    icon: string,
    color: string
  ) => boolean;
};

const icons = ["📁", "💻", "🎓", "🎯", "💡", "❤️"];

const colors = [
  "#e9b77b",
  "#a5b4fc",
  "#86cdb0",
  "#f28b82",
  "#c4a1ff",
];

export default function AddSpaceModal({
  onClose,
  onCreate,
}: AddSpaceModalProps) {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("📁");
  const [color, setColor] = useState("#e9b77b");

  const handleCreate = () => {
    if (!name.trim()) return;

    const success = onCreate(name, icon, color);

    if (success) {
        onClose();
    };
  }

  return (
    <Modal onClose={onClose}>
      <div className="space-modal">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">ORGANIZE YOUR WORK</span>
            <h2>Create a Space</h2>
          </div>

          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <label className="modal-label">SPACE NAME</label>

        <input
          className="space-input"
          placeholder="e.g. Personal, Calorie Lens..."
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoFocus
        />

        <label className="modal-label">CHOOSE ICON</label>

        <div className="space-options">
          {icons.map((item) => (
            <button
              key={item}
              className={`space-option ${
                icon === item ? "selected" : ""
              }`}
              onClick={() => setIcon(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <label className="modal-label">ACCENT COLOR</label>

        <div className="space-colors">
          {colors.map((item) => (
            <button
              key={item}
              className={`space-color ${
                color === item ? "selected" : ""
              }`}
              style={{ background: item }}
              onClick={() => setColor(item)}
              aria-label={`Choose ${item}`}
            />
          ))}
        </div>

        <div className="modal-actions">
          <button className="modal-cancel" onClick={onClose}>
            Cancel
          </button>

          <button
            className="modal-create"
            onClick={handleCreate}
            disabled={!name.trim()}
          >
            Create Space
          </button>
        </div>
      </div>
    </Modal>
  );
}
