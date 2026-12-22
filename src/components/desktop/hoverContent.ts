const interactive =
  "button, a, input, textarea, select, [role='button'], [role='switch']";

export function hoverText(target: Element) {
  const element =
    target.closest(interactive) ??
    (target instanceof SVGElement
      ? target.closest("svg")?.parentElement
      : target);
  if (!element) return "";
  const label =
    element.getAttribute("aria-label") || element.getAttribute("title");
  if (label) return label;

  if (
    element instanceof HTMLInputElement ||
    element instanceof HTMLTextAreaElement
  ) {
    if (element instanceof HTMLInputElement && element.type === "password")
      return "";
    return element.labels?.[0]?.innerText || element.placeholder;
  }

  const text = element instanceof HTMLElement ? element.innerText.trim() : "";
  return text.length <= 220 ? text.replace(/\s+/g, " ") : "";
}

const swatches = [
  ["Black", 0, 0, 0],
  ["Charcoal", 45, 49, 57],
  ["Slate", 96, 113, 140],
  ["Gray", 143, 145, 151],
  ["Silver", 193, 199, 207],
  ["White", 255, 255, 255],
  ["Ivory", 253, 247, 224],
  ["Sand", 203, 173, 135],
  ["Brown", 126, 73, 47],
  ["Red", 218, 43, 61],
  ["Coral", 244, 112, 99],
  ["Orange", 234, 123, 28],
  ["Gold", 235, 179, 53],
  ["Yellow", 243, 218, 86],
  ["Pink", 234, 148, 187],
  ["Plum", 111, 62, 111],
  ["Purple", 126, 76, 191],
  ["Lavender", 182, 164, 230],
  ["Indigo", 65, 64, 151],
  ["Navy", 30, 45, 88],
  ["Blue", 53, 111, 222],
  ["Sky blue", 123, 190, 246],
  ["Cyan", 65, 203, 224],
  ["Teal", 29, 120, 121],
  ["Mint", 160, 226, 201],
  ["Green", 45, 144, 82],
  ["Lime", 151, 198, 59],
] as const;

const rgb =
  /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/;

function describeColor(cssColor: string) {
  const values = rgb.exec(cssColor);
  if (!values || Number(values[4] ?? 1) === 0) return null;
  const channels = values
    .slice(1, 4)
    .map((channel) => Math.max(0, Math.min(255, Math.round(Number(channel)))));
  const [r, g, b] = channels;
  const distance = (swatch: (typeof swatches)[number]) =>
    2 * (r - swatch[1]) ** 2 +
    4 * (g - swatch[2]) ** 2 +
    3 * (b - swatch[3]) ** 2;
  const closest = swatches.reduce((best, current) =>
    distance(current) < distance(best) ? current : best,
  );
  const hex =
    "#" +
    channels
      .map((channel) => channel.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase();
  const alpha = Number(values[4] ?? 1);
  return {
    cssColor,
    name: closest[0],
    code: alpha < 1 ? `${hex} · ${Math.round(alpha * 100)}%` : hex,
  };
}

export function hoverColor(target: Element, x: number, y: number) {
  const style = getComputedStyle(target);

  if (target instanceof SVGElement) {
    const paint = describeColor(style.fill) ?? describeColor(style.stroke);
    if (paint) return { ...paint, source: "Icon color" };
  }

  // Text rectangles give a more useful answer than the surrounding card when
  // the pointer is over a label. Background colors come from the element stack.
  const range = document.createRange();
  for (const child of target.childNodes) {
    if (child.nodeType !== Node.TEXT_NODE || !child.textContent?.trim())
      continue;
    range.selectNodeContents(child);
    if (
      Array.from(range.getClientRects()).some(
        (rect) =>
          x >= rect.left &&
          x <= rect.right &&
          y >= rect.top &&
          y <= rect.bottom,
      )
    ) {
      const foreground = describeColor(style.color);
      if (foreground) return { ...foreground, source: "Text color" };
    }
  }
  for (
    let element: Element | null = target;
    element;
    element = element.parentElement
  ) {
    const background = describeColor(getComputedStyle(element).backgroundColor);
    if (background) return { ...background, source: "Background color" };
  }
  const foreground = describeColor(style.color);
  return foreground ? { ...foreground, source: "Text color" } : null;
}
