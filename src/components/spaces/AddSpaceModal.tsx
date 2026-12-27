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
  "#E5A64B", // Amber
  "#548FE8", // Blue
  "#9670E8", // Violet
  "#38A879", // Emerald
  "#E87972", // Coral
  "#D96E9B", // Rose
  "#36AAA6", // Teal
  "#7186E8", // Indigo
];

export default function AddSpaceModal({
  onClose,
  onCreate,
}: AddSpaceModalProps) {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("📁");
  const [color, setColor] = useState("#E5A64B");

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
