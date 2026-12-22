import type {} from "next";
export async function GET() {
  async function load(path: string) {
    const r = await fetch("https://api.github.com/users/BeastVJ/" + path, {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(6500),
    });
    if (!r.ok) throw Error();
    return r.json();
  }
  try {
    const [repos, events] = await Promise.all([
      load("repos?sort=updated&per_page=50"),
      load("events/public?per_page=5").catch(() => []),
    ]);
    return Response.json({
      repos,
      activity: events.map(
        (e: { type: string; repo: { name: string }; created_at: string }) =>
          e.created_at.slice(0, 10) +
          " · " +
          e.type.replace("Event", "") +
          " · " +
          e.repo.name,
      ),
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
