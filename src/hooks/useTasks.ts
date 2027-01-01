
import { useEffect, useState, useRef } from "react";
import type { Task } from "../types";

const STORAGE_KEY = "browser-todo-tasks";
const DEFAULT_TIMER_DURATION_MS = 30 * 60 * 1000;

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
    timerDurationMs: DEFAULT_TIMER_DURATION_MS,
    timerElapsedMs: 0,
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
    timerDurationMs: DEFAULT_TIMER_DURATION_MS,
    timerElapsedMs: 0,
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
    timerDurationMs: DEFAULT_TIMER_DURATION_MS,
    timerElapsedMs: 0,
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
    timerDurationMs: DEFAULT_TIMER_DURATION_MS,
    timerElapsedMs: 0,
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
        totalTimeSpentMs: 0,
        timerElapsedMs: 0,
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
      timerDurationMs:
        typeof task.timerDurationMs === "number" &&
        Number.isFinite(task.timerDurationMs) &&
        task.timerDurationMs > 0
            ? task.timerDurationMs
            : DEFAULT_TIMER_DURATION_MS,

      timerElapsedMs:
        typeof task.timerElapsedMs === "number" &&
        Number.isFinite(task.timerElapsedMs) &&
        task.timerElapsedMs >= 0
            ? task.timerElapsedMs
            : 0,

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
  const notifiedTaskIds = useRef<Set<number>>(new Set());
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

  // Automatically stop tasks when their countdown expires.
  useEffect(() => {
    const checkTimerExpiry = () => {
        const now = Date.now();

        const expiredTasks = tasks.filter((task) => {
        if (!task.isRunning || task.startedAt === null) {
            return false;
        }

        const elapsed = Math.max(0, now - task.startedAt);
        const remaining =
            task.timerDurationMs - task.timerElapsedMs;

        return elapsed >= remaining;
        });

        if (expiredTasks.length === 0) return;

        const newExpiredTasks = expiredTasks.filter(
        (task) => !notifiedTaskIds.current.has(task.id)
        );

        expiredTasks.forEach((task) => {
        notifiedTaskIds.current.add(task.id);
        });

        setTasks((current) =>
        current.map((task) => {
            const expired = expiredTasks.find(
            (item) => item.id === task.id
            );

            if (
            !expired ||
            !task.isRunning ||
            task.startedAt === null
            ) {
            return task;
            }

            const elapsed = Math.max(0, now - task.startedAt);
            const remaining = Math.max(
            0,
            task.timerDurationMs - task.timerElapsedMs
            );

            const recordedTime = Math.min(elapsed, remaining);

            return {
            ...task,
            totalTimeSpentMs:
                task.totalTimeSpentMs + recordedTime,
            timerElapsedMs: task.timerDurationMs,
            startedAt: null,
            isRunning: false,
            };
        })
        );

        if (newExpiredTasks.length > 0) {
        const names = newExpiredTasks
            .map((task) => task.title)
            .join(", ");

        // In-app/browser alert.
        window.alert(`Time's up!\n\n${names}`);

        // Desktop notification, if permission is granted.
        if (
            "Notification" in window &&
            Notification.permission === "granted"
        ) {
            newExpiredTasks.forEach((task) => {
            new Notification("Task timer finished!", {
                body: `Time is up for "${task.title}".`,
            });
            });
        }
        }
    };

    const interval = window.setInterval(checkTimerExpiry, 500);

    checkTimerExpiry();

    return () => window.clearInterval(interval);
  }, [tasks]);

  const toggleTask = (id: number) => {
    const now = Date.now();

    setTasks((current) =>
        current.map((task) => {
        if (task.id !== id) return task;

        const completed = !task.completed;
        const elapsed =
            task.isRunning && task.startedAt !== null
            ? Math.max(0, now - task.startedAt)
            : 0;

        return {
            ...task,
            completed,
            totalTimeSpentMs: task.totalTimeSpentMs + elapsed,
            timerElapsedMs: Math.min(
            task.timerDurationMs,
            task.timerElapsedMs + elapsed
            ),
            startedAt: null,
            isRunning: false,
        };
        })
    );
  };

  const createTask = (
    title: string,
    spaceId: number | null,
    repeatDaily: boolean,
    timerDurationMs: number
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
        timerDurationMs,
        timerElapsedMs: 0,
        totalTimeSpentMs: 0,
        startedAt: null,
        isRunning: false,
        repeatDaily,
        createdDate: getLocalDate(),
      }
    ]);

    return true;
  };

  const startTask = (id: number) => {
    const now = Date.now();

    notifiedTaskIds.current.delete(id);

    setTasks((current) =>
        current.map((task) => {
        if (task.id === id) {
            if (task.completed || task.isRunning) return task;

            // An expired task can be restarted with a fresh timer.
            const isExpired =
            task.timerElapsedMs >= task.timerDurationMs;

            return {
            ...task,
            timerElapsedMs: isExpired ? 0 : task.timerElapsedMs,
            isRunning: true,
            startedAt: now,
            };
        }

        // Pause any previously running task.
        if (task.isRunning && task.startedAt !== null) {
            const elapsed = Math.max(0, now - task.startedAt);
            const remaining = Math.max(
            0,
            task.timerDurationMs - task.timerElapsedMs
            );

            const recordedTime = Math.min(elapsed, remaining);

            return {
            ...task,
            totalTimeSpentMs:
                task.totalTimeSpentMs + recordedTime,
            timerElapsedMs:
                task.timerElapsedMs + recordedTime,
            startedAt: null,
            isRunning: false,
            };
        }

        return task;
        })
    );

    if (
        "Notification" in window &&
        Notification.permission === "default"
    ) {
        void Notification.requestPermission();
    }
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

        const elapsed = Math.max(0, now - task.startedAt);

        return {
            ...task,
            totalTimeSpentMs: task.totalTimeSpentMs + elapsed,
            timerElapsedMs: Math.min(
            task.timerDurationMs,
            task.timerElapsedMs + elapsed
            ),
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

        const elapsed =
            task.isRunning && task.startedAt !== null
            ? Math.max(0, now - task.startedAt)
            : 0;

        return {
            ...task,
            completed: true,
            totalTimeSpentMs: task.totalTimeSpentMs + elapsed,
            timerElapsedMs: Math.min(
            task.timerDurationMs,
            task.timerElapsedMs + elapsed
            ),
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
