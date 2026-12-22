import { Accessibility, Palette, Type } from "lucide-react";
import { useOS } from "@/stores/windowStore";
import { useSystemReducedMotion } from "./useSystemReducedMotion";

export default function AccessibilityPanel({
  pinned,
  togglePinned,
}: {
  pinned: boolean;
  togglePinned: () => void;
}) {
  const prefs = useOS((state) => state.prefs);
  const set = useOS((state) => state.set);
  const systemReduced = useSystemReducedMotion();
  const magnify =
    prefs.dockMagnify &&
    !prefs.still &&
    (!systemReduced || prefs.dockMotionOverride);
  return (
    <div className="accessibility-options">
      <div className="accessibility-hint">
        <Accessibility size={19} />
        <p>
          Hold <kbd>⌘ Command</kbd> on Mac or <kbd>Ctrl</kbd> on Windows and
          Linux to use the lens.
        </p>
      </div>
      <div className="lens-modes" role="group" aria-label="Hover lens mode">
        <button
          aria-pressed={prefs.hoverMode === "text"}
          onClick={() => set({ hoverMode: "text" })}
        >
          <Type size={17} /> Hover Text
        </button>
        <button
          aria-pressed={prefs.hoverMode === "color"}
          onClick={() => set({ hoverMode: "color" })}
        >
          <Palette size={17} /> Hover Color
        </button>
        <button
          aria-pressed={prefs.hoverMode === "off"}
          onClick={() => set({ hoverMode: "off" })}
        >
          Off
        </button>
      </div>
      <button
        className="control-row"
        role="switch"
        aria-checked={prefs.hoverTyping}
        onClick={() => set({ hoverTyping: !prefs.hoverTyping })}
      >
        <Type size={17} />
        <span>Hover Typing</span>
        <i />
      </button>
      <p className="accessibility-note">
        Enlarges text while you type in search, Terminal, and Ask Vijay AI.
      </p>
      <button
        className="control-row"
        role="switch"
        aria-checked={pinned}
        onClick={togglePinned}
      >
        <Accessibility size={17} />
        <span>Use lens without holding a key</span>
        <i />
      </button>
      <button
        className="control-row"
        role="switch"
        aria-checked={magnify}
        disabled={prefs.still}
        onClick={() =>
          set({
            dockMagnify: !magnify,
            dockMotionOverride: systemReduced && !magnify,
          })
        }
      >
        <span>Dock Magnification</span>
        <i />
      </button>
    </div>
  );
}
