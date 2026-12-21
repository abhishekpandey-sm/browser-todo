
import { useState } from "react";
import type { Space } from "../types";

export function useSpaces() {
  const [spaces, setSpaces] = useState<Space[]>([]);

  const createSpace = (
    name: string,
    icon: string,
    color: string
  ) => {
    if (!name.trim()) return;

    setSpaces((current) => [
      ...current,
      {
        id: Date.now(),
        name: name.trim(),
        icon,
        color,
      },
    ]);
  };

  return {
    spaces,
    createSpace,
  };
}
