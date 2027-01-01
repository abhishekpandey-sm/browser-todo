
export type Stage = "greeting" | "quote" | "dashboard";

export type Task = {
  id: number;
  title: string;
  completed: boolean;
  spaceId?: number | null;

  repeatDaily: boolean;
  createdDate: string;

  // Task timer
  timerDurationMs: number;
  timerElapsedMs: number;

  // Focus tracking
  totalTimeSpentMs: number;
  startedAt: number | null;
  isRunning: boolean;
};

export type Space = {
  id: number;
  name: string;
  icon: string;
  color: string;
};

export type CountdownData = {
  text: string;
  color: string;
};

export type Goal = {
  type: "WEEKLY" | "MONTHLY";
  title: string;
  detail: string;
  progress: number;
  total: number;
  color: "weekly" | "monthly";
};
