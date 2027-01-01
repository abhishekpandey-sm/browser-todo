import { useState } from "react";
import type { Space } from "../../types";
import Modal from "../common/Modal";

type AddTaskModalProps = {
  spaces: Space[];
  selectedSpaceId: number | null;
  onClose: () => void;
  onCreate: (
  title: string,
  spaceId: number | null,
  repeatDaily: boolean
) => boolean;
};

export default function AddTaskModal({
  spaces,
  selectedSpaceId,
  onClose,
  onCreate,
}: AddTaskModalProps) {
  const [repeatDaily, setRepeatDaily] = useState(false);
  const [taskName, setTaskName] = useState("");
  const [taskSpaceId, setTaskSpaceId] =
    useState<number | null>(selectedSpaceId);

  const handleCreate = () => {
    if (!taskName.trim()) return;

    const success = onCreate(taskName, taskSpaceId, repeatDaily);

    if (success) {
      onClose();
    }
  };

  return (
    <Modal onClose={onClose}>
      <div className="space-modal">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">GET THINGS DONE</span>
            <h2>Create a task</h2>
          </div>

          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <label className="modal-label">TASK NAME</label>

        <input
          className="space-input"
          placeholder="What needs to be done?"
          value={taskName}
          onChange={(event) => setTaskName(event.target.value)}
          autoFocus
          onKeyDown={(event) => {
            if (event.key === "Enter") handleCreate();
          }}
        />

        <label className="modal-label">ADD TO SPACE</label>

        <select
          className="space-input"
          value={taskSpaceId ?? ""}
          onChange={(event) =>
            setTaskSpaceId(
              event.target.value === ""
                ? null
                : Number(event.target.value)
            )
          }
        >
          <option value="">No Space — Standalone task</option>

          {spaces.map((space) => (
            <option key={space.id} value={space.id}>
              {space.icon} {space.name}
            </option>
          ))}
        </select>

        <label className="daily-repeat-option">
        <input
            type="checkbox"
            checked={repeatDaily}
            onChange={(event) => setRepeatDaily(event.target.checked)}
        />

        <span>
            <strong>Repeat every day</strong>
            <small>Keep this task and reset it at midnight.</small>
        </span>
        </label>

        <div className="modal-actions">
          <button className="modal-cancel" onClick={onClose}>
            Cancel
          </button>

          <button
            className="modal-create"
            onClick={handleCreate}
            disabled={!taskName.trim()}
          >
            Create task
          </button>
        </div>
      </div>
    </Modal>
  );
}
