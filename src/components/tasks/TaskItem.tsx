import { Check } from "lucide-react";
import type { Task } from "../../types";

type TaskItemProps = {
  task: Task;
  onToggle: (id: number) => void;
};

export default function TaskItem({
  task,
  onToggle,
}: TaskItemProps) {
  return (
    <button
      className={`task-item ${
        task.completed ? "completed" : ""
      }`}
      onClick={() => onToggle(task.id)}
    >
      <span className={`task-checkbox ${task.completed ? "completed" : ""}`}>
        {task.completed && <Check size={14} />}
      </span>

      <span className="task-title">{task.title}</span>
    </button>
  );
}
