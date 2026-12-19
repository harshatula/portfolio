import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

export default function CustomCursor() {
  const [isFinePointer, setIsFinePointer] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [ringBox, setRingBox] = useState({ width: 18, height: 18, radius: 999 });

  const hoveredElRef = useRef<HTMLElement | null>(null);
  const hoveredRectRef = useRef<DOMRect | null>(null);

  // Compositor-only transform springs (no per-frame width/height/borderRadius paint jank!)
  const ringSpringConfig = { stiffness: 900, damping: 55, mass: 0.2 };
  const dotX = useMotionValue(-100);
  const dotY = useMotionValue(-100);
  const ringTargetX = useMotionValue(-100);
  const ringTargetY = useMotionValue(-100);
  const ringX = useSpring(ringTargetX, ringSpringConfig);
  const ringY = useSpring(ringTargetY, ringSpringConfig);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    setIsFinePointer(mediaQuery.matches);
    const listener = (e: MediaQueryListEvent) => setIsFinePointer(e.matches);
    mediaQuery.addEventListener("change", listener);
    return () => mediaQuery.removeEventListener("change", listener);
  }, []);

  useEffect(() => {
    if (!isFinePointer) return;

    const resetHover = () => {
      hoveredElRef.current = null;
      hoveredRectRef.current = null;
      setIsHovered(false);
      setRingBox({ width: 18, height: 18, radius: 999 });
    };

    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const interactive = target?.closest(
        "button, a, select, textarea, [role='button'], .cursor-pointer, [data-interactive]"
      ) as HTMLElement | null;

      if (interactive && interactive !== hoveredElRef.current) {
        hoveredElRef.current = interactive;
        const rect = interactive.getBoundingClientRect();
        hoveredRectRef.current = rect;
        const rawRadius = parseFloat(window.getComputedStyle(interactive).borderRadius);
        const radius = Number.isNaN(rawRadius) || rawRadius === 0 ? 6 : rawRadius + 6;
        setIsHovered(true);
        setRingBox({ width: Math.round(rect.width + 10), height: Math.round(rect.height + 10), radius });
      }
    };

    const onMouseOut = (e: MouseEvent) => {
      const related = e.relatedTarget as HTMLElement | null;
      const nextInteractive = related?.closest(
        "button, a, select, textarea, [role='button'], .cursor-pointer, [data-interactive]"
      );
      if (!nextInteractive && hoveredElRef.current) {
        resetHover();
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      dotX.set(e.clientX);
      dotY.set(e.clientY);

      const hovered = hoveredElRef.current;
      if (hovered && !hovered.isConnected) {
        resetHover();
        ringTargetX.set(e.clientX);
        ringTargetY.set(e.clientY);
        return;
      }

      if (hovered) {
        const rect = hoveredRectRef.current || hovered.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        ringTargetX.set(centerX + (e.clientX - centerX) * 0.14);
        ringTargetY.set(centerY + (e.clientY - centerY) * 0.14);
      } else {
        ringTargetX.set(e.clientX);
        ringTargetY.set(e.clientY);
      }
    };

    const onMouseDown = () => setIsClicked(true);
    const onMouseUp = () => setIsClicked(false);
    const onClick = () => {
      window.setTimeout(() => {
        if (hoveredElRef.current && !hoveredElRef.current.isConnected) resetHover();
      }, 240);
    };

    window.addEventListener("mouseover", onMouseOver, { passive: true });
    window.addEventListener("mouseout", onMouseOut, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mousedown", onMouseDown, { passive: true });
    window.addEventListener("mouseup", onMouseUp, { passive: true });
    window.addEventListener("click", onClick, { passive: true });
    window.addEventListener("scroll", resetHover, { capture: true, passive: true });
    document.addEventListener("mouseleave", resetHover);

    return () => {
      window.removeEventListener("mouseover", onMouseOver);
      window.removeEventListener("mouseout", onMouseOut);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("click", onClick);
      window.removeEventListener("scroll", resetHover, true);
      document.removeEventListener("mouseleave", resetHover);
    };
  }, [isFinePointer, dotX, dotY, ringTargetX, ringTargetY]);

  if (!isFinePointer) return null;

  return (
    <>
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9999] border will-change-transform transition-[width,height,border-radius,border-color,background-color] duration-150 ease-out"
        style={{
          x: ringX,
          y: ringY,
          width: ringBox.width,
          height: ringBox.height,
          borderRadius: ringBox.radius,
          translateX: "-50%",
          translateY: "-50%",
          borderColor: isHovered ? "rgba(59, 130, 246, 0.45)" : "rgba(255, 255, 255, 0.22)",
          backgroundColor: isHovered ? "rgba(59, 130, 246, 0.04)" : "transparent",
          scale: isClicked ? 0.92 : 1,
        }}
      />

      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[10000] rounded-full bg-blue-400 will-change-transform"
        style={{
          x: dotX,
          y: dotY,
          width: 5,
          height: 5,
          translateX: "-50%",
          translateY: "-50%",
          scale: isClicked ? 0.65 : isHovered ? 0.45 : 1,
          opacity: 0.95,
        }}
      />
    </>
  );
}
