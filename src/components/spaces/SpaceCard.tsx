import type { CSSProperties } from "react";
import { Trash2, ChartNoAxesCombined } from "lucide-react";
import type { Space } from "../../types";

type SpaceCardProps = {
  space: Space;
  isExpanded: boolean;
  onClick: () => void;
  onToggleStats: () => void;
  onDelete: () => void;
};

export default function SpaceCard({
  space,
  isExpanded,
  onClick,
  onToggleStats,
  onDelete,
}: SpaceCardProps) {
  return (
    <div
      className={`space-card-group ${isExpanded ? "expanded" : ""}`}
      style={{
        borderColor: `${space.color}75`,
        background: `${space.color}18`,
        "--space-color": space.color,
      } as CSSProperties}
    >
      <div className="space-card">
        <button
          type="button"
          className="space-card-main"
          onClick={onClick}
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
        </button>

        <button
          type="button"
          className={`space-card-toggle ${isExpanded ? "expanded" : ""}`}
          onClick={onToggleStats}
          aria-label={isExpanded ? "Close statistics" : "View statistics"}
          aria-expanded={isExpanded}
        >
          <ChartNoAxesCombined size={16} strokeWidth={1.8} />
        </button>

        <button
          type="button"
          className="space-card-delete"
          onClick={(event) => {
            event.stopPropagation();
            onDelete();
          }}
          aria-label={`Delete ${space.name} space`}
          title="Delete space"
        >
          <Trash2 size={13} strokeWidth={1.8} />
        </button>
      </div>
    </div>
  );
}
