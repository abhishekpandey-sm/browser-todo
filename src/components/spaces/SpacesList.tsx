
import { useState } from "react";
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
  onDelete
}: SpacesListProps) {
  const [expandedSpaces, setExpandedSpaces] = useState<Set<number>>(
    new Set()
  );

  const toggleExpanded = (id: number) => {
    setExpandedSpaces((current) => {
      const updated = new Set(current);

      if (updated.has(id)) {
        updated.delete(id);
      } else {
        updated.add(id);
      }

      return updated;
    });
  };

  if (spaces.length === 0) return null;

  return (
    <div className="spaces-section">
      <div className="spaces-heading">
        <span className="eyebrow">YOUR SPACES</span>
        <span className="spaces-count">{spaces.length}</span>
      </div>

      <div className="spaces-grid">
        {spaces.map((space) => {
          const stats = getSpaceFocusStats(tasks, space.id, now);
          const isExpanded = expandedSpaces.has(space.id);

          return (
            <div className="space-wrapper" key={space.id}>
              <SpaceCard
                space={space}
                isExpanded={isExpanded}
                onClick={() => onSelect(space.id)}
                onToggleStats={() => toggleExpanded(space.id)}
                onDelete={() => onDelete(space.id)}
              />

              {isExpanded && (
                <div
                  className="space-stats"
                  style={{
                    borderColor: `${space.color}45`,
                    background: `${space.color}0D`,
                  }}
                >
                  <div className="space-stats-heading">
                    <span>COMPLETION</span>
                    <strong>{stats.completionPercentage}%</strong>
                  </div>

                  <div className="space-stats-track">
                    <div
                      className="space-stats-fill"
                      style={{
                        width: `${stats.completionPercentage}%`,
                        backgroundColor: space.color,
                      }}
                    />
                  </div>

                  <div className="space-stats-bottom">
                    <div className="space-stat">
                      <span className="space-stat-label">Tasks completed</span>
                      <strong>
                        {stats.completedTasks}
                        <span> / {stats.totalTasks}</span>
                      </strong>
                    </div>

                    <div className="space-stat">
                      <span className="space-stat-label">Focus time</span>
                      <strong>
                        {formatFocusTime(stats.totalTimeSpentMs)}
                      </strong>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
