import { useState, useEffect } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { projects } from "@/data/profile";
import { launch } from "@/stores/windowStore";
import { modes, simulate, plan } from "@/lib/simulation";
function Controls({
  values,
  set,
  labels,
  max,
}: {
  values: number[];
  set: (v: number[]) => void;
  labels: string[];
  max: number[];
}) {
  return (
    <div className="cards">
      {labels.map((l, i) => (
        <label key={l}>
          {l} · {values[i]}
          <input
            className="w-full"
            type="range"
            min="1"
            max={max[i]}
            value={values[i]}
            onChange={(e) =>
              set(values.map((v, j) => (j === i ? +e.target.value : v)))
            }
          />
        </label>
      ))}
    </div>
  );
}
function Flow() {
  const [mode, pick] = useState(modes[0]),
    [v, set] = useState([30, 3, 45, 50]),
    [tick, to] = useState(0),
    [run, start] = useState(false),
    [node, select] = useState(1);
  useEffect(() => {
    if (!run) return;
    const t = setInterval(() => to((n) => (n + 1) % 60), 1000);
    return () => clearInterval(t);
  }, [run]);
  const data = simulate(mode, v[0], v[1], v[2], v[3]),
    now = data[tick];
  return (
    <div className="pad">
      <p>
        Simulated traffic · 60-second cycle · independent of résumé benchmarks
      </p>
      <div className="row">
        <select
          aria-label="Algorithm"
          value={mode}
          onChange={(e) => {
            pick(e.target.value);
            to(0);
          }}
        >
          {modes.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <button onClick={() => start(!run)}>{run ? "Pause" : "Run"}</button>
        <button
          onClick={() => {
            start(false);
            to(0);
          }}
        >
          Reset
        </button>
      </div>
      <Controls
        labels={[
          "Requests / sec",
          "Window (sec)",
          "Bucket capacity",
          "Limit / window",
        ]}
        max={[150, 10, 200, 200]}
        values={v}
        set={(a) => {
          set(a);
          to(0);
        }}
      />
      <div className="row">
        <strong>Second {tick + 1}</strong>
        <span className="text-teal-400">{now.accepted} accepted</span>
        <span className="text-rose-400">{now.rejected} HTTP 429</span>
        {
          ["Tokens", "Count", "Weighted count", "Log entries", "Queued"][
            modes.indexOf(mode)
          ]
        }{" "}
        · {now.state}
      </div>
      <div style={{ height: 160 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data.slice(Math.max(0, tick - 19), tick + 1)}>
            <XAxis dataKey="time" />
            <YAxis width={40} />
            <Tooltip contentStyle={{ background: "#12172a" }} />
            {["accepted", "rejected"].map((key, i) => (
              <Line
                key={key}
                type="stepAfter"
                strokeWidth={2}
                isAnimationActive={false}
                dataKey={key}
                stroke={i ? "#fb7185" : "#2dd4bf"}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <small>Explore the request path</small>
      <div className="row">
        {projects[0].path.map((s, i) => (
          <button
            key={s}
            className={node === i ? "sel" : ""}
            onClick={() => select(i)}
          >
            {i ? "→ " : ""}
            {s}
          </button>
        ))}
      </div>
      <p>
        {
          [
            "Requests arrive evenly throughout each simulated second.",
            mode +
              " decides whether each request fits the limit. Capacity only affects bucket algorithms.",
            "The real project uses Redis Lua scripts. This simulation uses local counters and timestamps.",
            "Allowed requests proceed. Rejected requests receive HTTP 429.",
          ][node]
        }
      </p>
    </div>
  );
}
function Chrono() {
  const [v, set] = useState([3, 8, 2, 4]),
    [ready, make] = useState(false);
  const { rows, progress } = plan(v[0], v[1], v[2], v[3]);
  return (
    <div className="pad">
      <p>
        Sample classes start in the same room and time slot. A greedy search
        moves each lesson to minimize teacher and room conflicts.
      </p>
      <Controls
        values={v}
        set={(a) => {
          set(a);
          make(false);
        }}
        labels={["Teachers", "Subjects", "Rooms", "Time slots"]}
        max={[8, 16, 6, 8]}
      />
      <button className="primary" onClick={() => make(!ready)}>
        {ready ? "Show initial schedule" : "Optimize schedule"}
      </button>
      <h3>
        Conflicting pairs · {progress[0]} {ready ? " → " + progress.at(-1) : ""}
      </h3>
      {ready && <p>After each move · {progress.slice(1).join(" → ")}</p>}
      <table className="w-full text-left">
        <thead>
          <tr>
            <th>Subject</th>
            <th>Teacher</th>
            <th>Room</th>
            <th>Slot</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.subject}>
              <td>{r.subject + 1}</td>
              <td>{r.teacher + 1}</td>
              <td>{ready ? r.room + 1 : 1}</td>
              <td>{ready ? r.slot + 1 : 1}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Farm() {
  const [v, set] = useState([26, 70, 65]);
  return (
    <div className="pad">
      <h3>Sample crop recommendations</h3>
      <p>
        Illustrative rules and sample data only. No trained model or field
        advice.
      </p>
      <Controls
        values={v}
        set={set}
        labels={["Temperature °C", "Moisture %", "Soil pH × 10"]}
        max={[45, 100, 100]}
      />
      <div className="blockbox">
        <small>Sample output</small>
        <h2>
          {v[2] < 45 || v[2] > 85
            ? "Outside sample range"
            : v[0] < 20
              ? "Wheat"
              : v[1] > 60
                ? "Rice"
                : "Millet"}
        </h2>
      </div>
      <details open>
        <summary>How the example works</summary>
        <p>
          Convert pH to {v[2] / 10}. For pH 4.5 to 8.5 the example selects wheat
          below 20 °C, then rice above 60% moisture, otherwise millet. A real ML
          workflow would validate inputs, transform features, run a trained
          model and check predictions against field data.
        </p>
      </details>
    </div>
  );
}
export default function Lab({ page }: { page: number }) {
  return (
    <>
      <div className="pad row">
        {projects.map((p, i) => (
          <button
            key={p.title}
            style={{ margin: 0 }}
            className={page === i ? "sel" : ""}
            onClick={() => launch("Playground", i)}
          >
            {p.title}
          </button>
        ))}
      </div>
      {page === 0 ? <Flow /> : page === 1 ? <Chrono /> : <Farm />}
    </>
  );
}
