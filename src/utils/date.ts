
export function getGreeting(): string {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) return "Good morning.";
  if (hour >= 12 && hour < 17) return "Good afternoon.";

  return "Good evening.";
}

export function getCountdownData() {
  const now = new Date();
  const midnight = new Date(now);

  midnight.setHours(24, 0, 0, 0);

  const remaining = midnight.getTime() - now.getTime();
  const totalDay = 24 * 60 * 60 * 1000;

  const hours = Math.floor(remaining / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);

  const hue = Math.round((remaining / totalDay) * 120);

  return {
    text: [hours, minutes, seconds]
      .map((value) => String(value).padStart(2, "0"))
      .join(":"),
    color: `hsl(${hue}, 75%, 58%)`,
  };
}

export function getDateLabel(): string {
  return new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}