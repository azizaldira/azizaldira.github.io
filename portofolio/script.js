(function () {
    "use strict";

    var header = document.getElementById("site-header");
    var navToggle = document.getElementById("nav-toggle");
    var navMenu = document.getElementById("nav-menu");
    var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-link"));

    // Sticky header state
    function updateHeaderOnScroll() {
        if (!header) return;
        header.classList.toggle("is-scrolled", window.scrollY > 10);
    }
    updateHeaderOnScroll();
    window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });

    // Mobile nav toggle
    function setMobileMenu(open) {
        if (!navToggle || !navMenu) return;
        navMenu.classList.toggle("is-open", open);
        navToggle.setAttribute("aria-expanded", String(open));
        var icon = navToggle.querySelector("i");
        if (icon) {
            icon.className = open ? "fa-solid fa-xmark" : "fa-solid fa-bars";
        }
    }

    if (navToggle && navMenu) {
        navToggle.addEventListener("click", function () {
            var isOpen = navMenu.classList.contains("is-open");
            setMobileMenu(!isOpen);
        });

        navLinks.forEach(function (link) {
            link.addEventListener("click", function () {
                setMobileMenu(false);
            });
        });
    }

    // Active navigation link tracking
    var sections = ["beranda", "tentang", "riwayat", "portofolio", "kontak"]
        .map(function (id) {
            return document.getElementById(id);
        })
        .filter(Boolean);

    function updateActiveNav() {
        var scrollPos = window.scrollY + 130;
        var currentId = "beranda";

        sections.forEach(function (sec) {
            if (sec.offsetTop <= scrollPos) {
                currentId = sec.id;
            }
        });

        navLinks.forEach(function (link) {
            var href = link.getAttribute("href");
            link.classList.toggle("active", href === "#" + currentId);
        });
    }
    updateActiveNav();
    window.addEventListener("scroll", updateActiveNav, { passive: true });

    // Scroll reveal animation
    var revealEls = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
        var revealObserver = new IntersectionObserver(
            function (entries, observer) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                });
            },
            { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
        );
        revealEls.forEach(function (el) {
            revealObserver.observe(el);
        });
    } else {
        revealEls.forEach(function (el) {
            el.classList.add("is-visible");
        });
    }

    // Project Detail Modal
    var projectModal = document.getElementById("project-modal");
    var openDetailBtn = document.getElementById("open-project-detail");
    var closeDetailBtn = document.getElementById("close-project-detail");
    var modalBody = projectModal ? projectModal.querySelector(".modal-body") : null;
    var tabButtons = Array.prototype.slice.call(document.querySelectorAll(".tab-btn"));
    var tabPanels = Array.prototype.slice.call(document.querySelectorAll(".tab-panel"));
    var lastFocusedBeforeModal = null;

    function syncBodyScrollLock() {
        var modalOpen = projectModal && !projectModal.hidden;
        var lightboxOpen = lightboxModal && !lightboxModal.hidden;
        document.body.classList.toggle("modal-open", Boolean(modalOpen || lightboxOpen));
    }

    function openProjectModal() {
        if (!projectModal) return;
        lastFocusedBeforeModal = document.activeElement;
        projectModal.hidden = false;
        syncBodyScrollLock();
        if (closeDetailBtn) {
            closeDetailBtn.focus();
        }
    }

    function closeProjectModal() {
        if (!projectModal) return;
        projectModal.hidden = true;
        syncBodyScrollLock();
        if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === "function") {
            lastFocusedBeforeModal.focus();
        }
    }

    if (openDetailBtn) {
        openDetailBtn.addEventListener("click", openProjectModal);
    }

    if (closeDetailBtn) {
        closeDetailBtn.addEventListener("click", closeProjectModal);
    }

    if (projectModal) {
        projectModal.addEventListener("click", function (event) {
            if (event.target === projectModal) {
                closeProjectModal();
            }
        });
    }

    // Modal Tabs Switching
    function activateTab(tabName) {
        tabButtons.forEach(function (btn) {
            var isMatch = btn.getAttribute("data-tab") === tabName;
            btn.classList.toggle("active", isMatch);
            btn.setAttribute("aria-selected", String(isMatch));
        });

        tabPanels.forEach(function (panel) {
            var isMatch = panel.id === "panel-" + tabName;
            panel.classList.toggle("active", isMatch);
            panel.hidden = !isMatch;
        });

        if (modalBody) {
            modalBody.scrollTop = 0;
        }
    }

    tabButtons.forEach(function (btn) {
        btn.addEventListener("click", function () {
            activateTab(btn.getAttribute("data-tab"));
        });
    });

    // Image Lightbox
    var lightboxModal = document.getElementById("lightbox-modal");
    var lightboxImg = document.getElementById("lightbox-img");
    var lightboxTitle = document.getElementById("lightbox-title");
    var lightboxDesc = document.getElementById("lightbox-desc");
    var closeLightboxBtn = document.getElementById("close-lightbox");
    var zoomTriggers = document.querySelectorAll("[data-lightbox-src]");
    var lastFocusedBeforeLightbox = null;

    function openLightbox(src, title, desc) {
        if (!lightboxModal || !lightboxImg) return;
        lastFocusedBeforeLightbox = document.activeElement;
        lightboxImg.src = src;
        lightboxImg.alt = title || "Pratinjau gambar";
        if (lightboxTitle) lightboxTitle.textContent = title || "";
        if (lightboxDesc) lightboxDesc.textContent = desc || "";
        lightboxModal.hidden = false;
        syncBodyScrollLock();
        if (closeLightboxBtn) {
            closeLightboxBtn.focus();
        }
    }

    function closeLightbox() {
        if (!lightboxModal) return;
        lightboxModal.hidden = true;
        if (lightboxImg) lightboxImg.src = "";
        syncBodyScrollLock();
        if (lastFocusedBeforeLightbox && typeof lastFocusedBeforeLightbox.focus === "function") {
            lastFocusedBeforeLightbox.focus();
        }
    }

    zoomTriggers.forEach(function (trigger) {
        trigger.addEventListener("click", function () {
            openLightbox(
                trigger.getAttribute("data-lightbox-src"),
                trigger.getAttribute("data-lightbox-title"),
                trigger.getAttribute("data-lightbox-desc")
            );
        });
    });

    if (closeLightboxBtn) {
        closeLightboxBtn.addEventListener("click", closeLightbox);
    }

    if (lightboxModal) {
        lightboxModal.addEventListener("click", function (event) {
            if (event.target === lightboxModal) {
                closeLightbox();
            }
        });
    }

    // Keyboard Escape handling (lightbox takes precedence over modal)
    document.addEventListener("keydown", function (event) {
        if (event.key !== "Escape") return;
        if (lightboxModal && !lightboxModal.hidden) {
            closeLightbox();
            return;
        }
        if (projectModal && !projectModal.hidden) {
            closeProjectModal();
            return;
        }
        if (navMenu && navMenu.classList.contains("is-open")) {
            setMobileMenu(false);
        }
    });
})();
