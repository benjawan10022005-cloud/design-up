document.addEventListener("DOMContentLoaded", () => {
    const LESSON_ID = "ColorMatching";
    const LESSON_URL = "ColorMatching.html";
    const PROGRESS_KEY = "lessonProgress";
    const STORAGE_KEY = "designup_bookmarks";

    // ========================================================
    // 0. ระบบจัดการตำแหน่ง Scroll และ Reset การเรียนใหม่
    // ========================================================
    const urlParams = new URLSearchParams(window.location.search);
    const isReset = urlParams.get("reset") === "1" || localStorage.getItem(`forceRestart_${LESSON_ID}`) === "true";

    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }

    if (isReset) {
        localStorage.removeItem(`forceRestart_${LESSON_ID}`);
        localStorage.setItem(`scrollPos_${LESSON_ID}`, "0");
        saveProgress(0);
        window.scrollTo(0, 0);
        if (urlParams.get("reset") === "1") {
            const cleanUrl = window.location.pathname;
            window.history.replaceState({}, document.title, cleanUrl);
        }
    } else {
        const savedPos = parseInt(localStorage.getItem(`scrollPos_${LESSON_ID}`) || "0", 10);
        if (savedPos > 0) {
            window.scrollTo(0, savedPos);
        } else {
            window.scrollTo(0, 0);
        }
    }

    // ========================================================
    // 0.1 ระบบนับความคืบหน้าการอ่านแบบเรียลไทม์ (0% - 100%)
    // ========================================================
    function getProgressMap() {
        try {
            return JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}");
        } catch {
            return {};
        }
    }

    function saveProgress(percent) {
        const map = getProgressMap();
        const currentSaved = Number(map[LESSON_ID] || 0);
        const newPercent = Math.min(100, Math.max(currentSaved, percent));
        map[LESSON_ID] = newPercent;
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
    }

    function updateScrollProgress() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
        
        if (scrollHeight > 0) {
            localStorage.setItem(`scrollPos_${LESSON_ID}`, Math.floor(scrollTop).toString());
            let currentPercent = Math.floor((scrollTop / scrollHeight) * 100);
            if (scrollTop + window.innerHeight >= document.documentElement.scrollHeight - 10) {
                currentPercent = 100;
            }
            saveProgress(currentPercent);
        }
    }

    window.addEventListener("scroll", updateScrollProgress);
    updateScrollProgress();

    // ========================================================
    // 0.2 ระบบเมนูมือถือ และ Touch Screen / iPad Dropdown
    // ========================================================
    const mobileMenuToggle = document.getElementById("mobileMenuToggle");
    const navLinks = document.getElementById("navLinks");
    if (mobileMenuToggle && navLinks) {
        mobileMenuToggle.addEventListener("click", () => {
            const isOpen = navLinks.classList.toggle("active");
            mobileMenuToggle.classList.toggle("open", isOpen);
            mobileMenuToggle.setAttribute("aria-expanded", String(isOpen));
        });
    }

    document.querySelectorAll(".nav-dropdown").forEach(dropdown => {
        const trigger = dropdown.querySelector(".nav-item");
        if (!trigger) return;
        trigger.addEventListener("click", (e) => {
            if (trigger.id === "navBookmarkLink") return;
            if (window.innerWidth <= 1024) {
                const isCurrentlyOpen = dropdown.classList.contains("open");
                document.querySelectorAll(".nav-dropdown").forEach(d => d.classList.remove("open"));
                if (!isCurrentlyOpen) {
                    e.preventDefault();
                    dropdown.classList.add("open");
                }
            }
        });
    });

    // ========================================================
    // 1. ระบบดาวระยิบระยับ (Dark Section & Footer)
    // ========================================================
    const starContainers = [
        document.getElementById("starsContainer2"),
        document.getElementById("starsContainer3"),
        document.getElementById("starsContainerFooter")
    ];
    starContainers.forEach(container => {
        if (container) {
            container.innerHTML = "";
            const starCount = window.innerWidth <= 768 ? 22 : 35;
            for (let i = 0; i < starCount; i++) {
                const star = document.createElement("div");
                const topPos = Math.random() * 100;
                const leftPos = Math.random() * 100;
                const size = Math.random() * 3 + 1;
                const duration = Math.random() * 3 + 2;
                star.style.cssText = `
                    position: absolute;
                    top: ${topPos}%;
                    left: ${leftPos}%;
                    width: ${size}px;
                    height: ${size}px;
                    background-color: #ffffff;
                    border-radius: 50%;
                    opacity: ${Math.random() * 0.7 + 0.3};
                    animation: starBlink ${duration}s infinite alternate ease-in-out;
                    pointer-events: none;
                `;
                container.appendChild(star);
            }
        }
    });

    // ========================================================
    // 2. ระบบ Scroll Reveal & Fade-In
    // ========================================================
    setTimeout(() => {
        const fadeElements = document.querySelectorAll(".fade-in-element");
        fadeElements.forEach((el) => el.classList.add("show"));
    }, 100);

    const revealElements = document.querySelectorAll(".scroll-reveal");
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("active");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    revealElements.forEach((el) => revealObserver.observe(el));

    // ========================================================
    // 3. ระบบ Color Database & Upload Palette
    // ========================================================
    const uploadBtn = document.getElementById("uploadBtn");
    const demoBtn = document.getElementById("demoBtn");
    const backBtn = document.getElementById("backBtn");
    const fileInput = document.getElementById("imageUploadInput");
    const featureImage = document.getElementById("featureImage");
    const palettePreview = document.getElementById("palettePreview");
    const demoModal = document.getElementById("demoModal");
    const modalCloseBtn = document.getElementById("modalCloseBtn");
    const modalPrevBtn = document.getElementById("modalPrevBtn");
    const modalNextBtn = document.getElementById("modalNextBtn");
    const modalFeatureImage = document.getElementById("modalFeatureImage");
    const modalPalettePreview = document.getElementById("modalPalettePreview");

    const colorDatabase = {
        "img0.jpg": ["#E25327", "#163A70", "#3285C7", "#0E4835", "#9E82A5", "#F5EAD4"],
        "img1.jpg": ["#1A1C38", "#D483C2", "#F6D155", "#2C6B50", "#E08152"],
        "img2.jpg": ["#161616", "#FF3385", "#2BAE66", "#D92E6C", "#0D1117"],
        "img3.jpg": ["#2C74B3", "#FFC0D9", "#111111", "#F4C430", "#D9534F"],
        "img4.jpg": ["#1C1B40", "#E87A3E", "#A0C4FF", "#2E6F40", "#F4A261"]
    };
    const demoImageList = Object.keys(colorDatabase);
    let currentDemoIndex = 0;

    function updatePaletteByImageSrc(imgElement, container) {
        if (!imgElement || !container) return;
        const fullSrc = imgElement.src || imgElement.getAttribute("src") || "";
        const filename = fullSrc.substring(fullSrc.lastIndexOf('/') + 1);
        const matchedColors = colorDatabase[filename] || colorDatabase["img0.jpg"];
        renderPalette(matchedColors, container);
    }

    function renderPalette(colorArray, container) {
        if (!container) return;
        container.innerHTML = "";
        colorArray.forEach((hexCode) => {
            const span = document.createElement("span");
            span.style.backgroundColor = hexCode;
            span.style.color = isLightColor(hexCode) ? "#111111" : "#ffffff";
            span.textContent = hexCode;
            span.setAttribute("title", `คลิกเพื่อคัดลอกรหัสสี: ${hexCode}`);
            span.addEventListener("click", () => copyToClipboard(hexCode));
            container.appendChild(span);
        });
    }

    function isLightColor(hexColor) {
        const hex = hexColor.replace("#", "");
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);
        return ((r * 299 + g * 587 + b * 114) / 1000) > 140;
    }

    function copyToClipboard(text) {
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(() => showToast(`คัดลอกรหัสสี ${text} เรียบร้อยแล้ว!`));
        } else {
            const tempInput = document.createElement("input");
            tempInput.value = text;
            document.body.appendChild(tempInput);
            tempInput.select();
            document.execCommand("copy");
            document.body.removeChild(tempInput);
            showToast(`คัดลอกรหัสสี ${text} เรียบร้อยแล้ว!`);
        }
    }

    function showToast(message) {
        let toast = document.getElementById("toastNotification");
        if (!toast) {
            toast = document.createElement("div");
            toast.id = "toastNotification";
            toast.style.cssText = `
                position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%);
                background: rgba(0, 0, 0, 0.9); color: #ffffff; padding: 10px 22px;
                border-radius: 24px; font-size: 0.88rem; font-family: 'Prompt', sans-serif;
                z-index: 10000; box-shadow: 0 4px 15px rgba(0,0,0,0.3); backdrop-filter: blur(4px);
                transition: opacity 0.3s ease; pointer-events: none; text-align: center;
                max-width: 90vw;
            `;
            document.body.appendChild(toast);
        }
        toast.innerText = message;
        toast.style.opacity = "1";
        setTimeout(() => { toast.style.opacity = "0"; }, 2200);
    }

    if (featureImage) updatePaletteByImageSrc(featureImage, palettePreview);

    // Modal Demo Events
    if (demoBtn && demoModal) {
        demoBtn.addEventListener("click", () => {
            currentDemoIndex = 0;
            if (modalFeatureImage) modalFeatureImage.src = demoImageList[0];
            updatePaletteByImageSrc(modalFeatureImage, modalPalettePreview);
            demoModal.style.display = "flex";
        });
    }
    if (modalCloseBtn) modalCloseBtn.addEventListener("click", () => demoModal.style.display = "none");

    // ========================================================
    // 4. ระบบ Bookmark (เพิ่ม-ลดตรงกับ bookmark.html)
    // ========================================================
    const bookmarkBtn = document.getElementById("bookmarkBtn");
    const LESSON_ENTRY = {
        id: "color-matching",
        title: "จับคู่สีให้เข้ากัน",
        subtitle: "เรียนรู้เทคนิคการจับคู่สี วงล้อสี (Color Wheel) และจิตวิทยาของสี",
        category: "Color",
        url: "ColorMatching.html",
        image: "ColorMatching.png"
    };

    function readDesignUpBookmarks() {
        try {
            const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    function syncColorBookmarkState() {
        if (!bookmarkBtn) return;
        const list = readDesignUpBookmarks();
        const isSaved = list.some((item) => item.id === LESSON_ENTRY.id);
        bookmarkBtn.classList.toggle("active", isSaved);
    }

    if (bookmarkBtn) {
        syncColorBookmarkState();
        bookmarkBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            const list = readDesignUpBookmarks();
            const exists = list.some((item) => item.id === LESSON_ENTRY.id);
            let nextList;
            
            if (exists) {
                nextList = list.filter((item) => item.id !== LESSON_ENTRY.id);
                showToast("นำบทเรียนนี้ออกจากหน้า Bookmark แล้ว");
            } else {
                nextList = [{ ...LESSON_ENTRY, savedAt: Date.now() }, ...list];
                showToast("บันทึกบทเรียนนี้ไปยังหน้า Bookmark เรียบร้อยแล้ว!");
            }
            
            localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
            window.dispatchEvent(new CustomEvent("designup:bookmarks-changed", { detail: { bookmarks: nextList } }));
            syncColorBookmarkState();
        });
    }
    window.addEventListener("designup:bookmarks-changed", syncColorBookmarkState);

    // ========================================================
    // 5. ระบบ Accordion (สูตรการจับคู่สีสากล)
    // ========================================================
    function setupAccordion(toggleBtnId, contentId, arrowId) {
        const toggleBtn = document.getElementById(toggleBtnId);
        const content = document.getElementById(contentId);
        const arrow = document.getElementById(arrowId);
        if (toggleBtn && content && arrow) {
            toggleBtn.addEventListener("click", function() {
                if (content.style.maxHeight && content.style.maxHeight !== "0px") {
                    content.style.maxHeight = "0px";
                    content.style.opacity = "0";
                    arrow.style.transform = "rotate(0deg)";
                    toggleBtn.classList.remove("active-orange");
                } else {
                    content.style.maxHeight = content.scrollHeight + 250 + "px";
                    content.style.opacity = "1";
                    arrow.style.transform = "rotate(180deg)";
                    toggleBtn.classList.add("active-orange");
                }
            });
        }
    }
    setupAccordion("monoToggleBtn", "monoContent", "monoArrow");
    setupAccordion("analogousToggleBtn", "analogousContent", "analogousArrow");
    setupAccordion("complementaryToggleBtn", "complementaryContent", "complementaryArrow");

    // ========================================================
    // 6. ระบบ Video Player Modal
    // ========================================================
    const videoModal = document.getElementById("videoPlayerModal");
    const closeVideoBtn = document.getElementById("closeVideoModalBtn");
    const localVideoPlayer = document.getElementById("localVideoPlayer");

    document.querySelectorAll(".youtube-card").forEach(card => {
        card.addEventListener("click", function (e) {
            e.preventDefault();
            if (videoModal && localVideoPlayer) {
                videoModal.style.display = "flex";
            }
        });
    });

    if (closeVideoBtn && videoModal && localVideoPlayer) {
        closeVideoBtn.addEventListener("click", () => {
            localVideoPlayer.pause();
            videoModal.style.display = "none";
        });
    }
});