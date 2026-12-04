(() => {
  const section = document.querySelector(".testimonials");
  if (!section) return;
  const viewport = section.querySelector(".testimonial-quotes");
  const people = [...section.querySelectorAll("[aria-controls]")];
  const quotes = people.map(person => document.getElementById(person.getAttribute("aria-controls")));
  const toggle = section.querySelector(".rotation-toggle");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = motion.matches;
  let visible = false;
  let current = 0;
  let timer;
  let resize;
  let entrance;

  function schedule() {
    clearTimeout(timer);
    if (paused || !visible || document.hidden) return;
    const words = quotes[current].textContent.trim().split(/\s+/).length;
    timer = setTimeout(() => select((current + 1) % people.length), 2000 + words * 320);
  }

  function select(index) {
    if (index === current) return;
    const startHeight = viewport.getBoundingClientRect().height;
    resize?.cancel();
    entrance?.cancel();
    current = index;
    people.forEach((person, i) => {
      const active = i === index;
      person.className = active ? "active-person" : "other-person";
      person.setAttribute("aria-pressed", String(active));
      quotes[i].setAttribute("aria-hidden", String(!active));
    });

    if (!motion.matches && viewport.animate) {
      const endHeight = viewport.getBoundingClientRect().height;
      const easing = "cubic-bezier(.22, 1, .36, 1)";
      resize = viewport.animate(
        [{ height: `${startHeight}px` }, { height: `${endHeight}px` }],
        { duration: 520, easing }
      );
      entrance = quotes[current].animate(
        [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: 440, easing }
      );
    }
    schedule();
  }

  function setPaused(value) {
    paused = value;
    toggle.dataset.playing = String(!paused);
    toggle.setAttribute("aria-label", paused ? "Play testimonials" : "Pause testimonials");
    schedule();
  }

  people.forEach((person, i) => person.addEventListener("click", () => {
    setPaused(true);
    select(i);
  }));
  toggle.addEventListener("click", () => setPaused(!paused));
  motion.addEventListener("change", () => {
    resize?.cancel();
    entrance?.cancel();
    setPaused(motion.matches);
  });
  document.addEventListener("visibilitychange", schedule);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }, { threshold: .35 }).observe(section);
  setPaused(paused);
})();
