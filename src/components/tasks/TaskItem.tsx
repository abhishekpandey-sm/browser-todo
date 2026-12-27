
import { Check, Play, Pause, Trash2 } from "lucide-react";
import type { Task } from "../../types";

type TaskItemProps = {
  task: Task;
  onToggle: (id: number) => void;
  onStart: (id: number) => void;
  onPause: (id: number) => void;
  onDelete: (id: number) => void;
};

export default function TaskItem({
  task,
  onToggle,
  onStart,
  onPause,
  onDelete,
}: TaskItemProps) {
  return (
    <div
      className={`task-item ${
        task.completed ? "completed" : ""
      } ${task.isRunning ? "task-running" : ""}`}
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

      <span className="task-title">{task.title}</span>

      <div className="task-controls">
        {!task.completed && (
          task.isRunning ? (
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
              title="Start or resume task"
              aria-label="Start or resume task"
            >
              <Play size={15} />
            </button>
          )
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

