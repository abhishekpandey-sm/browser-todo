import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { X, Sparkles } from "lucide-react";
import { createPortal } from "react-dom";

import type { Space, Task } from "../../types";
import SpaceCard from "./SpaceCard";

import {
  formatFocusTime,
  getSpaceFocusStats,
} from "../../utils/focusTime";

type SpacesListProps = {
  spaces: Space[];
  tasks: Task[];
  now: number;
  onDelete: (id: number) => void;
  onSelect: (id: number) => void;
};

export default function SpacesList({
  spaces,
  tasks,
  now,
  onSelect,
  onDelete,
}: SpacesListProps) {
  const [activeSpaceId, setActiveSpaceId] = useState<number | null>(null);

  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearHoverTimer = () => {
    if (hoverTimer.current !== null) {
      clearTimeout(hoverTimer.current);
      hoverTimer.current = null;
    }
  };

  const handleMouseEnter = (id: number) => {
    clearHoverTimer();

    if (activeSpaceId === id) return;

    hoverTimer.current = setTimeout(() => {
      setActiveSpaceId(id);
      hoverTimer.current = null;
    }, 3000);
  };

  const handleMouseLeave = () => {
    clearHoverTimer();
  };

  const toggleStats = (id: number) => {
    clearHoverTimer();

    setActiveSpaceId((current) => current === id ? null : id);
  };

  const closeStats = () => {
    clearHoverTimer();
    setActiveSpaceId(null);
  };

  const activeSpace = spaces.find(
    (space) => space.id === activeSpaceId
  );

  useEffect(() => {
    if (!activeSpace) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeStats();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeSpace]);

  useEffect(() => {
    return () => {
      clearHoverTimer();
    };
  }, []);

  if (spaces.length === 0) return null;

  const activeStats = activeSpace
    ? getSpaceFocusStats(tasks, activeSpace.id, now)
    : null;

  return (
    <div className="spaces-section">
      <div className="spaces-heading">
        <span className="eyebrow">YOUR SPACES</span>
        <span className="spaces-count">{spaces.length}</span>
      </div>

      <div className="spaces-grid">
        {spaces.map((space) => {
          const isExpanded = activeSpaceId === space.id;

          return (
            <div
              className="space-wrapper"
              key={space.id}
              onMouseEnter={() => handleMouseEnter(space.id)}
              onMouseLeave={handleMouseLeave}
            >
              <SpaceCard
                space={space}
                isExpanded={isExpanded}
                onClick={() => onSelect(space.id)}
                onToggleStats={() => toggleStats(space.id)}
                onDelete={() => onDelete(space.id)}
              />
            </div>
          );
        })}
      </div>

      {activeSpace &&
        activeStats &&
        createPortal(
            <div
            className="space-stats-backdrop"
            onClick={closeStats}
            >
          <div
            className="space-stats"
            role="dialog"
            aria-modal="true"
            aria-label={`${activeSpace.name} statistics`}
            onClick={(event) => event.stopPropagation()}
            style={{
                borderColor: `${activeSpace.color}80`,
                background: `
                    radial-gradient(
                    circle at 15% 0%,
                    ${activeSpace.color}30,
                    transparent 55%
                    ),
                    linear-gradient(
                    145deg,
                    color-mix(in srgb, ${activeSpace.color} 20%, #202530),
                    #0c0f17
                    )
                `,
                } as CSSProperties}
          >
            <div className="space-stats-topline">
              <div className="space-stats-identity">
                <span
                  className="space-stats-icon"
                  style={{ color: activeSpace.color }}
                >
                  {activeSpace.icon}
                </span>

                <div>
                  <h3>{activeSpace.name}</h3>
                </div>
              </div>

              <button
                type="button"
                className="space-stats-close"
                onClick={closeStats}
                aria-label="Close statistics"
              >
                <X size={17} />
              </button>
            </div>

            <div className="space-stats-divider" />

            <div className="space-stats-heading">
              <span>COMPLETION</span>
              <strong>{activeStats.completionPercentage}%</strong>
            </div>

            <div className="space-stats-track">
              <div
                className="space-stats-fill"
                style={{
                  width: `${activeStats.completionPercentage}%`,
                  backgroundColor: activeSpace.color,
                }}
              />
            </div>

            <div className="space-stats-bottom">
              <div className="space-stat">
                <span className="space-stat-label">
                  Tasks completed
                </span>
                <strong>
                  {activeStats.completedTasks}
                  <span> / {activeStats.totalTasks}</span>
                </strong>
              </div>

              <div className="space-stat">
                <span className="space-stat-label">
                  Focus time
                </span>
                <strong>
                  {formatFocusTime(activeStats.totalTimeSpentMs)}
                </strong>
              </div>
            </div>

            <div className="space-stats-footer">
              <Sparkles size={13} />
              <span>Your focus, in one place</span>
            </div>
          </div>
         </div>,
        document.body
      )}
    </div>
  );
}
