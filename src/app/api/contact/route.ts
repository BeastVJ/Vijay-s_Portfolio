import { z } from "zod";
import { limited, readLimitedJson } from "@/lib/guard";
import { email } from "@/data/profile";
export async function POST(req: Request) {
  if (limited(req, 4)) return new Response(null, { status: 429 });
  const input = z
    .object({
      name: z.string().trim().min(1).max(90),
      email: z.email(),
      message: z.string().trim().min(1).max(2500),
    })
    .safeParse(await readLimitedJson(req, 12000));
  if (!input.success) return new Response(null, { status: 400 });
  const { RESEND_API_KEY, CONTACT_FROM } = process.env;
  if (!RESEND_API_KEY || !CONTACT_FROM)
    return new Response(null, { status: 503 });
  const data = input.data;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(9000),
    headers: {
      Authorization: "Bearer " + RESEND_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: CONTACT_FROM,
      to: [email],
      reply_to: data.email,
      subject: "BeastVJ OS enquiry",
      text: data.name + "\n" + data.email + "\n\n" + data.message,
    }),
  }).catch(() => null);
  return new Response(null, { status: res?.ok ? 204 : 502 });
}
