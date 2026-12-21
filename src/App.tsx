
import { useEffect, useRef, useState } from "react";
import { Settings, UserRound, Plus, Check } from "lucide-react";
import "./App.css";

type Stage = "greeting" | "quote" | "dashboard";

type Task = {
  id: number;
  title: string;
  completed: boolean;
};

const displayName = "Abhishek";
const GREETING_DURATION = 2600;
const QUOTE_DURATION = 4000;
const LONG_PRESS_DURATION = 1000;

const initialTasks: Task[] = [
  { id: 1, title: "Work on Browser Todo", completed: true },
  { id: 2, title: "Complete daily assignments", completed: false },
  { id: 3, title: "Review project progress", completed: false },
  { id: 4, title: "Push changes to GitHub", completed: false },
];

const goals = [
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

function getGreeting() {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) return "Good morning.";
  if (hour >= 12 && hour < 17) return "Good afternoon.";
  return "Good evening.";
}


function getCountdownData() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);

  const remaining = midnight.getTime() - now.getTime();
  const totalDay = 24 * 60 * 60 * 1000;

  const hours = Math.floor(remaining / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);

  const hue = Math.round((remaining / totalDay) * 120);

  return {
    text: [hours, minutes, seconds]
      .map((value) => String(value).padStart(2, "0"))
      .join(":"),
    color: `hsl(${hue}, 75%, 58%)`,
  };
}


function App() {
  const [stage, setStage] = useState<Stage>("greeting");
  const [tasks, setTasks] = useState(initialTasks);
  const [countdown, setCountdown] = useState(getCountdownData);
  const pressTimer = useRef<number | null>(null);

  const completed = tasks.filter((task) => task.completed).length;
  const percentage =
    tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setStage("quote"),
      GREETING_DURATION
    );

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (stage !== "quote") return;

    const timer = window.setTimeout(
      () => setStage("dashboard"),
      QUOTE_DURATION
    );

    return () => window.clearTimeout(timer);
  }, [stage]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCountdown(getCountdownData());
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    return () => {
      if (pressTimer.current !== null) {
        window.clearTimeout(pressTimer.current);
      }
    };
  }, []);

  const handlePointerDown = () => {
    if (stage !== "quote") return;

    pressTimer.current = window.setTimeout(() => {
      setStage("dashboard");
    }, LONG_PRESS_DURATION);
  };

  const handlePointerUp = () => {
    if (pressTimer.current !== null) {
      window.clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
  };

  const toggleTask = (id: number) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  };

  const addTask = () => {
    const title = window.prompt("What do you need to do?");
    if (!title?.trim()) return;

    setTasks((current) => [
      ...current,
      {
        id: Date.now(),
        title: title.trim(),
        completed: false,
      },
    ]);
  };

  const today = new Date();

  const dateLabel = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <main
      className={`app`}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onContextMenu={(event) => event.preventDefault()}
    >
      {stage !== "dashboard" ? (
        <section className="welcome-content" key={stage}>
          {stage === "greeting" ? (
            <>
              <h1>{getGreeting()}</h1>
              <p>{displayName}</p>
            </>
          ) : (
            <>
              <h1 className="quote">Veni, Vidi, Vici.</h1>
              <p>I came. I saw. I conquered.</p>
            </>
          )}
        </section>
      ) : (
        <div className="dashboard">
          <header className="topbar">
            <div className="brand">browser-todo</div>

            <div className="topbar-actions">
              <button className="icon-button" aria-label="Settings">
                <Settings size={19} />
              </button>
              <button className="profile-button" aria-label="Profile">
                <UserRound size={19} />
              </button>
            </div>
          </header>

          <section className="date-row">
            <div className="date-info">
              <span className="eyebrow">YOUR DAY</span>
              <h2>{dateLabel}</h2>
            </div>

            <div className="countdown">
              <span className="eyebrow">NEXT DAY IN</span>
              <strong style={{ color: countdown.color }}>
                {countdown.text}
              </strong>
              <span className="countdown-caption">HOURS : MINUTES : SECONDS</span>
            </div>
          </section>

          <section className="progress-section">
            <span className="eyebrow">TODAY'S PROGRESS</span>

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
                <small>{completed} of {tasks.length} tasks</small>               
              </div> 
            </div>            

            <p className="progress-message">
              {percentage === 100
                ? "Everything accomplished. Well done."
                : "Every small step counts."}
            </p>
          </section>

          <section className="workspace">
            <div className="tasks-panel">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">STAY FOCUSED</span>
                  <h3>Today's tasks</h3>
                </div>

                <button className="add-button" onClick={addTask}>
                  <Plus size={16} />
                  Add task
                </button>
              </div>

              <div className="task-list">
                {tasks.map((task) => (
                  <button
                    className={`task-item ${task.completed ? "completed" : ""}`}
                    key={task.id}
                    onClick={() => toggleTask(task.id)}
                  >
                    <span className="task-check">
                      {task.completed && <Check size={14} />}
                    </span>
                    <span className="task-title">{task.title}</span>
                  </button>
                ))}

                {tasks.length === 0 && (
                  <p className="empty-tasks">Nothing here yet. Add a task.</p>
                )}
              </div>
            </div>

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
                      <span className="goal-type">{goal.type} GOAL</span>
                      <h4>{goal.title}</h4>
                      <p>{goal.detail}</p>

                      <div className="goal-progress-label">
                        <strong>{goal.progress}/{goal.total}</strong>
                        <span>
                          {Math.round((goal.progress / goal.total) * 100)}%
                        </span>
                      </div>

                      <div className="goal-progress">
                        <div
                          style={{
                            width: `${(goal.progress / goal.total) * 100}%`,
                          }}
                        />
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

export default App;
