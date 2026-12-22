
import { useState } from "react";
import type { Task } from "../types";

const initialTasks: Task[] = [
  { id: 1, title: "Work on Browser Todo", completed: true },
  { id: 2, title: "Complete daily assignments", completed: false },
  { id: 3, title: "Review project progress", completed: false },
  { id: 4, title: "Push changes to GitHub", completed: false },
];

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  const toggleTask = (id: number) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  };

  const createTask = (title: string, spaceId: number | null): boolean => {
    const trimmedTitle = title.trim().replace(/\s+/g, " ");

    if (!trimmedTitle) return false;

    const isDuplicate = tasks.some(
        (task) =>
        task.title.trim().replace(/\s+/g, " ").toLowerCase() ===
            trimmedTitle.toLowerCase() &&
        (task.spaceId ?? null) === spaceId
    );

    if (isDuplicate) {
        return false;
    }

    setTasks((current) => [
        ...current,
        {
        id: Date.now(),
        title: trimmedTitle,
        completed: false,
        spaceId,
        },
    ]);

    return true;
  };

  return {
    tasks,
    toggleTask,
    createTask,
  };
}
