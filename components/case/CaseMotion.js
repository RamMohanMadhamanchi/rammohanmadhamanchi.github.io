"use client";

import { useEffect } from "react";

const clamp = (v) => Math.max(0, Math.min(1, v));

/** Scroll-driven touches for a case study. Without it (no script, reduced motion) the page is simply all visible. */
export function CaseMotion() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const $ = (s) => document.querySelector(s),
      words = [...document.querySelectorAll(".why span")],
      steps = [...document.querySelectorAll(".how li")],
      why = $(".why p"),
      list = $(".how ol"),
      shot = $(".open .shot"),
      open = $(".open"),
      next = $(".next"),
      root = document.documentElement;
    let asked = 0;
    const paint = () => {
      asked = 0;
      const H = innerHeight,
        a = why.getBoundingClientRect(),
        lit = clamp((H * 0.82 - a.top) / (a.height + H * 0.32)) * words.length;
      words.forEach((w, i) => w.classList.toggle("on", i < lit));

      const b = list.getBoundingClientRect(),
        line = H * 0.55;
      list.style.setProperty("--done", clamp((line - b.top) / b.height).toFixed(4));
      steps.forEach((s) => s.classList.toggle("on", s.getBoundingClientRect().top < line - 8));

      const o = clamp(scrollY / open.offsetHeight);
      shot.style.transform = o < 1 ? `translateY(${(o * 14).toFixed(2)}%)` : "";
      const n = next.getBoundingClientRect();
      next.style.setProperty("--in", clamp((H - n.top) / Math.min(H, n.height)).toFixed(3));
    };
    const ask = () => (asked ||= requestAnimationFrame(paint));
    const seen = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            seen.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -12% 0px" },
    );
    document.querySelectorAll(".did li, .got dl > div").forEach((e) => seen.observe(e));
    const carry = () => {
      // the next page opens with this picture, so let it travel there
      shot.style.viewTransitionName = "none";
      next.querySelector("img").style.viewTransitionName = "shot";
    };
    root.classList.add("live");
    paint();
    next.addEventListener("click", carry);
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(asked);
      seen.disconnect();
      root.classList.remove("live");
      next.removeEventListener("click", carry);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
    };
  }, []);
  return null;
}
