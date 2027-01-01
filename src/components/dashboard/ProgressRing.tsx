
import type { Task } from "../../types";
import {
  formatFocusTime,
  getDailyFocusStats,
} from "../../utils/focusTime";

type ProgressRingProps = {
  completed: number;
  total: number;
  percentage: number;
  title: string;
  tasks: Task[];
  now: number;
};

export default function ProgressRing({
  completed,
  total,
  percentage,
  title,
  tasks,
  now,
}: ProgressRingProps) {
  const {
    extraFocusMs,
    progressPercentage,
  } = getDailyFocusStats(tasks, now);

  const outerRadius = 78;
  const innerRadius = 60;

  const outerCircumference = 2 * Math.PI * outerRadius;
  const innerCircumference = 2 * Math.PI * innerRadius;

  const outerOffset =
    outerCircumference * (1 - percentage / 100);

  const innerProgress = Math.min(100, progressPercentage);

  const innerOffset =
    innerCircumference * (1 - innerProgress / 100);

  return (
    <section className="progress-section">
      <span className="eyebrow">{title}</span>

      <div className="progress-ring">
        <svg viewBox="0 0 180 180" className="progress-svg">
          {/* Outer ring: task completion */}
          <circle
            className="progress-track"
            cx="90"
            cy="90"
            r={outerRadius}
          />

          <circle
            className="progress-value"
            cx="90"
            cy="90"
            r={outerRadius}
            style={{
              strokeDasharray: outerCircumference,
              strokeDashoffset: outerOffset,
            }}
          />

          {/* Inner ring: daily focus */}
          <circle
            className="focus-track"
            cx="90"
            cy="90"
            r={innerRadius}
          />

          <circle
            className="focus-value"
            cx="90"
            cy="90"
            r={innerRadius}
            style={{
              strokeDasharray: innerCircumference,
              strokeDashoffset: innerOffset,
            }}
          />
        </svg>

        <div className="progress-ring-inner">
          <strong>{percentage}%</strong>
          <span>completed</span>
          <small>
            {completed} of {total} tasks
          </small>
        </div>
      </div>

      <div className="focus-ring-details">

        {extraFocusMs > 0 && (
          <strong>
            +{formatFocusTime(extraFocusMs)} extra focus
          </strong>
        )}
      </div>

      <p className="progress-message">
        {percentage === 100
          ? "Everything accomplished. Well done."
          : "Every small step counts."}
      </p>
    </section>
  );
}
