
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

import TaskPanel from "./components/tasks/TaskPanel";
import AddTaskModal from "./components/tasks/AddTaskModal";
import AddSpaceModal from "./components/spaces/AddSpaceModal";

const displayName = "Abhishek";

const GREETING_DURATION = 2600;
const QUOTE_DURATION = 4000;
const LONG_PRESS_DURATION = 1000;

function App() {
  const [stage, setStage] = useState<Stage>("greeting");
  const [countdown, setCountdown] = useState(getCountdownData);

  const [selectedSpaceId, setSelectedSpaceId] =
    useState<number | null>(null);

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showSpaceModal, setShowSpaceModal] = useState(false);

  const pressTimer = useRef<number | null>(null);

  const { tasks, toggleTask, createTask } = useTasks();
  const { spaces, createSpace } = useSpaces();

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
    const timer = window.setTimeout(
      () => setStage("quote"),
      GREETING_DURATION
    );

    return () => window.clearTimeout(timer);
  }, []);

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
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  // Clean up long-press timer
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

  const openTaskModal = () => {
    setShowTaskModal(true);
  };

  const handleCreateTask = (
    title: string,
    spaceId: number | null
  ) => {
    createTask(title, spaceId);
  };

  const handleCreateSpace = (
    name: string,
    icon: string,
    color: string
  ) => {
    createSpace(name, icon, color);
  };

  return (
    <main
      className="app"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onPointerCancel={handlePointerUp}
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
            <QuoteScreen />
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
          />

          <section className="workspace">
            <TaskPanel
              tasks={tasks}
              visibleTasks={visibleTasks}
              spaces={spaces}
              selectedSpace={selectedSpace}
              onToggleTask={toggleTask}
              onSelectSpace={setSelectedSpaceId}
              onBack={() => setSelectedSpaceId(null)}
              onAddTask={openTaskModal}
              onAddSpace={() => setShowSpaceModal(true)}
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
        </div>
      )}
    </main>
  );
}

export default App;
