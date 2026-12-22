import { useEffect, useRef, useState } from "react";
import { Palette, Type } from "lucide-react";
import { hoverColor, hoverText } from "./hoverContent";

export const hoverModes = ["text", "color", "off"] as const;
export type HoverMode = (typeof hoverModes)[number];

type Point = { x: number; y: number };
type Preview =
  | { kind: "text"; text: string; point: Point }
  | {
      kind: "color";
      color: NonNullable<ReturnType<typeof hoverColor>>;
      point: Point;
    }
  | { kind: "typing"; text: string; bottom: number };

const isApple = () => /Mac|iPhone|iPad|iPod/i.test(navigator.platform);
const typingField = "[data-hover-typing]";

function fieldText(element: Element | null) {
  // Only fields deliberately marked for reading support typing previews.
  if (
    !(
      element instanceof HTMLInputElement ||
      element instanceof HTMLTextAreaElement
    )
  )
    return "";
  if (
    !element.matches(typingField) ||
    !["text", "search", "textarea"].includes(element.type)
  )
    return "";
  return element.value.slice(-240);
}

export default function HoverLens({
  mode,
  typing,
  pinned,
}: {
  mode: HoverMode;
  typing: boolean;
  pinned: boolean;
}) {
  const [preview, setPreview] = useState<Preview | null>(null);
  const lens = useRef<HTMLDivElement>(null);
  const pointer = useRef<Point | null>(null);
  const visible = preview !== null;

  useEffect(() => {
    const modifier = isApple() ? "Meta" : "Control";
    let held = false;
    let keyboardTarget: Element | null = null;
    let frame = 0;

    function refresh() {
      frame = 0;
      if (held || pinned) {
        const text = typing ? fieldText(document.activeElement) : "";
        if (text) {
          const view = window.visualViewport;
          const bottom = view
            ? Math.max(0, innerHeight - view.height - view.offsetTop)
            : 0;
          setPreview({ kind: "typing", text, bottom: bottom + 20 });
          return;
        }
        if (mode !== "off") {
          const cursor = pointer.current;
          const target =
            keyboardTarget ??
            (cursor ? document.elementFromPoint(cursor.x, cursor.y) : null);
          if (
            target?.closest(".desktop") &&
            !target.closest(".hover-lens, .control-panel")
          ) {
            const box = target.getBoundingClientRect();
            const point = keyboardTarget
              ? { x: box.left, y: box.bottom }
              : cursor;
            if (point) {
              if (mode === "color") {
                const color = hoverColor(target, point.x, point.y);
                if (color) {
                  setPreview({ kind: "color", color, point });
                  return;
                }
              } else {
                const text = hoverText(target);
                if (text) {
                  setPreview({ kind: "text", text, point });
                  return;
                }
              }
            }
          }
        }
      }
      setPreview(null);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(refresh);
    }
    function move(event: PointerEvent) {
      if (event.pointerType !== "touch") {
        pointer.current = { x: event.clientX, y: event.clientY };
        keyboardTarget = null;
        if (held || pinned) schedule();
      }
    }
    function leave() {
      pointer.current = null;
      schedule();
    }
    function keyDown(event: KeyboardEvent) {
      if (event.key === modifier) {
        held = true;
        if (!pointer.current) keyboardTarget = document.activeElement;
        schedule();
      }
      if (event.key === "Escape") {
        held = false;
        setPreview(null);
      }
    }
    function keyUp(event: KeyboardEvent) {
      if (event.key === modifier) {
        held = false;
        schedule();
      }
    }
    function loseFocus() {
      held = false;
      keyboardTarget = null;
      pointer.current = null;
      setPreview(null);
    }
    function focus(event: FocusEvent) {
      keyboardTarget = event.target instanceof Element ? event.target : null;
      if (held || pinned) schedule();
    }

    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);
    window.addEventListener("blur", loseFocus);
    document.addEventListener("focusin", focus);
    document.addEventListener("focusout", schedule);
    document.addEventListener("input", schedule);
    window.addEventListener("scroll", schedule, true);
    window.visualViewport?.addEventListener("resize", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
      window.removeEventListener("blur", loseFocus);
      document.removeEventListener("focusin", focus);
      document.removeEventListener("focusout", schedule);
      document.removeEventListener("input", schedule);
      window.removeEventListener("scroll", schedule, true);
      window.visualViewport?.removeEventListener("resize", schedule);
    };
  }, [mode, typing, pinned]);

  useEffect(() => {
    const element = lens.current;
    if (visible && element && typeof element.showPopover === "function") {
      element.showPopover();
      return () => element.hidePopover();
    }
  }, [visible]);

  if (!preview) return null;
  const width = Math.min(preview.kind === "color" ? 268 : 440, innerWidth - 24);
  const point = preview.kind === "typing" ? null : preview.point;
  const above = point && point.y > innerHeight * 0.62;
  const style = point
    ? {
        width,
        left: Math.max(12, Math.min(point.x + 18, innerWidth - width - 12)),
        ...(above
          ? { bottom: innerHeight - point.y + 14 }
          : { top: point.y + 18 }),
      }
    : {
        left: "50%",
        width,
        bottom: preview.kind === "typing" ? preview.bottom : 20,
      };

  return (
    <div
      ref={lens}
      popover="manual"
      aria-hidden="true"
      className={`hover-lens ${preview.kind}`}
      style={style}
    >
      {preview.kind === "color" ? (
        <>
          <span
            className="color-patch"
            style={{ backgroundColor: preview.color.cssColor }}
          />
          <div>
            <small>
              <Palette size={13} /> {preview.color.source}
            </small>
            <strong>{preview.color.name}</strong>
            <code>{preview.color.code}</code>
          </div>
        </>
      ) : (
        <>
          <small>
            <Type size={15} />{" "}
            {preview.kind === "typing" ? "Hover Typing" : "Hover Text"}
          </small>
          <strong>{preview.text}</strong>
        </>
      )}
    </div>
  );
}
