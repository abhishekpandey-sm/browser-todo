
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

  const createTask = (
    title: string,
    spaceId: number | null
  ) => {
    if (!title.trim()) return;

    setTasks((current) => [
      ...current,
      {
        id: Date.now(),
        title: title.trim(),
        completed: false,
        spaceId,
      },
    ]);
  };

  return {
    tasks,
    toggleTask,
    createTask,
  };
}
