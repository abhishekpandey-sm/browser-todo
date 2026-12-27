
import { useEffect, useState } from "react";
import type { Space } from "../types";

const STORAGE_KEY = "browser-todo-spaces";

function loadSpaces(): Space[] {
  try {
    const savedSpaces = localStorage.getItem(STORAGE_KEY);

    if (savedSpaces === null) return [];

    const parsed: unknown = JSON.parse(savedSpaces);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (space): space is Space =>
        typeof space === "object" &&
        space !== null &&
        typeof space.id === "number" &&
        typeof space.name === "string" &&
        typeof space.icon === "string" &&
        typeof space.color === "string"
    );
  } catch {
    return [];
  }
}

export function useSpaces() {
  const [spaces, setSpaces] = useState<Space[]>(loadSpaces);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(spaces));
    } catch (error) {
      console.error("Unable to save spaces:", error);
    }
  }, [spaces]);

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

  const deleteSpace = (id: number) => {
    setSpaces((current) => current.filter((space) => space.id !== id));
  };
  
  return {
    spaces,
    createSpace,
    deleteSpace
  };
}
