
import { Check, Play, Trash2, Clock } from "lucide-react";
import type { Task } from "../../types";

type TaskItemProps = {
  task: Task;
  onToggle: (id: number) => void;
  onStart: (id: number) => void;
  onPause: (id: number) => void;
  onDelete: (id: number) => void;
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

export default function TaskItem({
  task,
  onToggle,
  onStart,
  onDelete,
}: TaskItemProps) {
  const isExpired =
    task.timerElapsedMs >= task.timerDurationMs &&
    !task.isRunning;

  const remainingTime = Math.max(
    0,
    task.timerDurationMs - task.timerElapsedMs
  );

  return (
    <div
      className={`task-item ${
        task.completed ? "completed" : ""
      } ${task.isRunning ? "task-running" : ""} ${
        isExpired ? "task-expired" : ""
      }`}
    >
      <button
        className={`task-checkbox ${
          task.completed ? "completed" : ""
        }`}
        onClick={() => onToggle(task.id)}
        aria-label={
          task.completed ? "Mark incomplete" : "Mark complete"
        }
        aria-pressed={task.completed}
      >
        {task.completed && <Check size={14} />}
      </button>

      <div className="task-item-main">
        <span className="task-title">{task.title}</span>

        {!task.completed && (
          <span className="task-item-duration">
            <Clock size={12} />
            {isExpired
              ? "Time completed · Restart available"
              : formatTime(remainingTime)}
          </span>
        )}
      </div>

      <div className="task-controls">
        {!task.completed && !task.isRunning && (
          <button
            className="task-control-button"
            onClick={() => onStart(task.id)}
            title={isExpired ? "Restart timer" : "Start task"}
            aria-label={isExpired ? "Restart timer" : "Start task"}
          >
            <Play size={15} />
          </button>
        )}

        <button
          className="task-control-button task-delete-button"
          onClick={() => onDelete(task.id)}
          title="Delete task"
          aria-label={`Delete ${task.title}`}
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}
