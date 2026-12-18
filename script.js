(() => {
  "use strict";

  const root = document.documentElement;
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");
  const themeToggle = document.getElementById("themeToggle");
  const backToTop = document.getElementById("backToTop");
  const advisorForm = document.getElementById("advisorForm");
  const advisorResult = document.getElementById("advisorResult");
  const flagMarquee = document.getElementById("flagMarquee");

  // Theme preference: stored locally, with a safe fallback when storage is unavailable.
  try {
    const savedTheme = localStorage.getItem("visadubai-theme");
    if (savedTheme === "light" || savedTheme === "dark") root.dataset.theme = savedTheme;
  } catch (_) {}

  if (themeToggle) {
    const updateThemeLabel = () => {
      const light = root.dataset.theme === "light";
      themeToggle.setAttribute("aria-label", light ? "Activer le thème sombre" : "Activer le thème clair");
      themeToggle.setAttribute("title", light ? "Activer le thème sombre" : "Activer le thème clair");
    };
    updateThemeLabel();
    themeToggle.addEventListener("click", () => {
      const next = root.dataset.theme === "light" ? "dark" : "light";
      root.dataset.theme = next;
      try { localStorage.setItem("visadubai-theme", next); } catch (_) {}
      updateThemeLabel();
    });
  }

  // Mobile menu with keyboard-friendly state and auto-close after navigation.
  const closeMenu = () => {
    if (!menuToggle || !mainNav) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Ouvrir le menu");
    mainNav.classList.remove("open");
  };
  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const opening = menuToggle.getAttribute("aria-expanded") !== "true";
      menuToggle.setAttribute("aria-expanded", String(opening));
      menuToggle.setAttribute("aria-label", opening ? "Fermer le menu" : "Ouvrir le menu");
      mainNav.classList.toggle("open", opening);
    });
    mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });
    window.addEventListener("resize", () => { if (window.innerWidth > 820) closeMenu(); }, { passive: true });
  }

  // Pause the endless flag parade when the tab is hidden (saves resources).
  if (flagMarquee) {
    document.addEventListener("visibilitychange", () => {
      const track = flagMarquee.querySelector(".flag-track");
      if (track) track.style.animationPlayState = document.hidden ? "paused" : "";
    });
  }

  // Reveal sections progressively; content remains visible if IntersectionObserver is unavailable.
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, instance) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          instance.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  // Checklist progress indicator.
  const checklist = Array.from(document.querySelectorAll(".check-row input[type='checkbox']"));
  const checkCount = document.getElementById("checkCount");
  const progressLabel = document.getElementById("progressLabel");
  const progressFill = document.getElementById("progressFill");
  const updateChecklist = () => {
    const count = checklist.filter(item => item.checked).length;
    if (checkCount) checkCount.textContent = count + " / " + checklist.length;
    if (progressLabel) progressLabel.textContent = count + (count > 1 ? " éléments vérifiés" : " élément vérifié");
    if (progressFill) progressFill.style.width = (checklist.length ? count / checklist.length * 100 : 0) + "%";
  };
  checklist.forEach(item => item.addEventListener("change", updateChecklist));
  updateChecklist();

  // Orientation guide: no personal data is requested or transmitted.
  const guidance = {
    tourism: {
      title: "Votre piste : visa touristique",
      body: "Vérifiez la règle applicable à votre passeport, puis comparez les voies de demande autorisées. Les séjours touristiques proposés peuvent notamment être de 30 ou 60 jours selon l’offre.",
      link: "Consulter les informations visa officielles",
      url: "https://u.ae/en/information-and-services/visa-and-emirates-id/visit-visas/tourist-visa"
    },
    transit: {
      title: "Votre piste : visa de transit",
      body: "Confirmez d’abord si votre nationalité et votre itinéraire exigent un visa de transit. Les catégories de transit 48 h et 96 h ont leurs propres conditions et ne sont pas des visas touristiques.",
      link: "Vérifier les règles de transit et d’entrée",
      url: "https://www.emirates.com/ci/french/before-you-fly/visa-passport-information/uae-visa-information/"
    },
    jobsearch: {
      title: "Votre piste : visa de visite pour recherche d’emploi",
      body: "Des autorisations de 60, 90 ou 120 jours existent pour les candidats admissibles. Vérifiez les critères de diplôme, de profil professionnel et de garantie financière. Ce visa ne permet pas de commencer à travailler.",
      link: "Consulter les critères du visa de recherche d’emploi",
      url: "https://u.ae/en/information-and-services/visa-and-emirates-id/visit-visas/jobseeker-visit-visa"
    },
    joboffer: {
      title: "Votre piste : permis de travail et résidence",
      body: "Demandez à l’employeur une offre officielle vérifiable et laissez-le engager la procédure de permis appropriée. Ne commencez pas à travailler avec un visa touristique ou une simple promesse.",
      link: "Lire les règles officielles de travail aux Émirats",
      url: "https://u.ae/en/information-and-services/jobs/employment-in-the-private-sector"
    },
    express: {
      title: "Votre piste : traitement prioritaire, sous conditions",
      body: "Le délai express dépend du canal de dépôt, de la catégorie et du dossier. Emirates publie environ 2 à 4 jours ouvrés pour son dispositif, réservé aux passagers qui répondent à ses conditions de billet et d’itinéraire.",
      link: "Vérifier les conditions publiées par Emirates",
      url: "https://www.emirates.com/ci/french/before-you-fly/visa-passport-information/uae-visa-information/"
    }
  };
  if (advisorForm && advisorResult) {
    advisorForm.addEventListener("submit", event => {
      event.preventDefault();
      const data = new FormData(advisorForm);
      const item = guidance[data.get("goal")] || guidance.tourism;
      const passportText = data.get("passport") === "ci" ? "Passeport ivoirien" :
        data.get("passport") === "other-ecowas" ? "Autre passeport CEDEAO" :
        data.get("passport") === "other" ? "Autre nationalité" : "Nationalité à confirmer";
      const timingText = data.get("departure") === "15" ? "départ dans 15 jours" :
        data.get("departure") === "30" ? "départ dans le mois" :
        data.get("departure") === "later" ? "départ dans plus d’un mois" : "date flexible";
      advisorResult.innerHTML = "";
      const title = document.createElement("strong");
      title.textContent = item.title;
      const description = document.createElement("p");
      description.textContent = item.body + " Profil indiqué : " + passportText + " · " + timingText + ".";
      const link = document.createElement("a");
      link.href = item.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = item.link + " ↗";
      advisorResult.append(title, description, link);
      advisorResult.hidden = false;
      advisorResult.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
    });
  }

  // Top button and current year.
  const year = document.getElementById("currentYear");
  if (year) year.textContent = String(new Date().getFullYear());
  let scrollTicking = false;
  const onScroll = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      if (backToTop) backToTop.classList.toggle("visible", window.scrollY > 650);
      scrollTicking = false;
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (backToTop) backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
})();