import type { Space, Task } from "../../types";
import SpacesList from "../spaces/SpacesList";
import TaskItem from "./TaskItem";

type TaskPanelProps = {
  tasks: Task[];
  visibleTasks: Task[];
  spaces: Space[];
  selectedSpace: Space | undefined;
  onToggleTask: (id: number) => void;
  onSelectSpace: (id: number) => void;
  onBack: () => void;
  onAddTask: () => void;
  onAddSpace: () => void;
};

export default function TaskPanel({
  tasks,
  visibleTasks,
  spaces,
  selectedSpace,
  onToggleTask,
  onSelectSpace,
  onBack,
  onAddTask,
  onAddSpace,
}: TaskPanelProps) {
  return (
    <div className="tasks-panel">
      <div className="section-heading">
        <div>
          <span className="eyebrow">STAY FOCUSED</span>

          <h3>
            {selectedSpace
              ? selectedSpace.name
              : "Today's tasks"}
          </h3>

          {selectedSpace && (
            <button
              className="back-to-tasks"
              onClick={onBack}
            >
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
          onSelect={onSelectSpace}
        />
      )}

      <div className="task-list">
        {visibleTasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onToggle={onToggleTask}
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
