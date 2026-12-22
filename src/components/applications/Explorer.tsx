import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Grid2X2,
  List,
  Search,
} from "lucide-react";
import { type App, labels, projects } from "@/data/profile";
import { rankEntries } from "@/lib/searchRank";
import { launch } from "@/stores/windowStore";
import { Icon } from "../ui/Icon";

const folders = ["Portfolio", "Projects", "Community", "Tools"] as const;
type Folder = (typeof folders)[number];
const profile: App[] = [
  "About Me",
  "Experience",
  "Education",
  "Skills",
  "Achievements",
  "Certifications",
  "Resume",
  "Community",
  "Contact",
];
const desktopTools = labels.filter(
  (id) => id !== "All Apps" && id !== "Projects" && !profile.includes(id),
);
const descriptions: Partial<Record<App, string>> = {
  "About Me": "Introduction and career interests",
  Skills: "Languages, frameworks, databases, and tools",
  Resume: "Web résumé and PDF",
  Community: "Hackathon and team projects",
};

export default function Explorer() {
  const [history, setHistory] = useState<{ trail: Folder[]; index: number }>({
    trail: ["Portfolio"],
    index: 0,
  });
  const [query, setQuery] = useState("");
  const [list, setList] = useState(false);
  const folder = history.trail[history.index];

  function go(next: Folder) {
    if (next === folder) return;
    setHistory({
      trail: [...history.trail.slice(0, history.index + 1), next],
      index: history.index + 1,
    });
    setQuery("");
  }
  function step(delta: number) {
    setHistory({ ...history, index: history.index + delta });
    setQuery("");
  }

  const appRow = (id: App) => ({
    key: id,
    title: id,
    context: descriptions[id] ?? "Portfolio app",
    icon: id,
    open: () =>
      id === "Community" && folder !== "Community"
        ? go("Community")
        : launch(id),
  });
  const listings: {
    key: string;
    title: string;
    context: string;
    terms?: string;
    icon: App;
    open: () => void;
  }[] =
    folder === "Projects"
      ? projects.map((project, index) => ({
          key: project.id,
          title: project.title,
          context: project.subtitle,
          terms: project.stack,
          icon: "Projects" as const,
          open: () => launch("Projects", index),
        }))
      : folder === "Community"
        ? [appRow("Community")]
        : (folder === "Tools" ? desktopTools : profile).map(appRow);

  const results = rankEntries(query, listings, (item) => [
    item.title,
    item.context + (" " + (item.terms ?? "")),
  ]);
  return (
    <section className="finder-shell" aria-label="BeastVJ Explorer">
      <aside className="finder-sidebar">
        <h2>BeastVJ Explorer</h2>
        <nav aria-label="Explorer folders">
          {folders.map((item) => (
            <button
              key={item}
              aria-current={item === folder ? "page" : undefined}
              onClick={() => go(item)}
            >
              <Icon
                id={
                  item === "Portfolio"
                    ? "All Apps"
                    : item === "Tools"
                      ? "Terminal"
                      : item
                }
                glass
              />{" "}
              {item}
            </button>
          ))}
        </nav>
        <nav aria-label="Portfolio shortcuts">
          {profile.map((id) => (
            <button
              key={id}
              onClick={() =>
                id === "Community" ? go("Community") : launch(id)
              }
            >
              {id}
            </button>
          ))}
        </nav>
      </aside>
      <div className="finder-main">
        <div className="finder-toolbar">
          <button
            aria-label="Back in Explorer"
            disabled={history.index === 0}
            onClick={() => step(-1)}
          >
            <ArrowLeft size={17} />
          </button>
          <button
            aria-label="Forward in Explorer"
            disabled={history.index === history.trail.length - 1}
            onClick={() => step(1)}
          >
            <ArrowRight size={17} />
          </button>
          <label>
            <Search size={16} />
            <input
              aria-label="Search this folder"
              placeholder="Search this folder"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <button
            aria-label={list ? "Grid view" : "List view"}
            onClick={() => setList(!list)}
          >
            {list ? <Grid2X2 size={17} /> : <List size={18} />}
          </button>
        </div>
        <nav className="finder-path" aria-label="Explorer breadcrumb">
          <button onClick={() => go("Portfolio")}>Portfolio</button>
          {folder !== "Portfolio" && (
            <>
              <ChevronRight size={14} />
              <span aria-current="page">{folder}</span>
            </>
          )}
        </nav>
        <div className={`finder-items ${list ? "list" : ""}`}>
          {results.map((item) => (
            <button key={item.key} onClick={item.open}>
              <Icon id={item.icon} glass />
              <span>
                <strong>{item.title}</strong>
                <small>{item.context}</small>
              </span>
            </button>
          ))}
          {!results.length && <p role="status">No matching items.</p>}
        </div>
      </div>
    </section>
  );
}
