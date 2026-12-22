import { useState, useRef, useEffect } from "react";
import { labels, projects, App, github, linkedin } from "@/data/profile";
import { useOS, launch } from "@/stores/windowStore";
const keywords =
  "help|whoami|about|skills|projects|experience|education|achievements|certifications|github|linkedin|resume|contact|open chronogen|open farmassist|open flowshield|open playground|open ai|clear|theme dark|theme light|date|history|theme|open|community|open explorer".split(
    "|",
  );
const commands = [
  ...new Set([
    ...keywords,
    ...projects.map((project) => "open " + project.title.toLowerCase()),
  ]),
];
export function Terminal() {
  const [value, set] = useState(""),
    [log, print] = useState(
      "BeastVJ OS  •  Type help or press Tab to complete.\n",
    ),
    [history, save] = useState<string[]>([]),
    [pos, move] = useState(0);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    field.current?.focus();
    field.current?.scrollIntoView({ block: "nearest" });
  }, [log]);
  function run(raw: string) {
    const cmd = raw.trim().toLowerCase(),
      all = [...history, cmd];
    set("");
    save(all);
    move(all.length);
    if (cmd === "clear") {
      print("");
      return;
    }
    const arg = cmd.replace(/^open /, ""),
      i = projects.findIndex(
        (p) => p.title.toLowerCase() === arg || p.id === arg,
      );
    const id =
      labels.find((l) => l.toLowerCase() === arg) ||
      (
        {
          whoami: "About Me",
          about: "About Me",
          ai: "Ask Vijay AI",
          explorer: "All Apps",
        } as Record<string, App>
      )[arg];
    let result = "Unknown command. Try help.";
    if (cmd === "history") result = all.join("\n");
    else if (cmd === "help") result = commands.join("   ·   ");
    else if (cmd === "date") result = new Date().toString();
    else if (cmd === "linkedin") result = linkedin;
    else if (cmd === "theme") result = "Use theme dark or theme light.";
    else if (cmd === "open")
      result = "Use open followed by a project or application name.";
    else if (/^theme (dark|light)$/.test(cmd)) {
      useOS.getState().set({ light: cmd.endsWith("light") });
      result = cmd;
    } else if (i >= 0) {
      launch("Projects", i);
      result = projects[i].subtitle;
    } else if (labels.includes(id)) {
      launch(id);
      result = id === "GitHub" ? github : "Opened " + id;
    }
    print(log + "vj@beast ~ $ " + cmd + "\n" + result + "\n");
  }
  return (
    <div className="term pad" onClick={() => field.current?.focus()}>
      {log}
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          run(value);
        }}
      >
        vj@beast ~ ${" "}
        <input
          data-hover-typing
          aria-label="Command"
          ref={field}
          value={value}
          onChange={(e) => set(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Tab" && value) {
              e.preventDefault();
              const matches = commands.filter((c) => c.startsWith(value));
              if (matches.length === 1) set(matches[0]);
              else print(log + matches.join("  ") + "\n");
            }
            if (["ArrowUp", "ArrowDown"].includes(e.key)) {
              e.preventDefault();
              const n = Math.max(
                0,
                Math.min(history.length, pos + (e.key === "ArrowUp" ? -1 : 1)),
              );
              move(n);
              set(history[n] || "");
            }
          }}
        />
      </form>
      <div className="row">
        {["help", "projects", "open ai", "resume"].map((c) => (
          <button key={c} onClick={() => run(c)}>
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
