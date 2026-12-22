const requests = new Map<string, number[]>();
export function limited(
  req: Request,
  max: number,
  bucket = new URL(req.url).pathname,
) {
  const now = Date.now(),
    ip =
      req.headers.get("x-real-ip") ||
      req.headers.get("x-forwarded-for")?.split(",")[0] ||
      "local";
  const key = bucket + ":" + ip;
  if (requests.size > 5000)
    for (const [k, a] of requests)
      if (a.at(-1)! < now - 60000) requests.delete(k);
  const recent = (requests.get(key) || []).filter((t) => now - t < 60000);
  if (recent.length >= max || requests.size > 10000) return true;
  requests.set(key, [...recent, now]);
  return false;
}

export async function readLimitedJson(
  request: Request,
  maxBytes: number,
): Promise<unknown> {
  if (Number(request.headers.get("content-length")) > maxBytes || !request.body)
    return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let total = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } catch {
    return null;
  }
}
