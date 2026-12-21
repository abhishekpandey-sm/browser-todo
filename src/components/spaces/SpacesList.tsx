import type { Space, Task } from "../../types";
import SpaceCard from "./SpaceCard";

type SpacesListProps = {
  spaces: Space[];
  tasks: Task[];
  onSelect: (id: number) => void;
};

export default function SpacesList({
  spaces,
  tasks,
  onSelect,
}: SpacesListProps) {
  if (spaces.length === 0) return null;

  return (
    <div className="spaces-section">
      <div className="spaces-heading">
        <span className="eyebrow">YOUR SPACES</span>
        <span className="spaces-count">{spaces.length}</span>
      </div>

      <div className="spaces-grid">
        {spaces.map((space) => (
          <SpaceCard
            key={space.id}
            space={space}
            taskCount={
              tasks.filter(
                (task) => task.spaceId === space.id
              ).length
            }
            onClick={() => onSelect(space.id)}
          />
        ))}
      </div>
    </div>
  );
}
