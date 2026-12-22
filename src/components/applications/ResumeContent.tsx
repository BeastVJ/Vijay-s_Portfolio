import { facts, projects, skills } from "@/data/profile";

export default function ResumeContent() {
  return (
    <div className="resume-content">
      <section>
        <h2>Experience</h2>
        <h3>{facts.Experience[0]}</h3>
        <p>{facts.Experience[1]}</p>
      </section>
      <section>
        <h2>Featured projects</h2>
        {projects.map((project) => (
          <div key={project.title} className="resume-project">
            <h3>
              {project.title} · {project.subtitle}
            </h3>
            <p className="resume-stack">{project.stack}</p>
            <p>{project.work}</p>
            <p>
              <strong>{project.result}</strong>
            </p>
            <div className="row">
              <a href={project.repo}>Source code</a>
              <a href={project.url}>Live demo</a>
            </div>
          </div>
        ))}
      </section>
      <section>
        <h2>Technical skills</h2>
        {Object.entries(skills).map(([category, values]) => (
          <p key={category}>
            <strong>{category}</strong> · {values}
          </p>
        ))}
      </section>
      {(["Education", "Achievements", "Certifications"] as const).map(
        (section) => (
          <section key={section}>
            <h2>{section}</h2>
            <ul>
              {facts[section].map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ),
      )}
    </div>
  );
}
