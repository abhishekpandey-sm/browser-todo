
type ProgressRingProps = {
  completed: number;
  total: number;
  percentage: number;
  title: string;
};

export default function ProgressRing({
  completed,
  total,
  percentage,
  title,
}: ProgressRingProps) {
  return (
    <section className="progress-section">
      <span className="eyebrow">{title}</span>

      <div className="progress-ring">
        <svg viewBox="0 0 180 180" className="progress-svg">
          <circle
            className="progress-track"
            cx="90"
            cy="90"
            r="78"
          />

          <circle
            className="progress-value"
            cx="90"
            cy="90"
            r="78"
            style={{
              strokeDashoffset:
                2 * Math.PI * 78 * (1 - percentage / 100),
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

      <p className="progress-message">
        {percentage === 100
          ? "Everything accomplished. Well done."
          : "Every small step counts."}
      </p>
    </section>
  );
}
