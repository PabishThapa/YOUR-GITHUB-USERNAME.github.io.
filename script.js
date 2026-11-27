// Theme preference
const root = document.documentElement;
const themeToggle = document.getElementById("theme-toggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');

if (themeToggle) {
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem("portfolio-theme");
  } catch (error) {
    console.warn("Theme preference could not be read from storage.", error);
  }

  if (savedTheme === "light" || savedTheme === "dark") {
    root.dataset.theme = savedTheme;
  }

  const updateThemeControl = () => {
    const isLight = root.dataset.theme === "light";
    const nextTheme = isLight ? "dark" : "light";
    themeToggle.setAttribute("aria-label", `Switch to ${nextTheme} mode`);
    themeToggle.setAttribute("aria-pressed", String(isLight));
    themeToggle.title = `Switch to ${nextTheme} mode`;
    document.getElementById("theme-label").textContent = `${nextTheme[0].toUpperCase()}${nextTheme.slice(1)} mode`;
    themeToggle.querySelector("svg").innerHTML = isLight
      ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>'
      : '<path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5a8.6 8.6 0 1 0 12 12Z"/><path d="M16 3v4m-2-2h4"/>';
    if (themeMeta) themeMeta.content = isLight ? "#f7f6f1" : "#080d13";
  };

  updateThemeControl();
  themeToggle.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    try {
      localStorage.setItem("portfolio-theme", root.dataset.theme);
    } catch (error) {
      console.warn("Theme preference could not be saved.", error);
    }
    updateThemeControl();
  });
}

// Profile photo fallback
const profileImage = document.getElementById("profile-image");
const profileFallback = document.getElementById("profile-fallback");

if (profileImage && profileFallback) {
  const showProfile = (hasPhoto) => {
    profileImage.hidden = !hasPhoto;
    profileFallback.hidden = hasPhoto;
  };
  profileImage.addEventListener("load", () => showProfile(true));
  profileImage.addEventListener("error", () => showProfile(false));
  if (profileImage.complete) showProfile(profileImage.naturalWidth > 0);
}

// Project category filters
const filterButtons = document.querySelectorAll(".filter-button");
const projectCards = document.querySelectorAll(".project-card");
const projectCount = document.getElementById("project-count");

if (filterButtons.length && projectCards.length && projectCount) {
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      let visibleCount = 0;
      filterButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      projectCards.forEach((card) => {
        const visible = filter === "all" || card.dataset.category === filter;
        card.hidden = !visible;
        if (visible) visibleCount += 1;
      });
      projectCount.textContent = `${String(visibleCount).padStart(2, "0")} PROJECT${visibleCount === 1 ? "" : "S"}`;
    });
  });
}

// Project detail content; add new projects here alongside their cards.
const projectDetails = {
  ordering: {
    category: "WEB PLATFORM",
    title: "Cafe & Hotel Ordering Platform",
    description: "A role-based digital ordering system concept for cafe and hotel teams, designed to keep orders moving clearly from the guest to the staff.",
    features: ["Separate kitchen and staff workflows with role-aware access.", "Real-time order status updates for clearer coordination.", "Digital menu and billing flow designed for day-to-day service."]
  },
  campaigns: {
    category: "CAMPAIGNS & CREATIVE",
    title: "Educational Consultancy Digital Campaigns",
    description: "A flexible campaign asset concept for consultancies in Pokhara, bringing promotional materials and destination landing content together.",
    features: ["Custom promotional web banners and ad creatives.", "Cohesive visual direction across campaign assets.", "Landing assets structured to make key information easy to find."]
  },
  school: {
    category: "WEB & HOSTING",
    title: "School Web Hosting & Design",
    description: "A responsive school portal concept that gives students, families, and staff a straightforward place to find school updates.",
    features: ["Responsive school portal design for mobile and desktop.", "Clear event and notice management experience.", "Web hosting setup planned as part of the complete handoff."]
  },
  anticheat: {
    category: "SECURITY RESEARCH",
    title: "Anticheat & Game Security Tools",
    description: "A defensive exploration of game integrity and fair-play systems, focused on conceptual detection and keeping performance in view.",
    features: ["Client-side and memory integrity concepts.", "Input and behavior anomaly detection approaches.", "Performance optimization utilities for responsive gameplay."]
  }
};

const projectModal = document.getElementById("project-modal");
if (projectModal) {
  const modalTitle = document.getElementById("modal-title");
  const modalCategory = document.getElementById("modal-category");
  const modalDescription = document.getElementById("modal-description");
  const modalFeatures = document.getElementById("modal-features");

  document.querySelectorAll(".detail-button").forEach((button) => {
    button.addEventListener("click", () => {
      const details = projectDetails[button.dataset.project];
      if (!details) return;
      modalCategory.textContent = details.category;
      modalTitle.textContent = details.title;
      modalDescription.textContent = details.description;
      modalFeatures.replaceChildren(...details.features.map((feature) => {
        const item = document.createElement("li");
        item.textContent = feature;
        return item;
      }));
      projectModal.showModal();
    });
  });

  const closeModal = () => projectModal.close();
  document.getElementById("modal-close").addEventListener("click", closeModal);
  projectModal.addEventListener("click", (event) => {
    if (event.target === projectModal) closeModal();
  });
}

// Contact form validation and mailto handoff
const contactForm = document.getElementById("contact-form");
const formNote = document.getElementById("form-note");

if (contactForm && formNote) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;
    const fields = new FormData(contactForm);
    const name = String(fields.get("name")).trim();
    const email = String(fields.get("email")).trim();
    const subject = String(fields.get("subject")).trim();
    const message = String(fields.get("message")).trim();
    if (!name || !email || !subject || !message) {
      formNote.textContent = "Please complete each field before continuing.";
      return;
    }
    const body = `Hi Pabish,\n\n${message}\n\n— ${name}\nReply to: ${email}`;
    const mailto = `mailto:visiontele011@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    formNote.textContent = "Your email draft is ready. If it did not open, email visiontele011@gmail.com directly.";
    window.location.href = mailto;
  });
}

// Current year
const currentYear = document.getElementById("current-year");
if (currentYear) currentYear.textContent = String(new Date().getFullYear());
