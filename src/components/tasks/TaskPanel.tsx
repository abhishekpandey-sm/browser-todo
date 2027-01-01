
import { useEffect, useState } from "react";
import type { Space, Task } from "../../types";
import SpacesList from "../spaces/SpacesList";
import TaskItem from "./TaskItem";
import ActiveFocus from "./ActiveFocus";

type TaskPanelProps = {
  tasks: Task[];
  visibleTasks: Task[];
  spaces: Space[];
  selectedSpace: Space | undefined;
  onToggleTask: (id: number) => void;
  onStartTask: (id: number) => void;
  onPauseTask: (id: number) => void;
  onSelectSpace: (id: number) => void;
  onBack: () => void;
  onAddTask: () => void;
  onAddSpace: () => void;
  onDeleteTask: (id: number) => void;
  onDeleteSpace: (id: number) => void;
};

export default function TaskPanel({
  tasks,
  visibleTasks,
  spaces,
  selectedSpace,
  onToggleTask,
  onStartTask,
  onPauseTask,
  onSelectSpace,
  onBack,
  onAddTask,
  onAddSpace,
  onDeleteTask,
  onDeleteSpace,
}: TaskPanelProps) {
  const [now, setNow] = useState(Date.now());

  // Remember the task displayed in Active Focus, even when paused.
  const [activeTaskId, setActiveTaskId] = useState<number | null>(
    () => tasks.find((task) => task.isRunning)?.id ?? null
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  // Synchronize when a task starts elsewhere or after a task switch.
  useEffect(() => {
    const runningTask = tasks.find((task) => task.isRunning);

    if (runningTask) {
      setActiveTaskId(runningTask.id);
    }
  }, [tasks]);

  const activeTask = tasks.find(
    (task) => task.id === activeTaskId && !task.completed
  );

  const handleStart = (id: number) => {
    setActiveTaskId(id);
    onStartTask(id);
  };

  const handlePause = (id: number) => {
    onPauseTask(id);
  };

  return (
    <div
      className={`tasks-panel ${selectedSpace ? "space-themed-panel" : ""}`}
      style={
        selectedSpace
          ? ({
              "--space-color": selectedSpace.color,
            } as React.CSSProperties)
          : undefined
      }
    >
      <div className="section-heading">
        <div>
          <h3>
            {selectedSpace ? selectedSpace.name : "Today's tasks"}
          </h3>

          {selectedSpace && (
            <button className="back-to-tasks" onClick={onBack}>
              ← Back to all tasks
            </button>
          )}
        </div>

        <div className="action-buttons">
          <button className="add-button" onClick={onAddTask}>
            + Add task
          </button>

          {selectedSpace === undefined && (
            <button
              className="add-button add-space-button"
              onClick={onAddSpace}
            >
              + Add Space
            </button>
          )}
        </div>
      </div>

      {selectedSpace === undefined && (
        <SpacesList
          spaces={spaces}
          tasks={tasks}
          now={now}
          onSelect={onSelectSpace}
          onDelete={onDeleteSpace}
        />
      )}

      {activeTask && (
        <ActiveFocus
          task={activeTask}
          now={now}
          onPause={handlePause}
          onStart={handleStart}
        />
      )}

      <div className="task-list">
        {visibleTasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onToggle={onToggleTask}
            onStart={handleStart}
            onPause={onPauseTask}
            onDelete={onDeleteTask}
          />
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
  );
}
