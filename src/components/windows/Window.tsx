import { useEffect, useRef, PointerEvent, ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Minus, X, Maximize2 } from "lucide-react";
import { useOS, Win, fit, bounds } from "@/stores/windowStore";
import { Icon } from "../ui/Icon";
export default function Window({
  win,
  active,
  children,
}: {
  win: Win;
  active: boolean;
  children: ReactNode;
}) {
  const { id, x, y, w, h, mode, small } = win,
    { patch, close, focus } = useOS();
  const title =
    id === "All Apps"
      ? "BeastVJ Explorer"
      : id === "Ask Vijay AI"
        ? "Ask Vijay"
        : id;
  const reduce = useReducedMotion();
  const still = useOS((s) => s.prefs.still) || reduce;
  const ref = useRef<HTMLElement>(null);
  const toggle = () =>
    patch(id, { mode: mode === "normal" ? "max" : "normal" });
  useEffect(() => {
    if (active && !ref.current?.contains(document.activeElement))
      ref.current?.focus({ preventScroll: true });
  }, [active]);
  function start(e: PointerEvent, resize = false) {
    if (
      innerWidth <= 740 ||
      mode !== "normal" ||
      e.button ||
      (e.target as Element).closest("button")
    )
      return;
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    el.onpointermove = (m) => {
      const dx = m.clientX - e.clientX,
        dy = m.clientY - e.clientY;
      patch(
        id,
        fit(
          resize
            ? {
                x,
                y,
                w: Math.min(innerWidth - x, w + dx),
                h: Math.min(bounds().h - y, h + dy),
              }
            : { w, h, x: x + dx, y: y + dy },
        ),
      );
    };
    el.onlostpointercapture = () => {
      el.onpointermove = null;
    };
    el.onpointerup = (m) => {
      if (!resize)
        patch(id, {
          mode:
            m.clientY < 48
              ? "max"
              : m.clientX < 14
                ? "left"
                : m.clientX > innerWidth - 14
                  ? "right"
                  : "normal",
        });
    };
  }
  return (
    <motion.section
      role="dialog"
      aria-label={title}
      ref={ref}
      tabIndex={-1}
      initial={still ? false : { opacity: 0, scale: 0.9, y: 22 }}
      animate={
        small
          ? { opacity: 0, scale: 0.82, y: 44 }
          : { opacity: 1, scale: 1, y: 0 }
      }
      exit={{
        opacity: 0,
        scale: 0.94,
        y: 14,
        transition: { duration: still ? 0 : 0.16 },
      }}
      transition={
        still
          ? { duration: 0 }
          : {
              type: "spring",
              stiffness: 420,
              damping: 36,
              mass: 0.88,
              opacity: { duration: 0.15 },
            }
      }
      inert={small}
      aria-hidden={small}
      className={"win " + mode + (active ? " active" : "")}
      style={{
        left: x,
        top: y,
        width: w,
        height: h,
        display: "flex",
        pointerEvents: small ? "none" : "auto",
        visibility: small && still ? "hidden" : "visible",
      }}
      onPointerDownCapture={() => focus(id)}
    >
      <header onPointerDown={(e) => start(e)} onDoubleClick={toggle}>
        <div
          className="window-controls"
          onPointerDown={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
        >
          {[X, Minus, Maximize2].map((G, i) => (
            <button
              key={i}
              className={["close", "minimize", "zoom"][i]}
              aria-label={["Close", "Minimize", "Maximize or restore"][i]}
              onClick={() =>
                i === 0
                  ? close(id)
                  : i === 1
                    ? patch(id, { small: true })
                    : toggle()
              }
            >
              <G size={16} />
            </button>
          ))}
        </div>
        <Icon id={id} />
        <span className="window-title">{title}</span>
      </header>
      <div className="body">{children}</div>
      {mode === "normal" && (
        <span className="resize" onPointerDown={(e) => start(e, true)} />
      )}
    </motion.section>
  );
}
