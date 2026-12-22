import {
  bio,
  sections,
  projects,
  skills,
  github,
  linkedin,
} from "@/data/profile";
import { rankEntries } from "./searchRank";

export const destinations = {
  OPEN_PROJECTS: "Projects",
  OPEN_EXPERIENCE: "Experience",
  OPEN_SKILLS: "Skills",
  OPEN_EDUCATION: "Education",
  OPEN_ACHIEVEMENTS: "Achievements",
  OPEN_CERTIFICATIONS: "Certifications",
  OPEN_COMMUNITY: "Community",
  OPEN_RESUME: "Resume",
  OPEN_ABOUT: "About Me",
  OPEN_CONTACT: "Contact",
} as const;
type Destination = keyof typeof destinations;
export type Action = { code: Destination; project?: string };

export function validateAction(value: unknown): Action | undefined {
  if (!value || typeof value !== "object" || !("code" in value)) return;
  const { code } = value;
  if (typeof code !== "string" || !Object.hasOwn(destinations, code)) return;
  const project = "project" in value ? value.project : undefined;
  if (
    project !== undefined &&
    (code !== "OPEN_PROJECTS" || !projects.some((item) => item.id === project))
  )
    return;
  return {
    code: code as Destination,
    project: typeof project === "string" ? project : undefined,
  };
}

export function actionTarget(action: Action) {
  const safe = validateAction(action);
  if (!safe) return;
  const page =
    safe.code === "OPEN_PROJECTS"
      ? projects.findIndex((item) => item.id === safe.project)
      : undefined;
  return { id: destinations[safe.code], page };
}

export function answer(
  question: string,
  previous = "",
): { text: string; action?: Action } {
  const query = question
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
  const projectQuery = query
    .replace(
      /\b(tell|me|about|explain|show|vijay|what|is|the|project|please|how|does|work|more|details|on)\b/g,
      " ",
    )
    .replace(/[?!.]/g, "")
    .trim();
  const exact = projects.find(
    (project) =>
      query.includes(project.title.toLowerCase()) ||
      query.includes(project.id.replaceAll("-", " ")),
  );
  const followUp = /\b(it|that project|this project|its)\b/.test(query)
    ? projects.find(
        (project) =>
          previous.toLowerCase().includes(project.title.toLowerCase()) ||
          previous.toLowerCase().includes(project.id),
      )
    : undefined;
  const inferred = /timetable|schedul/.test(query)
    ? projects.find((p) => p.id === "chronogen")
    : /agricultur|farm assist/.test(query)
      ? projects.find((p) => p.id === "farmassist")
      : /rate limit|redis|backend project/.test(query)
        ? projects.find((p) => p.id === "flowshield")
        : undefined;
  const project =
    exact ||
    followUp ||
    inferred ||
    (projectQuery
      ? rankEntries(projectQuery, projects, (item) => [item.title, ""])[0]
      : undefined);
  if (/compare|best project|show.*projects|what.*projects/.test(query))
    return {
      text: projects
        .slice(0, 6)
        .map((p) => `- **${p.title}** — ${p.subtitle}`)
        .join("\n"),
      action: { code: "OPEN_PROJECTS" },
    };
  if (project)
    return {
      text: `**${project.title}** — ${project.subtitle}\n\n${project.work}\n\n${project.result}`,
      action: { code: "OPEN_PROJECTS", project: project.id },
    };
  if (/resume|\bcv\b/.test(query))
    return {
      text: "Vijay’s résumé is available as a web page and a downloadable PDF.",
      action: { code: "OPEN_RESUME" },
    };
  if (/github|linkedin|contact|email|reach/.test(query))
    return {
      text: `${sections.Contact[0]}\n\n- [GitHub](${github})\n- [LinkedIn](${linkedin})`,
      action: { code: "OPEN_CONTACT" },
    };
  if (/\b(ai|ml)\b|machine learning/.test(query))
    return {
      text: `${sections.Experience[1]}\n\nVijay built machine learning workflows for FarmAssist and a Student Performance Prediction & Analytics capstone.`,
      action: { code: "OPEN_EXPERIENCE" },
    };
  const intents: [RegExp, Destination][] = [
    [/intern|experience|ibm/, "OPEN_EXPERIENCE"],
    [/education|school|university|degree|college|cgpa/, "OPEN_EDUCATION"],
    [/certif/, "OPEN_CERTIFICATIONS"],
    [/community|monastery/, "OPEN_COMMUNITY"],
    [/dsa|hackathon|achievement|leetcode/, "OPEN_ACHIEVEMENTS"],
    [/skill|technolog|stack|language/, "OPEN_SKILLS"],
    [/projects|portfolio/, "OPEN_PROJECTS"],
    [/about|who is|hire|recruit|career|introduce|^hi$|hello/, "OPEN_ABOUT"],
  ];
  const code =
    intents.find(([match]) => match.test(query))?.[1] ||
    (Object.values(skills).some((group) =>
      group.toLowerCase().split(", ").includes(query.trim()),
    )
      ? "OPEN_SKILLS"
      : undefined);

  if (code === "OPEN_ABOUT") return { text: bio, action: { code } };
  if (code === "OPEN_PROJECTS")
    return {
      text: projects.map((p) => `- **${p.title}** — ${p.subtitle}`).join("\n"),
      action: { code },
    };
  if (code)
    return {
      text: sections[destinations[code]].map((item) => "- " + item).join("\n"),
      action: { code },
    };
  return {
    text: "I can’t confirm that from Vijay’s portfolio. Ask about a project, his skills, internship, education, or contact details.",
  };
}
