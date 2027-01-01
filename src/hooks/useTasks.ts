
import { useEffect, useState } from "react";
import type { Task } from "../types";

const STORAGE_KEY = "browser-todo-tasks";

function getLocalDate(): string {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const initialTasks: Task[] = [
  {
    id: 1,
    title: "Work on Browser Todo",
    completed: true,
    totalTimeSpentMs: 0,
    startedAt: null,
    isRunning: false,
    repeatDaily: false,
    createdDate: getLocalDate(),
  },
  {
    id: 2,
    title: "Complete daily assignments",
    completed: false,
    totalTimeSpentMs: 0,
    startedAt: null,
    isRunning: false,
    repeatDaily: false,
    createdDate: getLocalDate(),
  },
  {
    id: 3,
    title: "Review project progress",
    completed: false,
    totalTimeSpentMs: 0,
    startedAt: null,
    isRunning: false,
    repeatDaily: false,
    createdDate: getLocalDate(),
  },
  {
    id: 4,
    title: "Push changes to GitHub",
    completed: false,
    totalTimeSpentMs: 0,
    startedAt: null,
    isRunning: false,
    repeatDaily: false,
    createdDate: getLocalDate(),
  },
];



// Apply daily cleanup and reset recurring tasks.
function normalizeTasksForToday(tasks: Task[]): Task[] {
  const today = getLocalDate();

  return tasks.reduce<Task[]>((updatedTasks, task) => {
    // Normal tasks from previous days expire.
    if (!task.repeatDaily && task.createdDate < today) {
      return updatedTasks;
    }

    // Recurring tasks reset once per new calendar day.
    if (task.repeatDaily && task.createdDate < today) {
      updatedTasks.push({
        ...task,
        completed: false,
        isRunning: false,
        startedAt: null,
        createdDate: today,
      });

      return updatedTasks;
    }

    updatedTasks.push(task);
    return updatedTasks;
  }, []);
}

// Load and migrate tasks saved by older versions of the app.
function loadTasks(): Task[] {
  try {
    const savedTasks = localStorage.getItem(STORAGE_KEY);

    if (savedTasks === null) return initialTasks;

    const parsed: unknown = JSON.parse(savedTasks);

    if (!Array.isArray(parsed)) return initialTasks;

    const today = getLocalDate();

    const migratedTasks = parsed.filter(
      (task): task is Record<string, unknown> =>
        typeof task === "object" &&
        task !== null &&
        typeof task.id === "number" &&
        typeof task.title === "string" &&
        typeof task.completed === "boolean" &&
        typeof task.totalTimeSpentMs === "number" &&
        Number.isFinite(task.totalTimeSpentMs) &&
        task.totalTimeSpentMs >= 0 &&
        (task.startedAt === null ||
          (typeof task.startedAt === "number" &&
            Number.isFinite(task.startedAt))) &&
        typeof task.isRunning === "boolean"
    );

    const tasks: Task[] = migratedTasks.map((task) => ({
      id: task.id as number,
      title: task.title as string,
      completed: task.completed as boolean,
      spaceId:
        typeof task.spaceId === "number" || task.spaceId === null
          ? task.spaceId
          : null,
      totalTimeSpentMs: task.totalTimeSpentMs as number,
      startedAt: task.startedAt as number | null,
      isRunning: task.isRunning as boolean,

      // Existing tasks are retained until the next midnight.
      repeatDaily:
        typeof task.repeatDaily === "boolean"
          ? task.repeatDaily
          : false,

      createdDate:
        typeof task.createdDate === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(task.createdDate)
          ? task.createdDate
          : today,
    }));

    return normalizeTasksForToday(tasks);
  } catch (error) {
    console.error("Unable to load tasks:", error);
    return initialTasks;
  }
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks);

  // Persist task changes.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error("Unable to save tasks:", error);
    }
  }, [tasks]);

  // Run cleanup at midnight and when returning to the app.
  useEffect(() => {
    let midnightTimer: number;

    const runDailyCleanup = () => {
      setTasks((current) => normalizeTasksForToday(current));
    };

    const scheduleNextMidnight = () => {
      const now = new Date();

      const nextMidnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1,
        0,
        0,
        0,
        0
      );

      const delay = Math.max(0, nextMidnight.getTime() - Date.now());

      midnightTimer = window.setTimeout(() => {
        runDailyCleanup();
        scheduleNextMidnight();
      }, delay);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        runDailyCleanup();
      }
    };

    // Also catches a missed midnight after the app was suspended.
    runDailyCleanup();
    scheduleNextMidnight();

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    window.addEventListener("focus", runDailyCleanup);

    return () => {
      window.clearTimeout(midnightTimer);

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );

      window.removeEventListener("focus", runDailyCleanup);
    };
  }, []);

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

  const createTask = (
    title: string,
    spaceId: number | null,
    repeatDaily: boolean
  ): boolean => {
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
        repeatDaily,
        createdDate: getLocalDate(),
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
        if (
          task.id !== id ||
          !task.isRunning ||
          task.startedAt === null
        ) {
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

  const deleteTask = (id: number) => {
    setTasks((current) => current.filter((task) => task.id !== id));
  };

  const handleSpaceTasks = (
    spaceId: number,
    action: "delete" | "keep"
  ) => {
    setTasks((current) => {
      if (action === "delete") {
        return current.filter((task) => task.spaceId !== spaceId);
      }

      return current.map((task) =>
        task.spaceId === spaceId
          ? { ...task, spaceId: null }
          : task
      );
    });
  };

  return {
    tasks,
    toggleTask,
    createTask,
    startTask,
    pauseTask,
    completeTask,
    deleteTask,
    handleSpaceTasks,
  };
}
