import { PAGES } from "@/config/pages";

export interface CardLabelElementMap {
  [slug: string]: HTMLDivElement | null;
}

export const cardLabelRefs: CardLabelElementMap = Object.fromEntries(
  PAGES.map((p) => [p.slug, null])
);

export function updateCardLabelDOM(
  slug: string,
  screenX: number,
  screenY: number,
  scale: number,
  opacity: number
) {
  const el = cardLabelRefs[slug];
  if (!el) return;
  if (opacity <= 0.01) {
    el.style.opacity = "0";
    el.style.visibility = "hidden";
    return;
  }
  el.style.visibility = "visible";
  el.style.opacity = opacity.toFixed(3);
  el.style.transform = `translate3d(${screenX.toFixed(1)}px, ${screenY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
}
