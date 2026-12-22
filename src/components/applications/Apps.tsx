import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  email,
  bio,
  name,
  skills,
  projects,
  github,
  linkedin,
  facts,
  community,
} from "@/data/profile";
import { useOS, launch, defaults, Win } from "@/stores/windowStore";
import Resume from "./Resume";
import { Terminal } from "./Interactive";
import { Chat } from "./Chat";
import Explorer from "./Explorer";
import Projects from "./Projects";
const Lab = dynamic(() => import("../playground/Lab"), {
  loading: () => <p className="pad animate-pulse">Loading simulations…</p>,
});
type Repo = {
  name: string;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
};
function GitHub() {
  const [data, set] = useState<{ repos: Repo[]; activity: string[] } | null>();
  useEffect(() => {
    fetch("/api/github")
      .then((r) => (r.ok ? r.json() : null))
      .then(set)
      .catch(() => set(null));
  }, []);
  return (
    <div className="pad">
      <a href={github} target="_blank">
        github.com/BeastVJ ↗
      </a>
      {data === undefined ? (
        <p className="animate-pulse">Loading GitHub…</p>
      ) : !data ? (
        <p>GitHub data is unavailable. Visit the profile above.</p>
      ) : (
        <>
          <h3>Recent public activity</h3>
          {data.activity.length ? (
            data.activity.map((v, i) => <p key={i}>{v}</p>)
          ) : (
            <p>No recent events available.</p>
          )}
          <h3>Primary languages</h3>
          <p>
            {[...new Set(data.repos.map((r) => r.language).filter(Boolean))]
              .map(
                (l) =>
                  l + " × " + data.repos.filter((r) => r.language === l).length,
              )
              .join(" · ")}
          </p>
          <h3>Recently updated repositories</h3>
          {data.repos.map((r) => (
            <div key={r.name}>
              <a href={r.html_url} target="_blank">
                {r.name} · {r.language} · ★ {r.stargazers_count} ·{" "}
                {r.forks_count} forks
              </a>
            </div>
          ))}
        </>
      )}
      <small>From my résumé</small>
      {facts.Achievements.map((a) => (
        <p key={a}>{a}</p>
      ))}
    </div>
  );
}
function Contact() {
  const [status, set] = useState("");
  return (
    <form
      className="pad grid"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        set("Sending…");
        try {
          const r = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.fromEntries(new FormData(form))),
          });
          if (!r.ok) throw Error();
          set("Message accepted for delivery.");
          form.reset();
        } catch {
          set("Message not sent. Please use the email link above.");
        }
      }}
    >
      <h2>Get in touch</h2>
      <div className="row">
        <a href={"mailto:" + email}>{email}</a>
        <a href={linkedin}>LinkedIn</a>
        <a href={github}>GitHub</a>
      </div>
      <input
        required
        name="name"
        placeholder="Your name"
        aria-label="Name"
        maxLength={90}
      />
      <input
        required
        type="email"
        name="email"
        aria-label="Email"
        placeholder="Your email"
      />
      <textarea
        required
        name="message"
        rows={5}
        aria-label="Message"
        placeholder="Message"
        maxLength={2500}
      />
      <button disabled={status === "Sending…"}>Send message</button>
      <p role="status">{status}</p>
    </form>
  );
}
export default function Apps({ win: { id, page } }: { win: Win }) {
  const { prefs, set } = useOS(),
    [skill, select] = useState("");
  if (id === "All Apps") return <Explorer />;
  if (id === "Terminal") return <Terminal />;
  if (id === "Ask Vijay AI") return <Chat />;
  if (id === "Playground") return <Lab page={page ?? 0} />;
  if (id === "GitHub") return <GitHub />;
  if (id === "Contact") return <Contact />;
  if (id === "Projects") return <Projects page={page} />;
  if (id === "Community")
    return (
      <div className="pad">
        <h2>Community</h2>
        {community.map((item) => (
          <section className="blockbox" key={item.title}>
            <h3>{item.title}</h3>
            <small>{item.context}</small>
            <p>{item.summary}</p>
          </section>
        ))}
      </div>
    );
  if (id === "Resume") return <Resume />;
  if (id === "Settings")
    return (
      <div className="pad">
        <h2>Workspace</h2>
        <small>Appearance</small>
        <div className="row">
          <button onClick={() => set({ light: !prefs.light })}>
            Switch to {prefs.light ? "dark" : "light"}
          </button>
          <button onClick={() => set({ still: !prefs.still })}>
            Reduced motion {prefs.still ? "on" : "off"}
          </button>
        </div>
        <small>Wallpaper</small>
        <div className="row">
          {["Kumaon", "Lagoon", "Quiet"].map((w, i) => (
            <button
              key={w}
              className={i === prefs.wall ? "sel" : ""}
              onClick={() => set({ wall: i })}
            >
              {w}
            </button>
          ))}
        </div>
        <label className="row">
          Accent color{" "}
          <input
            type="color"
            className="h-12"
            value={prefs.accent}
            onChange={(e) => set({ accent: e.target.value })}
          />
        </label>
        <button
          onClick={() => {
            set(defaults);
            useOS.setState({ wins: [] });
          }}
        >
          Reset workspace
        </button>
        <p>
          Ctrl / ⌘ K for search · Alt T for terminal · Alt M to minimize · Esc
          to close. Drag a title bar to the top or sides to snap. Click the OS
          logo to return to the desktop.
        </p>
      </div>
    );
  if (id === "Skills") {
    const matched = projects.filter((p) => p.stack.split(", ").includes(skill));
    return (
      <div className="pad">
        <h2>Technical skills</h2>
        {skill && (
          <div className="blockbox row">
            {skill}
            {matched.length
              ? matched.map((p) => (
                  <button
                    key={p.title}
                    onClick={() => launch("Projects", projects.indexOf(p))}
                  >
                    {p.title} ↗
                  </button>
                ))
              : " · No featured project listed for this skill."}
          </div>
        )}
        {Object.entries(skills).map(([k, v]) => (
          <div key={k}>
            <small>{k}</small>
            <div className="row">
              {v.split(", ").map((s) => (
                <button
                  className={s === skill ? "sel" : ""}
                  key={s}
                  onClick={() => select(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (id === "About Me")
    return (
      <div className="pad">
        <span className="icon i0 primary">VJ</span>
        <h2>{name}</h2>
        <h3>Software Engineer · Full-Stack Developer</h3>
        <p>{bio}</p>
        <p>
          I like to start with a real constraint, build a small working system
          and measure how it behaves under load.
        </p>
        <p>{facts.Education[0]}</p>
        <div className="row">
          <button className="primary" onClick={() => launch("Resume")}>
            Resume
          </button>
          <button onClick={() => launch("Contact")}>Contact</button>
          <a href={github}>GitHub ↗</a>
          <a href={linkedin}>LinkedIn ↗</a>
        </div>
      </div>
    );
  return (
    <div className="pad">
      <h2>{id}</h2>
      {id === "Experience" ? (
        <details open className="experience-milestone">
          <summary>{facts.Experience[0]}</summary>
          <p>{facts.Experience[1]}</p>
        </details>
      ) : (
        facts[id].map((v) => (
          <details open key={v}>
            <summary>{v.split(" · ")[0]}</summary>
            <p>
              {v.split(" · ").slice(1).join(" · ") ||
                "Reported in Vijay’s résumé"}
            </p>
          </details>
        ))
      )}
      {id === "Achievements" && (
        <div className="row">
          <a href="https://leetcode.com/u/noob_coder_711/">LeetCode</a>
          <a href="https://www.geeksforgeeks.org/profile/vijay_bisht">
            GeeksforGeeks
          </a>
        </div>
      )}
    </div>
  );
}
