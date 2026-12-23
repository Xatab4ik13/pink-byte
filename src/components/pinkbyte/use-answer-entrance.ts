import { useEffect, useRef } from "react";

/** Defer the initially open answer's animation until the reader reaches it.
 * No-JS, reduced motion and the server all keep the answer readable. */
export function useAnswerEntrance<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const answer = ref.current;
    if (
      !answer ||
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
      answer.getBoundingClientRect().top < window.innerHeight
    )
      return;
    answer.dataset["waitForView"] = "";
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      delete answer.dataset["waitForView"];
      observer.disconnect();
    });
    observer.observe(answer);
    return () => {
      observer.disconnect();
      delete answer.dataset["waitForView"];
    };
  }, []);
  return ref;
}
