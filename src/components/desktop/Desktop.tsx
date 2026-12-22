"use client";

import { useEffect, useRef, useState } from "react";
import {
  Accessibility,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Moon,
  Search,
  SlidersHorizontal,
  Sun,
  FolderOpen,
  X,
} from "lucide-react";
import { AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import { type App, labels, name, roles } from "@/data/profile";
import { fit, launch, useOS } from "@/stores/windowStore";
import Window from "../windows/Window";
import Palette from "../search/Search";
import { Icon } from "../ui/Icon";
import AccessibilityPanel from "./AccessibilityPanel";
import HoverLens from "./HoverLens";
import MenuBar from "./MenuBar";
import { useDockWave } from "./useDockWave";
import { useSystemReducedMotion } from "./useSystemReducedMotion";
import Wallpaper from "./Wallpaper";

const Apps = dynamic(() => import("../applications/Apps"), {
  loading: () => (
    <p className="pad" role="status">
      Opening app…
    </p>
  ),
});

const pinned: App[] = [
  "All Apps",
  "About Me",
  "Projects",
  "Experience",
  "Skills",
  "Achievements",
  "Certifications",
  "Resume",
  "Terminal",
  "Ask Vijay AI",
];
const desktopApps: App[] = [
  "All Apps",
  "Projects",
  "Resume",
  "About Me",
  "Experience",
  "Achievements",
  "Terminal",
  "Ask Vijay AI",
  "Community",
];
const mobileDock: App[] = ["All Apps", "Projects", "Ask Vijay AI", "Contact"];
const mobileApps = labels.filter((id) => !mobileDock.includes(id));
const shortcutLabels: Partial<Record<App, string>> = {
  "All Apps": "Explorer",
  Resume: "Résumé.pdf",
  "Ask Vijay AI": "Ask Vijay",
};

function Clock() {
  const [date, setDate] = useState<Date>();
  useEffect(() => {
    setDate(new Date());
    const timer = setInterval(() => setDate(new Date()), 10000);
    return () => clearInterval(timer);
  }, []);
  return (
    <time dateTime={date?.toISOString()}>
      <span>
        {date?.toLocaleDateString(undefined, {
          weekday: "short",
          month: "short",
          day: "numeric",
        })}
      </span>
      {date?.toLocaleTimeString(undefined, {
        hour: "numeric",
        minute: "2-digit",
      })}
    </time>
  );
}

export function Launcher({ ids, kind }: { ids: readonly App[]; kind: string }) {
  const wins = useOS((state) => state.wins);
  const active = wins.findLast((win) => !win.small);
  const isDock = kind.includes("dock");
  const glassIcons = isDock || kind === "desktop-shortcuts" || kind === "phone";
  const prefs = useOS((state) => state.prefs);
  const systemReduced = useSystemReducedMotion();
  const dockEnabled =
    prefs.dockMagnify &&
    !prefs.still &&
    (!systemReduced || prefs.dockMotionOverride);
  const dock = useRef<HTMLElement>(null);
  const magnifies = kind === "dock" && dockEnabled;
  const { onPointerMove, reset } = useDockWave(dock, magnifies);
  return (
    <nav
      className={kind}
      aria-label={isDock ? "Dock" : "Applications"}
      ref={dock}
      data-magnify={magnifies ? "true" : undefined}
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
    >
      {ids.map((id) => {
        const window = wins.find((win) => win.id === id);
        const selected = active?.id === id;
        const label = glassIcons ? (shortcutLabels[id] ?? id) : id;
        return (
          <button
            key={id}
            aria-label={id}
            aria-current={isDock && selected ? true : undefined}
            className={
              window ? (window.small ? "running minimized" : "running") : ""
            }
            onClick={() => {
              if (isDock && selected)
                useOS.getState().patch(id, { small: true });
              else launch(id);
            }}
          >
            <Icon id={id} glass={glassIcons} />
            <span aria-hidden="true">
              {window?.small && isDock ? `Restore ${label}` : label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

export default function Desktop() {
  const { wins, search, setSearch, prefs, set, close, patch } = useOS();
  const active = wins.findLast((win) => !win.small);
  const [controls, showControls] = useState<"quick" | "accessibility" | null>(
    null,
  );
  const [lensPinned, setLensPinned] = useState(false);
  useEffect(() => {
    try {
      set(JSON.parse(localStorage.getItem("vj-ios-prefs") || "{}"));
    } catch {
      // Fall back to defaults if storage is unavailable.
    }
  }, [set]);

  useEffect(() => {
    const resize = () =>
      useOS.setState((state) => ({
        wins: state.wins.map((win) => ({ ...win, ...fit(win) })),
      }));
    const key = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        showControls(null);
        setSearch(!search);
        return;
      }
      if (search) return;
      if (event.key === "Escape") {
        if (controls) showControls(null);
        else if (lensPinned) setLensPinned(false);
        else if (active) close(active.id);
      }
      if (event.altKey && active && event.key === "m")
        patch(active.id, { small: true });
      if (event.altKey && event.key === "t") {
        event.preventDefault();
        launch("Terminal");
      }
    };
    window.addEventListener("resize", resize);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", key);
    };
  }, [active, search, setSearch, close, patch, controls, lensPinned]);

  const dock = [
    ...pinned,
    ...wins.map((win) => win.id).filter((id) => !pinned.includes(id)),
  ];
  const className = `desktop wall${prefs.wall}${prefs.light ? " light" : ""}${prefs.still ? " still" : ""}`;

  return (
    <main
      className={`${className} night-desktop`}
      style={{ "--accent": prefs.accent } as React.CSSProperties}
    >
      <Wallpaper />
      <header className="bar">
        <div className="bar-left">
          <button
            className="brand"
            aria-label="BeastVJ OS home"
            onClick={() => {
              showControls(null);
              useOS.setState((state) => ({
                wins: state.wins.map((win) => ({ ...win, small: true })),
              }));
            }}
          >
            <span className="vmark" aria-hidden="true">
              V
            </span>
            <span>
              BeastVJ <span className="os-label">OS</span>
            </span>
          </button>
          <MenuBar
            search={() => setSearch(true)}
            closePanels={() => showControls(null)}
          />
        </div>
        <div className="bar-tools">
          <button
            className="search-trigger"
            aria-label="Search portfolio"
            onClick={() => {
              showControls(null);
              setSearch(true);
            }}
          >
            <Search size={16} />
            <span>Search</span>
            <kbd>Ctrl / ⌘ K</kbd>
          </button>
          <button
            className="control-trigger"
            aria-label="Accessibility"
            aria-expanded={controls === "accessibility"}
            aria-controls={
              controls === "accessibility" ? "quick-settings" : undefined
            }
            onClick={() =>
              showControls(
                controls === "accessibility" ? null : "accessibility",
              )
            }
          >
            <Accessibility size={19} />
          </button>
          <button
            className="control-trigger"
            aria-label="Quick settings"
            aria-expanded={controls === "quick"}
            aria-controls={controls === "quick" ? "quick-settings" : undefined}
            onClick={() => showControls(controls === "quick" ? null : "quick")}
          >
            <SlidersHorizontal size={18} />
          </button>
          <Clock />
        </div>
      </header>

      {controls && (
        <>
          <button
            className="control-overlay"
            aria-label="Dismiss quick settings"
            onClick={() => showControls(null)}
            tabIndex={-1}
          />
          <section
            className="control-panel"
            id="quick-settings"
            aria-labelledby="quick-title"
          >
            <div className="panel-heading">
              <h2 id="quick-title">
                {controls === "accessibility"
                  ? "Accessibility"
                  : "Quick settings"}
              </h2>
              <button
                aria-label="Close settings panel"
                onClick={() => showControls(null)}
              >
                <X size={17} />
              </button>
            </div>
            {controls === "accessibility" ? (
              <AccessibilityPanel
                pinned={lensPinned}
                togglePinned={() => setLensPinned(!lensPinned)}
              />
            ) : (
              <>
                <button
                  className="control-row"
                  role="switch"
                  aria-checked={!prefs.light}
                  onClick={() => set({ light: !prefs.light })}
                >
                  {prefs.light ? <Sun size={18} /> : <Moon size={18} />}{" "}
                  <span>Dark appearance</span>
                  <i />
                </button>
                <button
                  className="control-row"
                  role="switch"
                  aria-checked={prefs.still}
                  onClick={() => set({ still: !prefs.still })}
                >
                  <SlidersHorizontal size={18} /> <span>Reduce motion</span>
                  <i />
                </button>
                <button
                  className="control-more"
                  onClick={() => {
                    showControls(null);
                    launch("Settings");
                  }}
                >
                  All settings <ArrowRight size={15} />
                </button>
              </>
            )}
          </section>
        </>
      )}

      <div className="home night-home" inert={!!active || !!controls || search}>
        <Launcher kind="desktop-shortcuts" ids={desktopApps} />
        <section className="night-hero" aria-labelledby="portfolio-name">
          <h1 id="portfolio-name">{name}</h1>
          <p>{roles.join(" · ")}</p>
          <div className="night-actions">
            <button
              onClick={() => launch("Projects", -1)}
              aria-label="View Projects"
            >
              <FolderOpen size={17} /> View projects
            </button>
            <button onClick={() => launch("Resume")}>
              <ArrowDownToLine size={16} /> Résumé
            </button>
            <a href="/recruiter">
              <BriefcaseBusiness size={16} /> Recruiter view{" "}
              <ArrowUpRight size={14} />
            </a>
          </div>
        </section>
        <Launcher kind="phone" ids={mobileApps} />
      </div>

      <div className="workspace">
        <AnimatePresence>
          {wins.map((win) => (
            <Window key={win.id} win={win} active={active === win}>
              <Apps win={win} />
            </Window>
          ))}
        </AnimatePresence>
      </div>

      <Launcher kind="dock" ids={dock} />
      <Launcher kind="dock mobile" ids={mobileDock} />
      {search && <Palette />}
      <HoverLens
        mode={prefs.hoverMode}
        typing={prefs.hoverTyping}
        pinned={lensPinned}
      />
    </main>
  );
}
