
import { useState } from "react";
import { ChevronDown, ChevronUp, Clock } from "lucide-react";
import type { Space } from "../../types";
import Modal from "../common/Modal";

type AddTaskModalProps = {
  spaces: Space[];
  selectedSpaceId: number | null;
  onClose: () => void;
  onCreate: (
    title: string,
    spaceId: number | null,
    repeatDaily: boolean,
    timerDurationMs: number
  ) => boolean;
};

const presets = [15, 30, 45, 60, 90];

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

  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(30);

  const totalMinutes = hours * 60 + minutes;
  const timerDurationMs = totalMinutes * 60 * 1000;

  const adjustValue = (
    type: "hours" | "minutes",
    direction: number
  ) => {
    if (type === "hours") {
      setHours((current) =>
        Math.min(23, Math.max(0, current + direction))
      );
    } else {
      setMinutes((current) =>
        Math.min(59, Math.max(0, current + direction))
      );
    }
  };

  const handleWheel = (
    event: React.WheelEvent<HTMLDivElement>,
    type: "hours" | "minutes"
  ) => {
    event.preventDefault();
    adjustValue(type, event.deltaY > 0 ? -1 : 1);
  };

  const selectPreset = (preset: number) => {
    setHours(Math.floor(preset / 60));
    setMinutes(preset % 60);
  };

  const handleCreate = () => {
    if (!taskName.trim() || totalMinutes <= 0) return;

    const success = onCreate(
      taskName,
      taskSpaceId,
      repeatDaily,
      timerDurationMs
    );

    if (success) onClose();
  };

  const NumberDial = ({
    type,
    value,
  }: {
    type: "hours" | "minutes";
    value: number;
  }) => (
    <div
      className="timer-dial-column"
      onWheel={(event) => handleWheel(event, type)}
    >
      <button
        type="button"
        className="timer-dial-arrow"
        onClick={() => adjustValue(type, 1)}
        aria-label={`Increase ${type}`}
        disabled={value === (type === "hours" ? 23 : 59)}
      >
        <ChevronUp size={20} />
      </button>

      <div className="timer-dial-value">
        {String(value).padStart(2, "0")}
      </div>

      <button
        type="button"
        className="timer-dial-arrow"
        onClick={() => adjustValue(type, -1)}
        aria-label={`Decrease ${type}`}
        disabled={value === 0}
      >
        <ChevronDown size={20} />
      </button>

      <span className="timer-dial-label">{type}</span>
    </div>
  );

  return (
    <Modal onClose={onClose}>
      <div className="space-modal add-task-modal">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">GET THINGS DONE</span>
            <h2>Create a task</h2>
          </div>

          <button
            className="modal-close"
            onClick={onClose}
            aria-label="Close"
          >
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

        <div className="timer-picker">
          <div className="timer-picker-heading">
            <div>
              <label className="modal-label">TASK DURATION</label>
              <span className="timer-picker-description">
                How long do you want to focus?
              </span>
            </div>

            <Clock size={19} />
          </div>

          <div className="timer-dial">
            <NumberDial type="hours" value={hours} />

            <span className="timer-dial-separator">:</span>

            <NumberDial type="minutes" value={minutes} />
          </div>

          <div className="timer-presets">
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                className={`timer-preset ${
                  totalMinutes === preset ? "selected" : ""
                }`}
                onClick={() => selectPreset(preset)}
              >
                {preset < 60 ? `${preset}m` : `${preset / 60}h`}
              </button>
            ))}
          </div>

          <span className="timer-selection-caption">
            {totalMinutes > 0
              ? `${hours > 0 ? `${hours} hour${hours > 1 ? "s" : ""} ` : ""}${minutes > 0 ? `${minutes} minute${minutes > 1 ? "s" : ""}` : ""} selected`
              : "Select a duration greater than zero"}
          </span>
        </div>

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
            disabled={!taskName.trim() || totalMinutes <= 0}
          >
            Create task
          </button>
        </div>
      </div>
    </Modal>
  );
}
