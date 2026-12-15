import { useEffect, type RefObject } from "react";

/** The software keyboard takes at least this much of the visible height. */
const KEYBOARD_MIN_HEIGHT = 120;

// Geometry belongs on the dialog itself, avoiding React updates while the keyboard animates.
export function useBriefViewport(open: boolean, dialog: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    if (!open) return;
    const viewport = window.visualViewport;
    let fullHeight = 0;
    let width = 0;
    let frame = 0;
    // Keep the field being typed in inside its own scroll area instead of letting the page pan.
    const revealField = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const element = dialog.current;
        const field = document.activeElement;
        if (!element?.hasAttribute("data-keyboard") || !(field instanceof HTMLElement) || !element.contains(field)) return;
        if (!field.matches("input, textarea")) return;
        const scroller = field.closest<HTMLElement>(".pb-quiz-content, .pb-brief-contact-fields");
        if (!scroller) return;
        const box = scroller.getBoundingClientRect();
        const target = (field.closest("label") ?? field).getBoundingClientRect();
        scroller.scrollTop += target.top - box.top - Math.max(8, (box.height - target.height) / 2);
      });
    };
    const update = () => {
      const height = viewport?.height ?? window.innerHeight;
      const currentWidth = viewport?.width ?? window.innerWidth;
      if (currentWidth !== width) { width = currentWidth; fullHeight = 0; }
      // Measured before the dialog mounts too, so the height without a keyboard is always known.
      fullHeight = Math.max(fullHeight, height);
      const element = dialog.current;
      if (!element) return;
      element.style.setProperty("--brief-viewport-height", `${height}px`);
      element.style.setProperty("--brief-viewport-top", `${viewport?.offsetTop ?? 0}px`);
      // With the keyboard up the styles drop the decorative strip so the field stays visible.
      const keyboard = fullHeight - height > KEYBOARD_MIN_HEIGHT;
      if (keyboard !== element.hasAttribute("data-keyboard")) element.toggleAttribute("data-keyboard", keyboard);
      if (keyboard) revealField();
    };
    update();
    viewport?.addEventListener("resize", update);
    viewport?.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    document.addEventListener("focusin", update);
    document.addEventListener("input", update);
    return () => {
      cancelAnimationFrame(frame);
      viewport?.removeEventListener("resize", update);
      viewport?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      document.removeEventListener("focusin", update);
      document.removeEventListener("input", update);
      dialog.current?.style.removeProperty("--brief-viewport-height");
      dialog.current?.style.removeProperty("--brief-viewport-top");
      dialog.current?.removeAttribute("data-keyboard");
    };
  }, [open, dialog]);
}
