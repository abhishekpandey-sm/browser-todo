
import { useState } from "react";
import type { Space } from "../types";

export function useSpaces() {
  const [spaces, setSpaces] = useState<Space[]>([]);

  const createSpace = (name: string, icon: string, color: string) => {
    const trimmedName = name.trim().replace(/\s+/g, " ");

    if (!trimmedName) return false;

    const isDuplicate = spaces.some(
      (space) =>
        space.name.trim().replace(/\s+/g, " ").toLowerCase() ===
        trimmedName.toLowerCase()
    );

    if (isDuplicate) return false;

    setSpaces((current) => [
      ...current,
      {
        id: Date.now(),
        name: trimmedName,
        icon,
        color,
      },
    ]);

    return true;
  };

  return {
    spaces,
    createSpace,
  };
}
