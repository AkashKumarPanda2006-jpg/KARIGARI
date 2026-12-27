import { useEffect } from "react";

export function useHeritageMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".kg-public");
    if (!root) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover:hover) and (pointer:fine)");
    const events = new AbortController();
    const options = { signal: events.signal };
    const observer =
      window.IntersectionObserver &&
      new IntersectionObserver((entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("kg-entered");
            observer.unobserve(entry.target);
          }
      });
    const selector = ".kg-reveal,.kg-bento-card,h2:has(.kg-word-rise)";
    function watch(node: Element) {
      if (!observer || reduced.matches) return;
      const targets = node.matches(selector) ? [node] : [];
      targets.push(...node.querySelectorAll(selector));
      targets.forEach((element) => {
        if (!element.classList.contains("kg-entered")) observer.observe(element);
      });
    }
    watch(root);
    const changes = new MutationObserver((records) => {
      for (const record of records)
        for (const node of record.addedNodes) if (node instanceof Element) watch(node);
    });
    changes.observe(root, { childList: true, subtree: true });

    let pressed: HTMLElement | null = null;
    let animation: Animation | undefined;
    function press(event: PointerEvent | KeyboardEvent) {
      if (reduced.matches || !(event.target instanceof Element)) return;
      if ("key" in event ? event.repeat || !["Enter", " "].includes(event.key) : event.button !== 0) return;
      const el = event.target.closest<HTMLElement>(
        ".kg-press-cta,.kg-press,button[type=submit],.kg-market main button",
      );
      if (!el || !el.animate || el.matches(":disabled")) return;
      animation?.cancel();
      pressed = el;
      animation = el.animate([{ transform: "none" }, { transform: "translateY(1px) scale(.97)" }], {
        duration: 110,
        fill: "forwards",
        easing: "ease-out",
      });
    }
    function release(event: Event) {
      if (event instanceof KeyboardEvent && !["Enter", " "].includes(event.key)) return;
      if (!pressed) return;
      animation?.cancel();
      animation = pressed.animate(
        [{ transform: "translateY(1px) scale(.97)" }, { transform: "scale(1.02)" }, { transform: "none" }],
        { duration: 240, easing: "ease-out" },
      );
      pressed = null;
    }
    root.addEventListener("pointerdown", press, options);
    root.addEventListener("keydown", press, options);
    for (const type of ["pointerup", "pointercancel", "keyup", "blur"])
      window.addEventListener(type, release, options);
    let current: HTMLElement | null = null;
    function reset() {
      if (!current) return;
      for (const prop of ["--rx", "--ry", "--gx", "--gy"]) current.style.removeProperty(prop);
      current = null;
    }
    root.addEventListener(
      "pointermove",
      (event) => {
        if (reduced.matches || !fine.matches || event.pointerType === "touch") return;
        const card =
          event.target instanceof Element ? event.target.closest<HTMLElement>(".kg-bento-card") : null;
        if (current !== card) reset();
        if (!card) return;
        current = card;
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width,
          y = (event.clientY - rect.top) / rect.height;
        const edge = (v: number) => Math.sign(v) * Math.min(1, v * v) * 6 + "deg";
        card.style.setProperty("--rx", edge(1 - 2 * y));
        card.style.setProperty("--ry", edge(2 * x - 1));
        card.style.setProperty("--gx", x * 100 + "%");
        card.style.setProperty("--gy", y * 100 + "%");
      },
      options,
    );
    root.addEventListener(
      "pointerout",
      (e) => {
        if (current && !current.contains(e.relatedTarget as Node | null)) reset();
      },
      options,
    );
    return () => {
      changes.disconnect();
      observer?.disconnect();
      events.abort();
      animation?.cancel();
      reset();
    };
  }, []);
}
