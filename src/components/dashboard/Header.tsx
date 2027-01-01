import { useEffect, useRef, useState } from "react";
import { Settings, UserRound, Sun, Moon, X } from "lucide-react";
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

  return (
    <header className="topbar">
      <div className="brand">browser-todo</div>

      <div className="topbar-actions">
        <div className="settings-wrapper" ref={settingsRef}>
          <button
            type="button"
            className={`icon-button ${settingsOpen ? "active" : ""}`}
            aria-label="Settings"
            aria-expanded={settingsOpen}
            aria-haspopup="true"
            onClick={() => setSettingsOpen((prev) => !prev)}
          >
            <Settings size={19} />
          </button>

          {settingsOpen && (
            <div className="settings-panel">
              <div className="settings-panel-header">
                <div>
                  <span className="eyebrow">PREFERENCES</span>
                  <h3>Settings</h3>
                </div>

                <button
                  type="button"
                  className="settings-close"
                  aria-label="Close settings"
                  onClick={() => setSettingsOpen(false)}
                >
                  <X size={17} />
                </button>
              </div>

              <div className="settings-option">
                <div className="settings-option-info">
                  <span className="settings-option-title">
                    Appearance
                  </span>
                  <span className="settings-option-description">
                    Choose your preferred theme
                  </span>
                </div>

                <button
                  type="button"
                  className="theme-toggle"
                  onClick={toggleTheme}
                  aria-label={`Switch to ${
                    theme === "dark" ? "light" : "dark"
                  } mode`}
                  aria-pressed={theme === "dark"}
                >
                  {theme === "dark" ? (
                    <>
                      <Sun size={16} />
                      <span>Light</span>
                    </>
                  ) : (
                    <>
                      <Moon size={16} />
                      <span>Dark</span>
                    </>
                  )}
                </button>
              </div>

              <div className="settings-panel-footer">
                More workspace settings coming soon
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          className="profile-button"
          aria-label="Profile"
        >
          <UserRound size={19} />
        </button>
      </div>
    </header>
  );
}