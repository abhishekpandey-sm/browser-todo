
import { Pause, Timer } from "lucide-react";
import type { Task } from "../../types";

type ActiveFocusProps = {
  task: Task;
  now: number;
  onPause: (id: number) => void;
};

function formatTime(milliseconds: number): string {
  const safeTime = Math.max(0, milliseconds);
  const seconds = Math.floor(safeTime / 1000);

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  return [hours, minutes, remainingSeconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

export default function ActiveFocus({
  task,
  now,
  onPause,
}: ActiveFocusProps) {
  const elapsedTime =
    task.totalTimeSpentMs +
    (task.startedAt !== null
      ? Math.max(0, now - task.startedAt)
      : 0);

  return (
    <div className="active-focus">
      <div className="active-focus-info">
        <span className="active-focus-label">
          <span className="focus-pulse" />
          CURRENTLY FOCUSING
        </span>

        <h4>{task.title}</h4>

        <span className="active-focus-caption">
          <Timer size={13} />
          Focus session in progress
        </span>
      </div>

      <div className="active-focus-controls">
        <span className="active-focus-time">
          {formatTime(elapsedTime)}
        </span>

        <button
          className="task-control-button"
          onClick={() => onPause(task.id)}
          aria-label="Pause focus session"
          title="Pause"
        >
          <Pause size={17} />
        </button>
      </div>
    </div>
  );
}
