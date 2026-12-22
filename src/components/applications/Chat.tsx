import { Fragment, useEffect, useRef, useState } from "react";
import { ArrowUp, Copy, RotateCcw, Sparkles, Square } from "lucide-react";
import {
  answer,
  actionTarget,
  validateAction,
  type Action,
} from "@/lib/assistant";
import { projects } from "@/data/profile";
import { launch } from "@/stores/windowStore";

type Message = {
  question: string;
  text: string;
  source: string;
  action?: Action;
  status?: string;
};
const questions = [
  "Explain ChronoGen",
  "What machine learning work has Vijay done?",
  "Show Vijay’s résumé",
  "How can I contact Vijay?",
];

function inline(value: string) {
  // React escapes text. Only secure links present in local portfolio answers are clickable.
  return value
    .split(/(\*\*[^*]+\*\*|\[[^\]]+\]\(https:\/\/[^\s)]+\)|`[^`]+`)/g)
    .map((part, index) => {
      if (part.startsWith("**") && part.endsWith("**"))
        return <strong key={index}>{part.slice(2, -2)}</strong>;
      if (part.startsWith("`") && part.endsWith("`"))
        return <code key={index}>{part.slice(1, -1)}</code>;
      const link = /^\[([^\]]+)\]\((https:\/\/[^\s)]+)\)$/.exec(part);
      if (
        link &&
        [
          "https://github.com/BeastVJ",
          "https://www.linkedin.com/in/beastvijay/",
        ].includes(link[2])
      ) {
        return (
          <a key={index} href={link[2]} target="_blank" rel="noreferrer">
            {link[1]}
          </a>
        );
      }
      return <Fragment key={index}>{part}</Fragment>;
    });
}

function Markdown({ text }: { text: string }) {
  const blocks: { kind: "list" | "paragraph"; lines: string[] }[] = [];
  for (const raw of text.split("\n")) {
    if (!raw.trim()) continue;
    const bullet = /^\s*[-*]\s+/.test(raw);
    const kind = bullet ? "list" : "paragraph";
    const value = raw.replace(/^\s*(?:[-*]|#{1,6})\s+/, "");
    const previous = blocks.at(-1);
    if (bullet && previous?.kind === "list") previous.lines.push(value);
    else blocks.push({ kind, lines: [value] });
  }
  return (
    <div className="chat-markdown">
      {blocks.map((block, i) =>
        block.kind === "list" ? (
          <ul key={i}>
            {block.lines.map((value, n) => (
              <li key={n}>{inline(value)}</li>
            ))}
          </ul>
        ) : (
          <p key={i}>{inline(block.lines[0])}</p>
        ),
      )}
    </div>
  );
}

export function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  const request = useRef<AbortController | null>(null);
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => () => request.current?.abort(), []);

  async function send(prompt: string, retry = false) {
    prompt = prompt.trim();
    if (!prompt || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    const history = retry ? messages.slice(0, -1) : messages;
    const local = answer(prompt, history.at(-1)?.question);
    const message: Message = { question: prompt, text: "", source: "" };
    function show(update: Partial<Message>) {
      Object.assign(message, update);
      setMessages([...history, { ...message }]);
    }

    setBusy(true);
    setQuestion("");
    show({});
    const shouldScroll = () => {
      const element = log.current;
      if (
        element &&
        element.scrollHeight - element.clientHeight - element.scrollTop < 170
      ) {
        requestAnimationFrame(() =>
          element.scrollTo({ top: element.scrollHeight }),
        );
      }
    };
    try {
      const response = await fetch("/api/ask-vijay", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: prompt,
          history: history
            .filter((m) => m.text)
            .slice(-4)
            .flatMap((m) => [
              { role: "user", text: m.question },
              { role: "model", text: m.text.slice(0, 1400) },
            ]),
        }),
      });
      if (!response.ok || !response.body) {
        show({
          ...local,
          source: "Local portfolio",
          status:
            response.status === 429
              ? "Live requests are temporarily limited."
              : "Live service unavailable.",
        });
        return;
      }
      const reader = response.body
        .pipeThrough(new TextDecoderStream())
        .getReader();
      let buffer = "";
      const consume = (raw: string) => {
        if (!raw.trim()) return;
        const event = JSON.parse(raw);
        show({
          text:
            message.text + (typeof event.text === "string" ? event.text : ""),
          source:
            typeof event.source === "string" ? event.source : message.source,
          action: validateAction(event.action) || message.action,
          status:
            typeof event.error === "string" ? event.error : message.status,
        });
        shouldScroll();
      };

      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        const records = (buffer + chunk.value).split("\n");
        buffer = records.pop() || "";
        records.forEach(consume);
      }
      if (buffer) consume(buffer);
      if (!message.text) show({ ...local, source: "Local portfolio" });
    } catch {
      if (controller.signal.aborted) show({ status: "Response stopped." });
      else if (message.text)
        show({ status: "The response was interrupted. Retry to restart it." });
      else
        show({
          ...local,
          source: "Local portfolio",
          status: "Live service unavailable.",
        });
    } finally {
      request.current = null;
      setBusy(false);
      shouldScroll();
    }
  }

  return (
    <section className="ask-vijay">
      <header className="chat-heading">
        <Sparkles size={21} />
        <div>
          <h2>Ask Vijay</h2>
          <p>Projects, skills, and experience</p>
        </div>
        <button
          type="button"
          disabled={busy || !messages.length}
          onClick={() => {
            setMessages([]);
            setCopyStatus("");
          }}
        >
          New chat
        </button>
      </header>
      <div ref={log} className="chat-log" aria-label="Conversation">
        {!messages.length && (
          <div className="chat-prompts">
            {questions.map((prompt) => (
              <button key={prompt} onClick={() => void send(prompt)}>
                {prompt}
              </button>
            ))}
          </div>
        )}
        {messages.map((message, index) => {
          const target = message.action && actionTarget(message.action);
          const latest = index === messages.length - 1;
          return (
            <div className="chat-turn" key={index}>
              <p className="chat-question">{message.question}</p>
              <div className="chat-answer">
                {message.source && <small>{message.source}</small>}
                {message.text && <Markdown text={message.text} />}
                {busy && latest && !message.text && (
                  <p role="status">Thinking…</p>
                )}
                {message.status && (
                  <p className="chat-status" role="status">
                    {message.status}
                  </p>
                )}
                <div className="chat-actions">
                  {target && (
                    <button onClick={() => launch(target.id, target.page)}>
                      Open {projects[target.page ?? -1]?.title || target.id}
                    </button>
                  )}
                  {message.text && (
                    <button
                      aria-label="Copy response"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(message.text);
                          setCopyStatus(`Copied response ${index + 1}`);
                        } catch {
                          setCopyStatus("Clipboard unavailable");
                        }
                      }}
                    >
                      <Copy size={15} /> Copy
                    </button>
                  )}
                  {latest && !busy && (
                    <button onClick={() => void send(message.question, true)}>
                      <RotateCcw size={15} /> Retry
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {copyStatus && (
          <p className="chat-status" role="status">
            {copyStatus}
          </p>
        )}
      </div>
      <form
        className="chat-form"
        onSubmit={(event) => {
          event.preventDefault();
          void send(question);
        }}
      >
        <input
          data-hover-typing
          aria-label="Question"
          placeholder="Ask about Vijay…"
          maxLength={700}
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
        />
        {busy ? (
          <button
            type="button"
            onClick={() => request.current?.abort()}
            aria-label="Stop response"
          >
            <Square size={17} /> Stop
          </button>
        ) : (
          <button
            type="submit"
            disabled={!question.trim()}
            aria-label="Send question"
          >
            <ArrowUp size={18} /> Send
          </button>
        )}
      </form>
    </section>
  );
}
