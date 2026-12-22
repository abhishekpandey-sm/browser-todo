
import { useState } from "react";
import type { Task } from "../types";

const initialTasks: Task[] = [
  {
    id: 1,
    title: "Work on Browser Todo",
    completed: true,
    totalTimeSpentMs: 0,
    startedAt: null,
    isRunning: false,
  },
  {
    id: 2,
    title: "Complete daily assignments",
    completed: false,
    totalTimeSpentMs: 0,
    startedAt: null,
    isRunning: false,
  },
  {
    id: 3,
    title: "Review project progress",
    completed: false,
    totalTimeSpentMs: 0,
    startedAt: null,
    isRunning: false,
  },
  {
    id: 4,
    title: "Push changes to GitHub",
    completed: false,
    totalTimeSpentMs: 0,
    startedAt: null,
    isRunning: false,
  },
];

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  const toggleTask = (id: number) => {
    const now = Date.now();

    setTasks((current) =>
      current.map((task) => {
        if (task.id !== id) return task;

        const completed = !task.completed;

        return {
          ...task,
          completed,
          totalTimeSpentMs:
            completed && task.isRunning && task.startedAt !== null
              ? task.totalTimeSpentMs +
                Math.max(0, now - task.startedAt)
              : task.totalTimeSpentMs,
          startedAt: completed ? null : task.startedAt,
          isRunning: completed ? false : task.isRunning,
        };
      })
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

    if (isDuplicate) return false;

    setTasks((current) => [
      ...current,
      {
        id: Date.now(),
        title: trimmedTitle,
        completed: false,
        spaceId,
        totalTimeSpentMs: 0,
        startedAt: null,
        isRunning: false,
      },
    ]);

    return true;
  };

  const startTask = (id: number) => {
    const now = Date.now();

    setTasks((current) =>
      current.map((task) => {
        if (task.id === id) {
          if (task.completed || task.isRunning) return task;

          return {
            ...task,
            isRunning: true,
            startedAt: now,
          };
        }

        if (task.isRunning && task.startedAt !== null) {
          return {
            ...task,
            totalTimeSpentMs:
              task.totalTimeSpentMs +
              Math.max(0, now - task.startedAt),
            startedAt: null,
            isRunning: false,
          };
        }

        return task;
      })
    );
  };

  const pauseTask = (id: number) => {
    const now = Date.now();

    setTasks((current) =>
      current.map((task) => {
        if (task.id !== id || !task.isRunning || task.startedAt === null) {
          return task;
        }

        return {
          ...task,
          totalTimeSpentMs:
            task.totalTimeSpentMs +
            Math.max(0, now - task.startedAt),
          startedAt: null,
          isRunning: false,
        };
      })
    );
  };

  const completeTask = (id: number) => {
    const now = Date.now();

    setTasks((current) =>
      current.map((task) => {
        if (task.id !== id) return task;

        return {
          ...task,
          completed: true,
          totalTimeSpentMs:
            task.totalTimeSpentMs +
            (task.isRunning && task.startedAt !== null
              ? Math.max(0, now - task.startedAt)
              : 0),
          startedAt: null,
          isRunning: false,
        };
      })
    );
  };

  return {
    tasks,
    toggleTask,
    createTask,
    startTask,
    pauseTask,
    completeTask,
  };
}
