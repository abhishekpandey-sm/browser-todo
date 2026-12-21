
import { useEffect, useRef, useState } from "react";
import { Settings, UserRound, Plus, Check } from "lucide-react";
import "./App.css";

type Stage = "greeting" | "quote" | "dashboard";

type Task = {
  id: number;
  title: string;
  completed: boolean;
  spaceId?: number | null;
};

type Space = {
  id: number;
  name: string;
  icon: string;
  color: string;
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

  const [spaces, setSpaces] = useState<Space[]>([]);
  const [showSpaceModal, setShowSpaceModal] = useState(false);
  const [spaceName, setSpaceName] = useState("");
  const [spaceIcon, setSpaceIcon] = useState("📁");
  const [spaceColor, setSpaceColor] = useState("#e9b77b");
  const [selectedSpaceId, setSelectedSpaceId] = useState<number | null>(null);

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [taskName, setTaskName] = useState("");
  const [taskSpaceId, setTaskSpaceId] = useState<number | null>(null);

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

  const openTaskModal = () => {
    setTaskName("");
    setTaskSpaceId(selectedSpaceId);
    setShowTaskModal(true);
  };

  const createTask = () => {
    if (!taskName.trim()) return;

    setTasks((current) => [
      ...current,
      {
        id: Date.now(),
        title: taskName.trim(),
        completed: false,
        spaceId: taskSpaceId,
      },
    ]);

    setTaskName("");
    setShowTaskModal(false);
  };

  const createSpace = () => {
  if (!spaceName.trim()) return;

  setSpaces((current) => [
    ...current,
    {
      id: Date.now(),
      name: spaceName.trim(),
      icon: spaceIcon,
      color: spaceColor,
    },
  ]);

  setSpaceName("");
  setSpaceIcon("📁");
  setSpaceColor("#e9b77b");
  setShowSpaceModal(false);
};

const selectedSpace = spaces.find(
  (space) => space.id === selectedSpaceId
);

const visibleTasks =
  selectedSpaceId === null
    ? tasks.filter(
        (task) => task.spaceId == null
      )
    : tasks.filter(
        (task) => task.spaceId === selectedSpaceId
      );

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
                  <h3>
                    {selectedSpace ? selectedSpace.name : "Today's tasks"}
                  </h3>
                  {selectedSpace && (
                    <button
                      className="back-to-tasks"
                      onClick={() => setSelectedSpaceId(null)}
                    >
                      ← Back to all tasks
                    </button>
                  )}
                </div>

                <div className="action-buttons">
                  <button className="add-button" onClick={openTaskModal}>
                    <Plus size={16} />
                    Add task
                  </button>

                  <button 
                    className="add-button add-space-button"
                    onClick={() => setShowSpaceModal(true)} 
                  >
                    <Plus size={16} />
                    Add Space
                  </button>
                </div>
              </div>

              {selectedSpaceId === null && spaces.length > 0 && (
                <div className="spaces-section">
                  <div className="spaces-heading">
                    <span className="eyebrow">YOUR SPACES</span>
                    <span className="spaces-count">{spaces.length}</span>
                  </div>

                  <div className="spaces-grid">
                    {spaces.map((space) => (
                      <button
                        className="space-card"
                        key={space.id}
                        onClick={() => setSelectedSpaceId(space.id)}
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

                        <span className="space-card-name">{space.name}</span>
                        <span className="space-task-count">
                          {tasks.filter((task) => task.spaceId === space.id).length}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="task-list">
                {visibleTasks.map((task) => (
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

                {visibleTasks.length === 0 && (
                  <p className="empty-tasks">
                    {selectedSpace
                      ? "No tasks in this Space yet. Add your first task."
                      : "Nothing here yet. Add a task."}
                  </p>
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

          {showTaskModal && (
            <div
              className="modal-overlay"
              onClick={() => setShowTaskModal(false)}
            >
              <div
                className="space-modal"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="modal-heading">
                  <div>
                    <span className="eyebrow">GET THINGS DONE</span>
                    <h2>Create a task</h2>
                  </div>

                  <button
                    className="modal-close"
                    onClick={() => setShowTaskModal(false)}
                  >
                    ×
                  </button>
                </div>

                <label className="modal-label">TASK NAME</label>

                <input
                  className="space-input"
                  placeholder="What needs to be done?"
                  value={taskName}
                  onChange={(event) => setTaskName(event.target.value)}
                  autoFocus
                  onKeyDown={(event) => {
                    if (event.key === "Enter") createTask();
                  }}
                />

                <label className="modal-label">ADD TO SPACE</label>

                <select
                  className="space-input"
                  value={taskSpaceId ?? ""}
                  onChange={(event) =>
                    setTaskSpaceId(
                      event.target.value === ""
                        ? null
                        : Number(event.target.value)
                    )
                  }
                >
                  <option value="">No Space — Standalone task</option>

                  {spaces.map((space) => (
                    <option key={space.id} value={space.id}>
                      {space.icon} {space.name}
                    </option>
                  ))}
                </select>

                <div className="modal-actions">
                  <button
                    className="modal-cancel"
                    onClick={() => setShowTaskModal(false)}
                  >
                    Cancel
                  </button>

                  <button
                    className="modal-create"
                    onClick={createTask}
                    disabled={!taskName.trim()}
                  >
                    Create task
                  </button>
                </div>
              </div>
            </div>
          )}
          {showSpaceModal && (
            <div
              className="modal-overlay"
              onClick={() => setShowSpaceModal(false)}
            >
              <div
                className="space-modal"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="modal-heading">
                  <div>
                    <span className="eyebrow">ORGANIZE YOUR WORK</span>
                    <h2>Create a Space</h2>
                  </div>

                  <button
                    className="modal-close"
                    onClick={() => setShowSpaceModal(false)}
                  >
                    ×
                  </button>
                </div>

                <label className="modal-label">SPACE NAME</label>
                <input
                  className="space-input"
                  placeholder="e.g. Personal, Calorie Lens..."
                  value={spaceName}
                  onChange={(event) => setSpaceName(event.target.value)}
                  autoFocus
                />

                <label className="modal-label">CHOOSE ICON</label>
                <div className="space-options">
                  {["📁", "💻", "🎓", "🎯", "💡", "❤️"].map((icon) => (
                    <button
                      key={icon}
                      className={`space-option ${spaceIcon === icon ? "selected" : ""}`}
                      onClick={() => setSpaceIcon(icon)}
                    >
                      {icon}
                    </button>
                  ))}
                </div>

                <label className="modal-label">ACCENT COLOR</label>
                <div className="space-colors">
                  {["#e9b77b", "#a5b4fc", "#86cdb0", "#f28b82", "#c4a1ff"].map(
                    (color) => (
                      <button
                        key={color}
                        className={`space-color ${spaceColor === color ? "selected" : ""}`}
                        style={{ background: color }}
                        onClick={() => setSpaceColor(color)}
                        aria-label={`Choose ${color}`}
                      />
                    )
                  )}
                </div>

                <div className="modal-actions">
                  <button
                    className="modal-cancel"
                    onClick={() => setShowSpaceModal(false)}
                  >
                    Cancel
                  </button>

                  <button
                    className="modal-create"
                    onClick={createSpace}
                    disabled={!spaceName.trim()}
                  >
                    Create Space
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
}

export default App;
