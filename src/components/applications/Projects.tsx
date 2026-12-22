import { useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Leaf,
  Shield,
  LayoutGrid,
  List,
  CodeXml,
} from "lucide-react";
import { projects } from "@/data/profile";
import { rankEntries } from "@/lib/searchRank";
import { launch } from "@/stores/windowStore";

const categories = [
  "All",
  ...new Set(projects.map((project) => project.category)),
];

export default function Projects({ page }: { page?: number }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [grid, setGrid] = useState(true);
  const project = projects[page ?? -1];
  if (project) {
    return (
      <div className="pad project-detail" key={project.id}>
        <div className="row">
          <button onClick={() => launch("Projects", -1)}>
            <ArrowLeft size={15} /> All projects
          </button>
          <small>
            {project.category}
            {project.date ? " · " + project.date : ""}
          </small>
        </div>
        <h2>{project.title}</h2>
        <p>{project.subtitle}</p>
        <div className="row">
          {project.stack.split(", ").map((tech) => (
            <span className="chip" key={tech}>
              {tech}
            </span>
          ))}
        </div>
        <div className="row">
          {project.url && (
            <a href={project.url} target="_blank" rel="noreferrer">
              Live demo <ArrowUpRight size={15} />
            </a>
          )}
          {project.repo && (
            <a href={project.repo} target="_blank" rel="noreferrer">
              GitHub <ArrowUpRight size={15} />
            </a>
          )}
          {project.simulator !== undefined && (
            <button onClick={() => launch("Playground", project.simulator)}>
              Try simulator
            </button>
          )}
        </div>
        <section>
          <h3>Problem</h3>
          <p>{project.problem}</p>
        </section>
        <section>
          <h3>Solution and my contribution</h3>
          <p>{project.work}</p>
        </section>
        <section>
          <h3>Architecture</h3>
          <ol className="project-pipeline">
            {project.path.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
        <section>
          <h3>Key features</h3>
          <ul>
            {project.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </section>
        {project.screenshot && (
          <figure>
            <Image
              src={project.screenshot}
              width={1280}
              height={461}
              sizes="(max-width: 740px) 90vw, 750px"
              alt="Low-resolution input, standard upscale, and enhanced output from the super-resolution project"
            />
            <figcaption>
              Sample comparison from the project. The enhanced output shows
              visible artifacts.
            </figcaption>
          </figure>
        )}
        <section>
          <h3>Results</h3>
          <p>{project.result}</p>
        </section>
        <section>
          <h3>Limitations and next steps</h3>
          <p>{project.limit}</p>
        </section>
      </div>
    );
  }

  const candidates = projects.filter(
    (project) => category === "All" || category === project.category,
  );
  const results = rankEntries(query, candidates, (item) => [
    item.title,
    [item.subtitle, item.stack, item.category].join(" "),
  ]);
  return (
    <div className="pad">
      <div className="project-heading">
        <h2>Projects</h2>
        <span>{results.length} projects</span>
      </div>
      <div className="row">
        <input
          aria-label="Filter projects"
          placeholder="Search titles or technologies"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button aria-label="Toggle grid or list" onClick={() => setGrid(!grid)}>
          {grid ? <List size={19} /> : <LayoutGrid size={19} />}
        </button>
      </div>
      <div className="row">
        {categories.map((item) => (
          <button
            key={item}
            aria-pressed={category === item}
            className={category === item ? "sel" : ""}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <div className={grid ? "cards" : "grid gap-3"}>
        {results.map((project) => {
          const index = projects.indexOf(project);
          const Glyph = [Shield, CalendarDays, Leaf][index] || CodeXml;
          return (
            <button
              className="card"
              key={project.id}
              onClick={() => launch("Projects", index)}
            >
              <Glyph size={27} />
              <span>
                <strong>{project.title}</strong>
                <br />
                {project.subtitle}
              </span>
            </button>
          );
        })}
        {!results.length && <p role="status">No matching projects.</p>}
      </div>
    </div>
  );
}
