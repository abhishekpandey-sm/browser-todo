
import { useEffect, useRef, useState } from "react";
import "./App.css";

import type { Stage } from "./types";

import { getGreeting, getCountdownData } from "./utils/date";
import { getProgress } from "./utils/progress";

import { useTasks } from "./hooks/useTasks";
import { useSpaces } from "./hooks/useSpaces";

import WelcomeScreen from "./components/welcome/WelcomeScreen";
import QuoteScreen from "./components/welcome/QuoteScreen";

import Header from "./components/dashboard/Header";
import DateCountdown from "./components/dashboard/DateCountdown";
import ProgressRing from "./components/dashboard/ProgressRing";
import GoalsPanel from "./components/dashboard/GoalsPanel";

import Modal from "./components/common/Modal";

import TaskPanel from "./components/tasks/TaskPanel";
import AddTaskModal from "./components/tasks/AddTaskModal";
import AddSpaceModal from "./components/spaces/AddSpaceModal";

const displayName = "Abhishek";

const GREETING_DURATION = 2600;
const QUOTE_DURATION = 4000;
const RETURN_INTERVAL = 4 * 60 * 60 * 1000;

function App() {

const spaceTimer = useRef<number | null>(null);
const spaceHeld = useRef(false);


const lastVisit = Number(
  sessionStorage.getItem("browser-todo-last-visit") || 0
);

  const shouldShowWelcome =
    !lastVisit || Date.now() - lastVisit >= RETURN_INTERVAL;

  const [stage, setStage] = useState<Stage>(
    shouldShowWelcome ? "greeting" : "dashboard"
  );
  const [countdown, setCountdown] = useState(getCountdownData);
  const [now, setNow] = useState(Date.now());

  const [selectedSpaceId, setSelectedSpaceId] =
    useState<number | null>(null);

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showSpaceModal, setShowSpaceModal] = useState(false);
  const [spaceToDeleteId, setSpaceToDeleteId] = useState<number | null>(null);

  const [toastType, setToastType] = useState<"success" | "error">("success");

  const [toast, setToast] = useState("");

  const toastTimer = useRef<number | null>(null);

  const [isSpaceHolding, setIsSpaceHolding] = useState(false);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast(message);
    setToastType(type);

    if (toastTimer.current !== null ) {
      window.clearTimeout(toastTimer.current);
    }

    toastTimer.current = window.setTimeout(() => {
      setToast("");
    }, 2800);
  };


  const {
    tasks,
    toggleTask,
    createTask,
    startTask,
    pauseTask,
    deleteTask,
    handleSpaceTasks
  } = useTasks();

  const { spaces, createSpace, deleteSpace } = useSpaces();

  const selectedSpace = spaces.find(
    (space) => space.id === selectedSpaceId
  );

  const visibleTasks =
  selectedSpaceId === null
    ? tasks.filter((task) => task.spaceId == null)
    : tasks.filter(
        (task) => task.spaceId === selectedSpaceId
      );

  const progressTasks =
    selectedSpaceId === null
      ? tasks
      : visibleTasks;

  const { completed, total, percentage } =
    getProgress(progressTasks);

  useEffect(() => {
    if ( stage !== "greeting" ) return;

    const timer = window.setTimeout(
      () => setStage("quote"),
      GREETING_DURATION
    );

    return () => window.clearTimeout(timer);
  }, [stage]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space" || stage !== "quote") return;

      if (
        event.target instanceof HTMLElement &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(event.target.tagName)
      ) {
        return;
      }

      event.preventDefault();

      if (spaceHeld.current) return;

      spaceHeld.current = true;
      setIsSpaceHolding(true);

      spaceTimer.current = window.setTimeout(() => {
        setIsSpaceHolding(false);
        setStage("dashboard");
        spaceHeld.current = false;
        spaceTimer.current = null;
      }, 750);
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.code !== "Space") return;

      if (spaceTimer.current !== null) {
        window.clearTimeout(spaceTimer.current);
        spaceTimer.current = null;
      }

      spaceHeld.current = false;
      setIsSpaceHolding(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);

      if (spaceTimer.current !== null) {
        window.clearTimeout(spaceTimer.current);
      }
    };
  }, [stage]);

  // Quote screen timer
  useEffect(() => {
    if (stage !== "quote") return;

    const timer = window.setTimeout(
      () => setStage("dashboard"),
      QUOTE_DURATION
    );

    return () => window.clearTimeout(timer);
  }, [stage]);

  // Countdown timer
  useEffect(() => {
    const interval = window.setInterval(() => {
      setCountdown(getCountdownData());
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);


  useEffect(() => {
    return () => {
      if (toastTimer.current !== null) {
        window.clearTimeout(toastTimer.current);
      }
    };
  }, []);


  const openTaskModal = () => {
    setShowTaskModal(true);
  };

  const handleCreateTask = ( title: string, spaceId: number | null, repeatDaily: boolean, timerDurationMs: number): boolean => {
    const success = createTask(title, spaceId, repeatDaily, timerDurationMs);

    if (!success) {
      showToast("This task already exists in this Space.", "error");
      return false;
    }

    showToast("Task created successfully.", "success");
    return true;
  };

  const handleCreateSpace = (
    name: string,
    icon: string,
    color: string
  ): boolean => {
    const success = createSpace(name, icon, color);

    if (!success) {
      showToast("A Space with this name already exists.", "error");
      return false;
    }
    
    showToast("Space created successfully.", "success");
    return true;
  };

  const handleDeleteSpace = (
    action: "delete" | "keep"
  ) => {
    if (spaceToDeleteId === null) return;

    const spaceId = spaceToDeleteId;

    handleSpaceTasks(spaceId, action);
    deleteSpace(spaceId);

    if (selectedSpaceId === spaceId) {
      setSelectedSpaceId(null);
    }

    setSpaceToDeleteId(null);

    showToast(
      action === "delete"
        ? "Space and its tasks deleted."
        : "Space deleted. Tasks moved to All Tasks."
    );
  };

  return (
    <main
      className="app"
      onContextMenu={(event) => event.preventDefault()}
    >
      {stage !== "dashboard" ? (
        <section className="welcome-content" key={stage}>
          {stage === "greeting" ? (
            <WelcomeScreen
              greeting={getGreeting()}
              name={displayName}
            />
          ) : (
            <QuoteScreen isSpaceHolding={isSpaceHolding} />
          )}
        </section>
      ) : (
        <div className="dashboard">
          <Header />

          <DateCountdown countdown={countdown} />

          <ProgressRing
            completed={completed}
            total={total}
            percentage={percentage}
            title={
              selectedSpace
                ? `${selectedSpace.name.toUpperCase()} PROGRESS`
                : "TODAY'S PROGRESS"
            }
            tasks={tasks}
            now={now}
          />

          <section className="workspace">
            <TaskPanel
              tasks={tasks}
              visibleTasks={visibleTasks}
              spaces={spaces}
              selectedSpace={selectedSpace}
              onToggleTask={toggleTask}
              onSelectSpace={setSelectedSpaceId}
              onStartTask={startTask}
              onPauseTask={pauseTask}
              onBack={() => setSelectedSpaceId(null)}
              onAddTask={openTaskModal}
              onAddSpace={() => setShowSpaceModal(true)}
              onDeleteTask={deleteTask}
              onDeleteSpace={setSpaceToDeleteId}
            />

            <GoalsPanel />
          </section>

          {showTaskModal && (
            <AddTaskModal
              spaces={spaces}
              selectedSpaceId={selectedSpaceId}
              onClose={() => setShowTaskModal(false)}
              onCreate={handleCreateTask}
            />
          )}

          {showSpaceModal && (
            <AddSpaceModal
              onClose={() => setShowSpaceModal(false)}
              onCreate={handleCreateSpace}
            />
          )}

          {spaceToDeleteId !== null && (() => {
            const space = spaces.find(
              (item) => item.id === spaceToDeleteId
            );

            if (!space) return null;

            const spaceTaskCount = tasks.filter(
              (task) => task.spaceId === space.id
            ).length;

            return (
              <Modal onClose={() => setSpaceToDeleteId(null)}>
                <div className="delete-space-modal">
                  <span className="eyebrow">DELETE SPACE</span>

                  <h2>Delete "{space.name}"?</h2>

                  <p>
                    This Space contains {spaceTaskCount}{" "}
                    {spaceTaskCount === 1 ? "task" : "tasks"}.
                    What would you like to do with them?
                  </p>

                  <button
                    className="delete-space-option danger"
                    onClick={() => handleDeleteSpace("delete")}
                  >
                    <strong>Delete Space & All Tasks</strong>
                    <span>Permanently delete the Space and its tasks.</span>
                  </button>

                  <button
                    className="delete-space-option"
                    onClick={() => handleDeleteSpace("keep")}
                  >
                    <strong>Delete Space & Keep Tasks</strong>
                    <span>Move all tasks into your standalone task list.</span>
                  </button>

                  <button
                    className="delete-space-cancel"
                    onClick={() => setSpaceToDeleteId(null)}
                  >
                    Cancel
                  </button>
                </div>
              </Modal>
            );
          })()}
        </div>
      )}

      {toast && (
        <div
          className={`toast-notification toast-${toastType}`}
          key={toast}
        >
          <span className="toast-icon">
            {toastType === "success" ? "✓" : "!"}
          </span>
          <span>{toast}</span>
        </div>
      )}
    </main>
  );
}

export default App;
