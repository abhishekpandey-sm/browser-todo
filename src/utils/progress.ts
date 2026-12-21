import type { Task } from "../types";

export function getProgress(tasks: Task[]) {
  const completed = tasks.filter((task) => task.completed).length;
  const total = tasks.length;

  return {
    completed,
    total,
    percentage:
      total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}
