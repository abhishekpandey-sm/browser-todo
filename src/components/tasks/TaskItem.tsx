
import { Check, Play, Pause, CheckCircle } from "lucide-react";
import type { Task } from "../../types";

type TaskItemProps = {
  task: Task;
  now: number;
  onToggle: (id: number) => void;
  onStart: (id: number) => void;
  onPause: (id: number) => void;
  onComplete: (id: number) => void;
};

function formatTime(milliseconds: number): string {
  const safeMilliseconds = Number.isFinite(milliseconds)
    ? Math.max(0, milliseconds)
    : 0;

  const totalSeconds = Math.floor(safeMilliseconds / 1000);

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}


export default function TaskItem({
  task,
  now,
  onToggle,
  onStart,
  onPause,
  onComplete,
}: TaskItemProps) {
  const elapsedTime =
  task.totalTimeSpentMs +
  (task.isRunning && task.startedAt !== null
    ? Math.max(0, now - task.startedAt)
    : 0);

    
  return (
    <div
      className={`task-item ${
        task.completed ? "completed" : ""
      } ${task.isRunning ? "task-running" : ""}`}
    >
      <button
        className={`task-checkbox ${task.completed ? "completed" : ""}`}
        onClick={() => onToggle(task.id)}
        aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
      >
        {task.completed && <Check size={14} />}
      </button>

      <span className="task-title">{task.title}</span>

      <span className="task-time">{formatTime(elapsedTime)}</span>

      {!task.completed && (
        <div className="task-controls">
          {task.isRunning ? (
            <button
              className="task-control-button"
              onClick={() => onPause(task.id)}
              title="Pause task"
              aria-label="Pause task"
            >
              <Pause size={15} />
            </button>
          ) : (
            <button
              className="task-control-button"
              onClick={() => onStart(task.id)}
              title="Start task"
              aria-label="Start task"
            >
              <Play size={15} />
            </button>
          )}

          <button
            className="task-control-button task-complete-button"
            onClick={() => onComplete(task.id)}
            title="Complete task"
            aria-label="Complete task"
          >
            <CheckCircle size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
