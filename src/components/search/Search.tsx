import { useEffect, useRef, useState } from "react";
import { Search as Glass, X } from "lucide-react";
import { type App, labels, projects, sections, skills } from "@/data/profile";
import { useOS, launch } from "@/stores/windowStore";
import { rankEntries } from "@/lib/searchRank";
import { Icon } from "../ui/Icon";

type Entry = {
  title: string;
  id: App;
  page?: number;
  category: string;
  terms: string;
};
const items: Entry[] = [
  ...labels.map((id) => ({
    id,
    title: id === "All Apps" ? "BeastVJ Explorer" : id,
    category: [
      "Experience",
      "Education",
      "Achievements",
      "Certifications",
      "Resume",
      "Contact",
      "Community",
    ].includes(id)
      ? "Profile"
      : "Apps",
    terms:
      id in sections ? sections[id as keyof typeof sections].join(" ") : id,
  })),
  ...projects.map((project, page) => ({
    id: "Projects" as const,
    title: project.title,
    page,
    category: "Projects",
    terms: project.stack + " " + project.subtitle,
  })),
  ...Object.entries(skills).map(([title, terms]) => ({
    id: "Skills" as const,
    title,
    category: "Skills",
    terms,
  })),
];

function Highlight({ title, query }: { title: string; query: string }) {
  const match = query.trim();
  const start = match ? title.toLowerCase().indexOf(match.toLowerCase()) : -1;
  if (start < 0) return <>{title}</>;
  return (
    <>
      {title.slice(0, start)}
      <mark>{title.slice(start, start + match.length)}</mark>
      {title.slice(start + match.length)}
    </>
  );
}

export default function Search() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const close = () => useOS.getState().setSearch(false);
  useEffect(() => {
    const node = dialog.current!;
    const opener = document.activeElement;
    node.showModal();
    field.current?.focus();
    return () => {
      node.close();
      if (opener instanceof HTMLElement && !opener.closest("[inert]"))
        opener.focus();
    };
  }, []);

  const ranked = rankEntries(query, items, (item) => [
    item.title,
    item.terms,
  ]).slice(0, 22);
  const groups = [...new Set(ranked.map((item) => item.category))];
  const results = groups.flatMap((category) =>
    ranked.filter((item) => item.category === category),
  );
  useEffect(() => {
    dialog.current
      ?.querySelector(".chosen")
      ?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  return (
    <dialog
      ref={dialog}
      aria-label="Portfolio search"
      className="search-dialog"
      onCancel={close}
      onClick={(event) => {
        if (event.target === dialog.current) close();
      }}
    >
      <div className="pad">
        <div className="row">
          <Glass size={20} />
          <input
            ref={field}
            data-hover-typing
            aria-label="Search apps, projects and skills"
            placeholder="Search portfolio…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelected(0);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && results[selected])
                launch(results[selected].id, results[selected].page);
              if (
                ["ArrowDown", "ArrowUp"].includes(event.key) &&
                results.length
              ) {
                event.preventDefault();
                const delta = event.key === "ArrowDown" ? 1 : -1;
                setSelected(
                  (selected + delta + results.length) % results.length,
                );
              }
            }}
          />
          <button aria-label="Close search" onClick={close}>
            <X size={18} />
          </button>
        </div>
        <div className="results">
          {!results.length && <p role="status">No results for “{query}”.</p>}
          {groups.map((category) => (
            <section key={category} aria-label={category}>
              <h3>{category}</h3>
              {results
                .filter((item) => item.category === category)
                .map((item) => (
                  <button
                    key={item.title}
                    className={results[selected] === item ? "chosen" : ""}
                    onClick={() => launch(item.id, item.page)}
                  >
                    <Icon id={item.id} />
                    <span className="result-title">
                      <Highlight title={item.title} query={query} />
                    </span>
                  </button>
                ))}
            </section>
          ))}
        </div>
      </div>
    </dialog>
  );
}
