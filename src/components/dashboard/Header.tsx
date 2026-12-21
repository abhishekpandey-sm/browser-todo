import { Settings, UserRound } from "lucide-react";

export default function Header() {
  return (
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
  );
}
