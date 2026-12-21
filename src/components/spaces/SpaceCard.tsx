import type { Space } from "../../types";

type SpaceCardProps = {
  space: Space;
  taskCount: number;
  onClick: () => void;
};

export default function SpaceCard({
  space,
  taskCount,
  onClick,
}: SpaceCardProps) {
  return (
    <button
      className="space-card"
      onClick={onClick}
      style={{
        borderColor: `${space.color}45`,
        background: `${space.color}0D`,
      }}
    >
      <span
        className="space-card-icon"
        style={{ color: space.color }}
      >
        {space.icon}
      </span>

      <span className="space-card-name">
        {space.name}
      </span>

      <span className="space-task-count">
        {taskCount}
      </span>
    </button>
  );
}
