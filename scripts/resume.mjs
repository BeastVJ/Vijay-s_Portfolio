import {
  name,
  email,
  github,
  linkedin,
  facts,
  skills,
  projects,
} from "../src/data/profile.ts";
import { mkdirSync, writeFileSync } from "node:fs";
let y = 800,
  stream = "";
function line(text, size = 10, bold = false) {
  const s = text
    .replace(/[–—]/g, "-")
    .replaceAll("·", "|")
    .replaceAll("’", "'")
    .replace(/[()\\]/g, "\\$&");
  stream +=
    "BT /F" +
    (bold ? 2 : 1) +
    " " +
    size +
    " Tf " +
    (bold ? "0.12 0.2 0.49" : "0.11 0.15 0.23") +
    " rg 42 " +
    y +
    " Td (" +
    s +
    ") Tj ET\n";
  y -= size + 7;
}
function wrap(text) {
  let row = "";
  for (const word of text.split(" ")) {
    if (row.length + word.length > 105) {
      line(row);
      row = "";
    }
    row += word + " ";
  }
  line(row);
}
function heading(s) {
  y -= 11;
  line(s.toUpperCase(), 12, true);
}
line(name, 24, true);
line("Software Engineer   /   Full-Stack Developer", 13);
line([email, github, linkedin].join("   |   "), 9);
heading("Education");
facts.Education.forEach((v) => line(v, 9.5));
heading("Internship");
line(facts.Experience[0], 10, true);
wrap(facts.Experience[1]);
heading("Selected projects");
for (const p of projects) {
  line(p.title + "  /  " + p.subtitle + "  /  " + p.date, 10, true);
  wrap(p.work + " " + p.result);
  line(p.repo + "   |   " + p.url, 8.5);
  y -= 5;
}
heading("Technical skills");
for (const [key, v] of Object.entries(skills)) line(key + "  /  " + v, 9.5);
heading("Achievements and certifications");
facts.Achievements.forEach((v) => line(v, 9.5));
line(facts.Certifications.join("  |  "), 9);
if (y < 15) throw Error("Resume overflow " + y);
const objects = [
  "<< /Type /Catalog /Pages 2 0 R >>",
  "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
  "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>",
  "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
  "<< /Length " + stream.length + " >>\nstream\n" + stream + "endstream",
];
let pdf = "%PDF-1.4\n",
  xref = "xref\n0 7\n0000000000 65535 f \n";
objects.forEach((v, i) => {
  xref += String(pdf.length).padStart(10, "0") + " 00000 n \n";
  pdf += i + 1 + " 0 obj\n" + v + "\nendobj\n";
});
mkdirSync("public", { recursive: true });
writeFileSync(
  "public/resume.pdf",
  pdf +
    xref +
    "trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n" +
    pdf.length +
    "\n%%EOF",
  "latin1",
);
