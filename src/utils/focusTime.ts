
import type { Task } from "../types";

export function getTaskFocusTimeMs(
  task: Task,
  now: number = Date.now()
): number {
  const currentSession =
    task.isRunning && task.startedAt !== null
      ? Math.max(0, now - task.startedAt)
      : 0;

  return task.totalTimeSpentMs + currentSession;
}

export function formatFocusTime(
  milliseconds: number,
  showSeconds = false
): string {
  const safeTime = Math.max(0, milliseconds);

  const totalSeconds = Math.floor(safeTime / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (showSeconds) {
    return `${hours}h ${minutes}m ${seconds}s`;
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  return `${minutes}m`;
}

export function getSpaceFocusStats(
  tasks: Task[],
  spaceId: number,
  now: number = Date.now()
) {
  const spaceTasks = tasks.filter(
    (task) => task.spaceId === spaceId
  );

  const totalTasks = spaceTasks.length;

  const completedTasks = spaceTasks.filter(
    (task) => task.completed
  ).length;

  const completionPercentage =
    totalTasks === 0
      ? 0
      : Math.round((completedTasks / totalTasks) * 100);

  const totalTimeSpentMs = spaceTasks.reduce(
    (total, task) => total + getTaskFocusTimeMs(task, now),
    0
  );

  return {
    totalTasks,
    completedTasks,
    completionPercentage,
    totalTimeSpentMs,
  };
}

export function getStandaloneFocusTimeMs(
  task: Task,
  now: number = Date.now()
): number {
  return getTaskFocusTimeMs(task, now);
}

export function getOverallFocusTimeMs(
  tasks: Task[],
  now: number = Date.now()
): number {
  return tasks.reduce(
    (total, task) => total + getTaskFocusTimeMs(task, now),
    0
  );
}


export function getDailyFocusStats(
  tasks: Task[],
  now: number = Date.now()
) {
  const today = new Date(now);
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const todaysTasks = tasks.filter(
    (task) => task.createdDate === todayString
  );

  const expectedFocusMs = todaysTasks.reduce(
    (total, task) => total + task.timerDurationMs,
    0
  );

  const actualFocusMs = todaysTasks.reduce(
    (total, task) => total + getTaskFocusTimeMs(task, now),
    0
  );

  const remainingFocusMs = Math.max(
    0,
    expectedFocusMs - actualFocusMs
  );

  const extraFocusMs = Math.max(
    0,
    actualFocusMs - expectedFocusMs
  );

  const progressPercentage =
    expectedFocusMs > 0
      ? (actualFocusMs / expectedFocusMs) * 100
      : 0;

  return {
    totalTasks: todaysTasks.length,
    expectedFocusMs,
    actualFocusMs,
    remainingFocusMs,
    extraFocusMs,
    progressPercentage,
  };
}