<p align="center">
  <img src="public/icons/android-chrome-192x192.png" width="72" height="72" alt="BeastVJ OS profile icon">
</p>

<h1 align="center">BeastVJ OS</h1>

<p align="center">An interactive developer portfolio by Vijay Singh Bisht.</p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-111827?logo=nextdotjs">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-2563eb?logo=typescript">
  <img alt="Node.js 22" src="https://img.shields.io/badge/Node.js-22-15803d?logo=nodedotjs">
</p>

![Kumaon mountain wallpaper used in BeastVJ OS](public/kumaon-wallpaper.webp)

BeastVJ OS presents my software development, full-stack, and machine learning work through an interactive desktop. Visitors can open project case studies, explore my experience, preview my résumé, or ask a question about my work. The recruiter page gives readers a direct view of the essentials.

## Explore the portfolio

| Open | What you can do |
| --- | --- |
| **BeastVJ Explorer** | Browse projects, experience, skills, education, community work, and tools in a desktop file explorer. |
| **Projects** | Read case studies for ChronoGen, FarmAssist, FlowShield, and my IBM SkillsBuild capstone. Each entry covers the problem, my contribution, architecture, and limitations. |
| **Ask Vijay** | Ask about my skills or projects. The assistant can open relevant apps and uses local portfolio data when Gemini is unavailable. |
| **Résumé** | Read the web version, preview and zoom the PDF, or download the original. |
| **Playground** | Try the rate-limiting, timetable, and agriculture demos. |
| **Accessibility** | Use Hover Text, Hover Color, Hover Typing, and reduced-motion settings. |

### Keyboard and window controls

- Press **Ctrl+K** or **⌘K** to search projects, apps, and profile details. Use the arrow keys and Enter to open a result.
- Double-click a title bar to maximize or restore a window. Click a running app in the dock to minimize or restore it.
- Use **Alt+T** for Terminal and **Alt+M** to minimize the active window.
- Hold **⌘** on Mac or **Ctrl** on Windows and Linux to use the accessibility lens.

## Run locally

You need **Node.js 22.16 or newer in the 22.x series** and npm. From the directory that contains `package.json`, run:

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). On Windows PowerShell, use `npm.cmd` in place of `npm` if execution policy blocks npm's PowerShell shim.

### Optional environment variables

Copy `.env.example` to `.env.local` to configure external services. The portfolio and local Ask Vijay answers work with the defaults.

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Enables Gemini responses in Ask Vijay. Keep this value server-side. |
| `GEMINI_MODEL` | Optional model override for your Gemini account. |
| `RESEND_API_KEY` | Enables the contact form when paired with a verified sender. |
| `CONTACT_FROM` | The verified Resend sender address. |
| `SITE_URL` | Optional canonical origin, such as `https://your-portfolio.vercel.app`. Vercel’s production domain is used when available. |

## How it fits together

| Location | Responsibility |
| --- | --- |
| `src/app` | Next.js routes, recruiter page, API endpoints, and metadata |
| `src/components/desktop` | Desktop shell, dock, menu bar, and accessibility lens |
| `src/components/windows` | An app window’s rendering, drag, resize, and focus controls |
| `src/components/applications` | Explorer, project case studies, terminal, chat, and résumé viewer |
| `src/stores/windowStore.ts` | Zustand store for window state and preferences |
| `src/data/profile.ts` | Portfolio content shared by the desktop, search, and assistant |
| `public` | Desktop wallpaper, icons, project images, and résumé assets |

Ask Vijay streams newline-delimited JSON from `/api/ask-vijay`. The server limits request size and history, and the client validates navigation actions before opening windows. Rate limits are per server instance. A high-traffic deployment should also enforce provider quotas or shared rate limits.

To update your résumé, replace `public/resume.pdf`, render the new preview pages, and update the page list in `src/data/profile.ts`. Browser, Android, and Apple icons are configured in the App Router metadata and web manifest.

## Verify before publishing

```bash
npm run lint
npm run check
npm run build
node --experimental-strip-types --test tests/*.mjs tests/*.cjs
```

The API tests use simulated Gemini responses and check that the local fallback and navigation rules work.

## Publish on Vercel

1. Push the Next.js project to the GitHub repository you want to deploy.
2. Open [Vercel New Project](https://vercel.com/new) and import the repository.
3. Use the **Next.js** framework preset. Leave **Root Directory** at the repository root when it contains `package.json`, or select `beastvj-os` if you added it as a subfolder.
4. Add any provider variables in **Settings → Environment Variables** and select the environments that need them. Leave the variables blank to launch with local Ask Vijay answers and email links.
5. Deploy. Open the production URL and check the home page, `/recruiter`, `/resume.pdf`, and Ask Vijay.

Vercel detects the app’s Next.js build. `package.json` pins Node.js 22.x and `.vercelignore` excludes local environment files and generated output.

Interface inspiration from [Raksha Chahar’s portfolio](https://github.com/rakshachahar/raksha-portfolio). BeastVJ OS uses its own branding, wallpaper, content, and implementation.

