
import { Settings, UserRound, Sun, Moon } from "lucide-react";
import { useTheme } from "../../theme/ThemeProvider";

export default function Header() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="topbar">
      <div className="brand">browser-todo</div>

      <div className="topbar-actions">
        <button
          className="icon-button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        >
          {theme === "dark" ? (
            <Sun size={19} />
          ) : (
            <Moon size={19} />
          )}
        </button>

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
