import Link from "next/link";
import { name, bio, email, github, linkedin } from "@/data/profile";
import ResumeContent from "@/components/applications/ResumeContent";

export default function Recruiter() {
  return (
    <article>
      <Link href="/">← BeastVJ OS</Link>
      <h1>{name}</h1>
      <h3>Software Engineer · Full-Stack Developer</h3>
      <p>{bio}</p>
      <div className="row">
        <a
          className="primary"
          href="/resume.pdf"
          download="Vijay-Singh-Bisht.pdf"
        >
          Download résumé
        </a>
        <a href={`mailto:${email}`}>{email}</a>
        <a href={github}>GitHub</a>
        <a href={linkedin}>LinkedIn</a>
      </div>
      <ResumeContent />
    </article>
  );
}
