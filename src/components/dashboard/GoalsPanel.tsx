import type { Goal } from "../../types";

const goals: Goal[] = [
  {
    type: "WEEKLY",
    title: "Build consistently",
    detail: "Complete 5 productive days",
    progress: 3,
    total: 5,
    color: "weekly",
  },
  {
    type: "MONTHLY",
    title: "Master the fundamentals",
    detail: "Finish 12 learning milestones",
    progress: 8,
    total: 12,
    color: "monthly",
  },
  {
    type: "WEEKLY",
    title: "Stay on track",
    detail: "Finish 15 weekly tasks",
    progress: 11,
    total: 15,
    color: "weekly",
  },
  {
    type: "MONTHLY",
    title: "Ship the project",
    detail: "Complete 4 major milestones",
    progress: 2,
    total: 4,
    color: "monthly",
  },
];

export default function GoalsPanel() {
  return (
    <div className="goals-panel">
      <div className="section-heading">
        <div>
          <span className="eyebrow">THINK BIGGER</span>
          <h3>Your goals</h3>
        </div>
      </div>

      <div className="goal-window">
        <div className="goal-track">
          {[...goals, ...goals].map((goal, index) => (
            <article
              className={`goal-card ${goal.color}`}
              key={`${goal.title}-${index}`}
            >
              <span className="goal-type">
                {goal.type} GOAL
              </span>

              <h4>{goal.title}</h4>
              <p>{goal.detail}</p>

              <div className="goal-progress-label">
                <strong>
                  {goal.progress}/{goal.total}
                </strong>

                <span>
                  {Math.round(
                    (goal.progress / goal.total) * 100
                  )}%
                </span>
              </div>

              <div className="goal-progress">
                <div
                  style={{
                    width: `${
                      (goal.progress / goal.total) * 100
                    }%`,
                  }}
                />
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
