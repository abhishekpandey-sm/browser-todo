
import { useEffect, useRef, useState } from "react";
import { Settings, UserRound, Sun, Moon } from "lucide-react";
import { useTheme } from "../../theme/ThemeProvider";

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!settingsOpen) return;

    const handleOutsideClick = (event: PointerEvent) => {
      if (
        settingsRef.current &&
        !settingsRef.current.contains(event.target as Node)
      ) {
        setSettingsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSettingsOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [settingsOpen]);

  const handleThemeChange = () => {
    toggleTheme();
  };

  return (
    <header className="topbar">
      <div className="brand">browser-todo</div>

      <div className="topbar-actions">
        <div className="settings-menu" ref={settingsRef}>
          <button
            className="icon-button"
            aria-label="Settings"
            aria-expanded={settingsOpen}
            aria-haspopup="true"
            onClick={() => setSettingsOpen((prev) => !prev)}
          >
            <Settings size={19} />
          </button>

          {settingsOpen && (
            <div className="settings-panel">

              <div className="settings-panel-section">
                <span className="settings-section-label">
                  APPEARANCE
                </span>

                <button
                  className="appearance-setting"
                  onClick={handleThemeChange}
                  aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                  aria-pressed={theme === "dark"}
                >
                  <div className="appearance-setting-info">
                    <div className="appearance-setting-icon">
                      {theme === "dark" ? (
                        <Moon size={19} />
                      ) : (
                        <Sun size={19} />
                      )}
                    </div>

                    <div className="appearance-setting-text">
                      <strong>Theme</strong>
                      <span>
                        {theme === "dark" ? "Dark mode" : "Light mode"}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`settings-switch ${theme === "dark" ? "active" : ""}`}
                  >
                    <span className="settings-switch-thumb" />
                  </span>
                </button>
              </div>

              <div className="settings-panel-footer">
                More workspace settings coming soon
              </div>
            </div>
          )}
        </div>

        <button className="profile-button" aria-label="Profile">
          <UserRound size={19} />
        </button>
      </div>
    </header>
  );
}
