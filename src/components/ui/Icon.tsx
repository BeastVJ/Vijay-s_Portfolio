import {
  UserRound,
  CodeXml,
  Folder,
  Layers3,
  BriefcaseBusiness,
  GraduationCap,
  Trophy,
  Award,
  Terminal,
  Boxes,
  Github,
  Sparkles,
  FileText,
  Mail,
  Settings,
  LayoutGrid,
  UsersRound,
} from "lucide-react";
import { App, labels } from "@/data/profile";
const icons = [
  UserRound,
  Folder,
  Layers3,
  BriefcaseBusiness,
  GraduationCap,
  Trophy,
  Award,
  Terminal,
  Boxes,
  Github,
  Sparkles,
  FileText,
  Mail,
  Settings,
  LayoutGrid,
  UsersRound,
];
const colors = [
  "#74deff,#1762ee",
  "#fefeff,#edf2ff",
  "#62f7c5,#008c89",
  "#ffbd6c,#d75323",
  "#9891ff,#4b43c6",
  "#ffdd68,#e77a08",
  "#ff97b4,#c33379",
  "#374255,#0b101b",
  "#ee98ff,#7532df",
  "#414858,#11131e",
  "#d18eff,#6754fa",
  "#ff6961,#e52349",
  "#1484ff,#5bd8ff",
  "#bdc9dc,#475769",
  "#ffffff,#e6ebf4",
  "#85ead5,#1a806f",
];
export function Icon({ id, glass = false }: { id: App; glass?: boolean }) {
  const i = labels.indexOf(id),
    Glyph =
      glass && id === "All Apps"
        ? Folder
        : glass && id === "Projects"
          ? CodeXml
          : icons[i];
  const tint =
    id === "Projects"
      ? "#78e0c9"
      : id === "All Apps"
        ? "#a2caff"
        : colors[i].split(",")[0];
  return (
    <span
      aria-hidden
      className={"icon i" + i + (glass ? " glass-icon" : "")}
      style={
        glass
          ? ({ "--icon-tint": tint } as React.CSSProperties)
          : { background: "linear-gradient(175deg," + colors[i] + ")" }
      }
    >
      {i === 14 && !glass ? (
        <span className="mini-grid">
          {[
            "#ef5775",
            "#ffab38",
            "#ffc834",
            "#3ad696",
            "#32b7ff",
            "#077eff",
            "#ae71fc",
            "#6976f0",
            "#8b98ae",
          ].map((c) => (
            <i key={c} style={{ background: c }} />
          ))}
        </span>
      ) : (
        <Glyph size={glass ? "57%" : "65%"} strokeWidth={glass ? 1.65 : 2.1} />
      )}
    </span>
  );
}
