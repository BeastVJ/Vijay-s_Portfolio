import { useEffect, type PointerEvent, type RefObject } from "react";
import {
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  useTransform,
} from "framer-motion";

export function useDockWave(
  dock: RefObject<HTMLElement | null>,
  enabled: boolean,
) {
  const cursor = useMotionValue(0);
  const activity = useMotionValue(0);
  const x = useSpring(cursor, { stiffness: 550, damping: 49, mass: 0.55 });
  const strength = useSpring(activity, {
    stiffness: 375,
    damping: 29,
    mass: 0.7,
  });
  const proximity = useTransform(
    [x, strength],
    ([position, amount]: number[]) => ({ position, amount }),
  );

  useMotionValueEvent(proximity, "change", ({ position, amount }) => {
    const element = dock.current;
    if (!enabled || !element) return;
    const rect = element.getBoundingClientRect();
    const maxGrowth = Math.max(
      0,
      Math.min(
        0.74,
        (Math.min(rect.left, window.innerWidth - rect.right) - 8) / 61,
      ),
    );
    const buttons = Array.from(element.querySelectorAll("button"));
    const measures = buttons.map((button) => {
      const width = button.offsetWidth;
      const distance = Math.abs(button.offsetLeft + width / 2 - position);
      const weight =
        Math.cos((Math.PI / 2) * Math.min(distance / (width * 2.45), 1)) ** 2;
      const growth = weight * Math.max(0, amount) * maxGrowth;
      return { growth, extra: width * growth };
    });
    const spread =
      measures.reduce((sum, measure) => sum + measure.extra, 0) / 2;
    let offset = -spread;
    element.style.setProperty("--dock-spread", `${spread}px`);
    buttons.forEach((button, index) => {
      const { growth, extra } = measures[index];
      button.style.setProperty("--dock-scale", String(1 + growth));
      button.style.setProperty("--dock-shift", `${offset + extra / 2}px`);
      button.style.setProperty("--dock-lift", `${extra / 2 + growth * 9}px`);
      offset += extra;
    });
  });

  useEffect(() => {
    const element = dock.current;
    return () => {
      activity.jump(0);
      strength.jump(0);
      element?.style.removeProperty("--dock-spread");
      element?.querySelectorAll("button").forEach((button) => {
        for (const name of ["--dock-scale", "--dock-shift", "--dock-lift"])
          button.style.removeProperty(name);
      });
    };
  }, [enabled, activity, strength, dock]);

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (!enabled || event.pointerType === "touch") return;
    const position =
      event.clientX - event.currentTarget.getBoundingClientRect().left;
    if (activity.get() === 0 && strength.get() < 0.02) x.jump(position);
    cursor.set(position);
    activity.set(1);
  }

  return { onPointerMove, reset: () => activity.set(0) };
}
