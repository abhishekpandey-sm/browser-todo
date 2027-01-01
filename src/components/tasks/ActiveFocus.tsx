import { Pause, Play, Timer } from "lucide-react";
import type { Task } from "../../types";

type ActiveFocusProps = {
  task: Task;
  now: number;
  onPause: (id: number) => void;
  onStart: (id: number) => void;
};

function formatTime(milliseconds: number): string {
  const seconds = Math.floor(Math.max(0, milliseconds) / 1000);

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
  onStart,
}: ActiveFocusProps) {
  const currentSessionElapsed =
    task.startedAt !== null
      ? Math.max(0, now - task.startedAt)
      : 0;

  const timerElapsed =
    task.timerElapsedMs + currentSessionElapsed;

  const remainingTime = Math.max(
    0,
    task.timerDurationMs -
      task.timerElapsedMs -
      currentSessionElapsed
  );

  const progress =
    task.timerDurationMs > 0
        ? Math.min(
            100,
            (timerElapsed / task.timerDurationMs) * 100
        )
        : 0;

    const remainingPercent = 100 - progress;

    const urgencyClass =
    remainingPercent <= 10
        ? "timer-urgent"
        : remainingPercent <= 25
        ? "timer-warning"
        : "timer-normal";

  return (
    <div className={`active-focus ${urgencyClass}`}>
      <div className="active-focus-info">
        <span className="active-focus-caption">
          <Timer size={14} />
          ACTIVE TASK
        </span>

        <h4>{task.title}</h4>
      </div>

      <div className="active-focus-controls">
        <span className="active-focus-countdown">
          {formatTime(remainingTime)}
        </span>

        {task.isRunning ? (
            <button
                className="task-control-button"
                onClick={() => onPause(task.id)}
                aria-label="Pause task"
                title="Pause"
            >
                <Pause size={17} />
            </button>
            ) : (
            <button
                className="task-control-button"
                onClick={() => onStart(task.id)}
                aria-label="Resume task"
                title="Resume"
            >
                <Play size={17} />
            </button>
            )}
      </div>
    
      <div className="active-focus-progress">
        <div className="active-focus-progress-track">
            <div
            className="active-focus-progress-fill"
            style={{ width: `${progress}%` }}
            />
        </div>
      </div>
    </div>
  );
}
