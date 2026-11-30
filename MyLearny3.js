document.addEventListener("DOMContentLoaded", () => {
    // ========================================================
    // 1. ควบคุมเมนู Responsive (Hamburger & Touch Dropdown)
    // ========================================================
    const mobileMenuBtn = document.getElementById("mobileMenuBtn");
    const navLinks = document.getElementById("navLinks");
    const navDropdowns = document.querySelectorAll(".nav-dropdown");

    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const isOpen = navLinks.classList.toggle("active");
            mobileMenuBtn.classList.toggle("is-active", isOpen);
            mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
        });
    }

    navDropdowns.forEach((dropdown) => {
        const trigger = dropdown.querySelector(".dropdown-trigger");
        if (!trigger) return;
        trigger.addEventListener("click", (e) => {
            if (trigger.classList.contains("unclickable")) {
                e.preventDefault();
            }
            const isTouchOrSmallScreen = window.innerWidth <= 1024 || window.matchMedia("(hover: none)").matches;
            if (isTouchOrSmallScreen) {
                e.preventDefault();
                e.stopPropagation();
                const currentlyOpen = dropdown.classList.contains("open");
                navDropdowns.forEach((item) => item.classList.remove("open"));
                if (!currentlyOpen) {
                    dropdown.classList.add("open");
                }
            }
        });
    });

    document.addEventListener("click", (e) => {
        if (!e.target.closest(".navbar")) {
            navDropdowns.forEach((item) => item.classList.remove("open"));
            if (navLinks && mobileMenuBtn) {
                navLinks.classList.remove("active");
                mobileMenuBtn.classList.remove("is-active");
                mobileMenuBtn.setAttribute("aria-expanded", "false");
            }
        }
    });

    document.querySelectorAll(".dropdown-menu a").forEach((subLink) => {
        subLink.addEventListener("click", () => {
            navDropdowns.forEach((item) => item.classList.remove("open"));
            if (navLinks && mobileMenuBtn) {
                navLinks.classList.remove("active");
                mobileMenuBtn.classList.remove("is-active");
                mobileMenuBtn.setAttribute("aria-expanded", "false");
            }
        });
    });

    // ========================================================
    // 2. สร้างดาววิบวับในพื้นหลังสีดำของ Lessons Learned
    // ========================================================
    const learnedStarsContainer = document.getElementById("starsContainerLearned");
    if (learnedStarsContainer) {
        const starCount = window.innerWidth <= 480 ? 28 : 45;
        for (let i = 0; i < starCount; i++) {
            const star = document.createElement("div");
            const topPos = Math.random() * 100;
            const leftPos = Math.random() * 100;
            const size = Math.random() * 3 + 1;
            const duration = Math.random() * 3 + 2;
            const opacity = Math.random() * 0.7 + 0.3;
            star.style.cssText = `
                position: absolute;
                top: ${topPos}%;
                left: ${leftPos}%;
                width: ${size}px;
                height: ${size}px;
                background-color: #ffffff;
                border-radius: 50%;
                opacity: ${opacity};
                animation: starBlink ${duration}s infinite alternate ease-in-out;
                pointer-events: none;
            `;
            learnedStarsContainer.appendChild(star);
        }
    }

    // ========================================================
    // 3. ระบบอัปเดตเปอร์เซ็นต์ (0-100%) และย้ายการ์ดแบบเรียลไทม์
    // ========================================================
    const inProgressList = document.getElementById("inProgressList");
    const completedList = document.getElementById("completedList");
    const emptyInProgressMsg = document.getElementById("emptyInProgressMsg");
    const emptyCompletedMsg = document.getElementById("emptyCompletedMsg");
    const allCards = Array.from(document.querySelectorAll(".learning-card"));

    function readProgressMap() {
        try {
            return JSON.parse(localStorage.getItem("lessonProgress") || "{}");
        } catch (err) {
            return {};
        }
    }

    function restartLesson(lessonId, lessonUrl) {
        const savedProgress = readProgressMap();
        savedProgress[lessonId] = 0;
        localStorage.setItem("lessonProgress", JSON.stringify(savedProgress));
        localStorage.setItem(`scrollPos_${lessonId}`, "0");
        localStorage.setItem(`forceRestart_${lessonId}`, "true");

        try {
            const records = JSON.parse(localStorage.getItem("myLearningRecords") || "{}");
            if (records[lessonId]) {
                records[lessonId].progress = 0;
                records[lessonId].status = "in-progress";
                localStorage.setItem("myLearningRecords", JSON.stringify(records));
            }
        } catch (err) {
            // ignore
        }

        renderLessonsState();
        const separator = lessonUrl.includes("?") ? "&" : "?";
        window.location.href = `${lessonUrl}${separator}reset=1`;
    }

    let lastSnapshot = "";

    function renderLessonsState(force = false) {
        const savedProgress = readProgressMap();
        const snapshot = JSON.stringify(savedProgress);
        if (!force && snapshot === lastSnapshot) return;
        lastSnapshot = snapshot;

        let inProgressCount = 0;
        let completedCount = 0;

        allCards.forEach((card) => {
            const lessonId = card.getAttribute("data-lesson-id");
            const lessonUrl = card.getAttribute("data-lesson-url");
            if (!lessonId) return;

            const fillEl = document.getElementById(`fill-${lessonId}`);
            const textEl = document.getElementById(`text-${lessonId}`);
            const badgeEl = document.getElementById(`badge-${lessonId}`);
            const actionsEl = document.getElementById(`actions-${lessonId}`);

            const rawPercent = Number(savedProgress[lessonId] || 0);
            const percent = Math.min(100, Math.max(0, Math.round(rawPercent)));

            if (fillEl) fillEl.style.width = `${percent}%`;
            if (textEl) textEl.textContent = `${percent}%`;

            if (percent >= 100) {
                completedCount++;
                if (completedList && card.parentElement !== completedList) {
                    completedList.appendChild(card);
                }
                if (badgeEl) {
                    badgeEl.textContent = "เรียนแล้ว";
                    badgeEl.style.backgroundColor = "#2e7d32";
                    badgeEl.style.color = "#ffffff";
                }
                if (actionsEl) {
                    actionsEl.innerHTML = "";
                    const restartBtn = document.createElement("button");
                    restartBtn.type = "button";
                    restartBtn.className = "restart-btn";
                    restartBtn.textContent = "เริ่มใหม่";
                    restartBtn.addEventListener("click", () => {
                        restartLesson(lessonId, lessonUrl);
                    });
                    actionsEl.appendChild(restartBtn);
                }
            } else {
                inProgressCount++;
                if (inProgressList && card.parentElement !== inProgressList) {
                    inProgressList.appendChild(card);
                }
                if (badgeEl) {
                    if (percent > 0) {
                        badgeEl.textContent = "กำลังเรียนอยู่";
                        badgeEl.style.backgroundColor = "#ffffff";
                        badgeEl.style.color = "#ff6600";
                    } else {
                        badgeEl.textContent = "ยังไม่ได้เริ่ม";
                        badgeEl.style.backgroundColor = "rgba(255, 255, 255, 0.4)";
                        badgeEl.style.color = "#ffffff";
                    }
                }
                if (actionsEl) {
                    const btnLabel = percent > 0 ? "เรียนต่อ →" : "เริ่มเรียน →";
                    actionsEl.innerHTML = `<a href="${lessonUrl}" class="continue-btn">${btnLabel}</a>`;
                }
            }
        });

        if (emptyInProgressMsg) {
            emptyInProgressMsg.style.display = inProgressCount === 0 ? "block" : "none";
        }
        if (emptyCompletedMsg) {
            emptyCompletedMsg.style.display = completedCount === 0 ? "block" : "none";
        }
    }

    renderLessonsState(true);
    window.addEventListener("storage", () => renderLessonsState(true));
    window.addEventListener("focus", () => renderLessonsState(true));
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) {
            renderLessonsState(true);
        }
    });
    setInterval(() => renderLessonsState(false), 400);
});