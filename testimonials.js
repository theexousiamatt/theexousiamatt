(() => {
  const section = document.querySelector(".testimonials");
  if (!section) return;
  const people = [...section.querySelectorAll("[aria-controls]")];
  const quotes = people.map(person => document.getElementById(person.getAttribute("aria-controls")));
  const toggle = section.querySelector(".rotation-toggle");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = motion.matches;
  let visible = false;
  let current = 0;
  let timer;

  function schedule() {
    clearTimeout(timer);
    if (paused || !visible || document.hidden) return;
    const words = quotes[current].textContent.trim().split(/\s+/).length;
    timer = setTimeout(() => select((current + 1) % people.length), 2000 + words * 320);
  }

  function select(index) {
    current = index;
    people.forEach((person, i) => {
      const active = i === index;
      person.className = active ? "active-person" : "other-person";
      person.setAttribute("aria-pressed", String(active));
      quotes[i].setAttribute("aria-hidden", String(!active));
    });
    schedule();
  }

  function setPaused(value) {
    paused = value;
    toggle.textContent = paused ? "▶" : "Ⅱ";
    toggle.setAttribute("aria-label", paused ? "Play testimonials" : "Pause testimonials");
    schedule();
  }

  people.forEach((person, i) => person.addEventListener("click", () => {
    setPaused(true);
    select(i);
  }));
  toggle.addEventListener("click", () => setPaused(!paused));
  motion.addEventListener("change", () => setPaused(motion.matches));
  document.addEventListener("visibilitychange", schedule);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }, { threshold: .35 }).observe(section);
  setPaused(paused);
})();
