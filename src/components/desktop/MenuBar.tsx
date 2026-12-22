import { useEffect, useRef, useState } from "react";
import { launch, useOS } from "@/stores/windowStore";

const menus = ["Portfolio", "Go", "Window"] as const;
type Menu = (typeof menus)[number];

export default function MenuBar({
  search,
  closePanels,
}: {
  search: () => void;
  closePanels: () => void;
}) {
  const [open, setOpen] = useState<Menu | null>(null);
  const root = useRef<HTMLElement>(null);
  const wins = useOS((state) => state.wins);
  const front = wins.findLast((window) => !window.small);

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target))
        setOpen(null);
    }
    window.addEventListener("pointerdown", outside);
    return () => window.removeEventListener("pointerdown", outside);
  }, [open]);

  function run(action: () => void) {
    setOpen(null);
    action();
  }

  return (
    <nav
      className="menu-shortcuts"
      aria-label="Menu shortcuts"
      ref={root}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          root.current
            ?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')
            ?.focus();
          setOpen(null);
        }
      }}
    >
      {menus.map((menu) => (
        <div className="shell-menu" key={menu}>
          <button
            aria-expanded={open === menu}
            aria-controls={open === menu ? `menu-${menu}` : undefined}
            onClick={() => {
              closePanels();
              setOpen(open === menu ? null : menu);
            }}
          >
            {menu}
          </button>
          {open === menu && (
            <div className="shell-menu-items" id={`menu-${menu}`}>
              {menu === "Portfolio" && (
                <>
                  <button onClick={() => run(() => launch("All Apps"))}>
                    BeastVJ Explorer
                  </button>
                  <button onClick={() => run(() => launch("About Me"))}>
                    About Vijay
                  </button>
                  <button onClick={() => run(() => launch("Resume"))}>
                    Résumé
                  </button>
                  <a href="/recruiter">Recruiter view</a>
                </>
              )}
              {menu === "Go" && (
                <>
                  <button onClick={() => run(() => launch("Projects", -1))}>
                    Projects
                  </button>
                  <button onClick={() => run(() => launch("Experience"))}>
                    Experience
                  </button>
                  <button onClick={() => run(() => launch("Contact"))}>
                    Contact
                  </button>
                  <button onClick={() => run(search)}>
                    Search <kbd>Ctrl / ⌘ K</kbd>
                  </button>
                </>
              )}
              {menu === "Window" && (
                <>
                  <button
                    disabled={!front}
                    onClick={() =>
                      run(() => {
                        if (front)
                          useOS.getState().patch(front.id, { small: true });
                      })
                    }
                  >
                    Minimize active window
                  </button>
                  <button
                    disabled={!front}
                    onClick={() =>
                      run(() => {
                        if (front)
                          useOS.getState().patch(front.id, {
                            mode: front.mode === "max" ? "normal" : "max",
                          });
                      })
                    }
                  >
                    Maximize or restore
                  </button>
                  {!!wins.length && <hr />}
                  {wins.map((window) => (
                    <button
                      key={window.id}
                      onClick={() => run(() => launch(window.id))}
                    >
                      {window.id}
                      {window.small ? " · Minimized" : ""}
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
        </div>
      ))}
    </nav>
  );
}
