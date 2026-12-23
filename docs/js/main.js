(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const loader = document.querySelector(".loader");
  const nav = document.querySelector(".nav");
  const toggle = document.querySelector(".menu-toggle");
  const year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  const hideLoader = () => {
    if (!loader) return;
    loader.style.display = "none";
  };
  window.setTimeout(hideLoader, 3500);

  const setupMarquee = () => {
    const marquee = document.querySelector(".marquee");
    const track = marquee && marquee.querySelector(".marquee-track");
    const group = track && track.querySelector(".marquee-group");
    if (!marquee || !track || !group) return;

    const seed = [...group.children].map((node) => node.cloneNode(true));
    const fill = () => {
      track.querySelectorAll(".marquee-group").forEach((item, index) => {
        if (index > 0) item.remove();
      });
      group.replaceChildren(...seed.map((node) => node.cloneNode(true)));
      while (group.scrollWidth < marquee.clientWidth && seed.length) {
        seed.forEach((node) => group.appendChild(node.cloneNode(true)));
      }
      const clone = group.cloneNode(true);
      track.appendChild(clone);
      const distance = group.getBoundingClientRect().width;
      track.style.setProperty("--marquee-shift", `${distance}px`);
      track.style.setProperty("--marquee-duration", `${Math.max(18, distance / 42)}s`);
    };

    fill();
    let resizeTimer = 0;
    window.addEventListener("resize", () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(fill, 150);
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fill);
    }
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        track.style.animationPlayState = entries[0].isIntersecting ? "running" : "paused";
      });
      observer.observe(marquee);
    }
  };
  setupMarquee();

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  const filters = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".project-card");
  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      filters.forEach((item) => item.classList.remove("is-active"));
      btn.classList.add("is-active");
      const value = btn.dataset.filter;
      cards.forEach((card) => {
        const show = value === "all" || card.dataset.cat === value;
        card.hidden = !show;
      });
    });
  });

  if (finePointer && !reduceMotion) {
    const cursor = document.querySelector(".cursor");
    const dot = document.querySelector(".cursor-dot");
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let cx = x;
    let cy = y;
    let cursorTick = 0;
    const tick = () => {
      cx += (x - cx) * 0.22;
      cy += (y - cy) * 0.22;
      if (cursor) cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
      if (Math.abs(x - cx) > 0.2 || Math.abs(y - cy) > 0.2) {
        cursorTick = requestAnimationFrame(tick);
      } else {
        cursorTick = 0;
      }
    };
    window.addEventListener("mousemove", (event) => {
      x = event.clientX;
      y = event.clientY;
      if (dot) {
        dot.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      }
      if (!cursorTick) cursorTick = requestAnimationFrame(tick);
    }, { passive: true });
  }

  const canvas = document.querySelector(".hero-canvas");
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext("2d", { alpha: true });
    const particles = [];
    let running = false;
    let frame = 0;
    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    const spawn = () => {
      particles.length = 0;
      const count = Math.min(36, Math.floor(canvas.offsetWidth / 32));
      for (let i = 0; i < count; i += 1) {
        particles.push({
          x: Math.random() * canvas.offsetWidth,
          y: Math.random() * canvas.offsetHeight,
          r: Math.random() * 1.4 + 0.4,
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.22,
        });
      }
    };
    let lastDraw = 0;
    const draw = (now) => {
      if (!running) return;
      frame = requestAnimationFrame(draw);
      if (now - lastDraw < 33) return;
      lastDraw = now;
      ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);
      ctx.fillStyle = "rgba(34, 211, 238, 0.5)";
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.offsetWidth) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.offsetHeight) p.vy *= -1;
        ctx.fillRect(p.x, p.y, p.r, p.r);
      });
    };
    const start = () => {
      if (running) return;
      running = true;
      frame = requestAnimationFrame(draw);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };
    resize();
    spawn();
    start();
    window.addEventListener("resize", () => {
      resize();
      spawn();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else if (canvas.getBoundingClientRect().bottom > 0) start();
    });
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && !document.hidden) start();
        else stop();
      });
      observer.observe(canvas);
    }
  }

  if (reduceMotion || typeof gsap === "undefined") {
    hideLoader();
    document.querySelectorAll(".reveal").forEach((el) => {
      el.style.opacity = "1";
      el.style.transform = "none";
    });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  const loaderBar = document.querySelector(".loader-bar span");
  const intro = gsap.timeline({
    defaults: { ease: "power3.out" },
    onComplete: hideLoader,
  });
  intro
    .to(loaderBar, { width: "100%", duration: 0.7 })
    .to(loader, { yPercent: -100, duration: 0.7, ease: "power4.inOut" }, "+=0.05");

  document.querySelectorAll(".hero h1 [data-split]").forEach((node) => {
    const text = node.textContent;
    node.textContent = "";
    [...text].forEach((letter) => {
      const span = document.createElement("span");
      span.className = "char";
      span.style.display = "inline-block";
      span.textContent = letter === " " ? "\u00A0" : letter;
      node.appendChild(span);
    });
  });

  const chars = document.querySelectorAll(".hero h1 .char");
  if (chars.length) {
    gsap.from(chars, {
      yPercent: 120,
      opacity: 0,
      stagger: 0.018,
      duration: 0.8,
      delay: 0.85,
      ease: "power4.out",
    });
  }

  gsap.from(".hero-lead, .hero-actions, .hero-meta, .eyebrow", {
    y: 24,
    opacity: 0,
    duration: 0.7,
    stagger: 0.08,
    delay: 1.05,
  });

  ScrollTrigger.batch(".reveal", {
    start: "top 88%",
    once: true,
    onEnter: (batch) => {
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 0.7,
        stagger: 0.06,
        ease: "power3.out",
        overwrite: true,
      });
    },
  });

  document.querySelectorAll("[data-count]").forEach((el) => {
    const end = Number(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const state = { value: 0 };
    gsap.to(state, {
      value: end,
      duration: 1.4,
      ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 90%" },
      onUpdate: () => {
        el.textContent = `${Math.round(state.value)}${suffix}`;
      },
    });
  });

  document.querySelectorAll(".magnetic").forEach((el) => {
    if (!finePointer) return;
    el.addEventListener("mousemove", (event) => {
      const rect = el.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      gsap.to(el, { x: dx * 0.18, y: dy * 0.18, duration: 0.25 });
    });
    el.addEventListener("mouseleave", () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.35, ease: "power3.out" });
    });
  });
})();
