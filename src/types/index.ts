
export type Stage = "greeting" | "quote" | "dashboard";

export type Task = {
  id: number;
  title: string;
  completed: boolean;
  spaceId?: number | null;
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
