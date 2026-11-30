document.addEventListener("DOMContentLoaded", () => {
    const LESSON_ID = "FontPairing";
    const LEGACY_LESSON_ID = "lesson-font-pairing";
    const BOOKMARK_ID = "font-pairing";
    const BOOKMARK_LIST_KEY = "bookmarkedLessons";
    const BOOKMARK_DETAILS_KEY = "bookmarkedLessonDetails";
    const BOOKMARK_EVENT = "designup:bookmarks-updated";

    const LESSON_BOOKMARK_META = {
        id: BOOKMARK_ID,
        title: "เลือกฟอนต์อย่างไรให้งานไม่ดูรก",
        subtitle: "จับคู่ฟอนต์หัวข้อและเนื้อหาให้อ่านง่ายและมีสไตล์",
        category: "Tools",
        url: "FontPairing.html",
        image: "Font.png"
    };

    function readJson(key, fallback) {
        try {
            const parsed = JSON.parse(localStorage.getItem(key));
            return parsed ?? fallback;
        } catch {
            return fallback;
        }
    }

    // ========================================================
    // 1. ระบบ Bookmark (เชื่อมกับหน้า Bookmark และซิงก์เมื่อกดเอาออก)
    // ========================================================
    const bookmarkBtn = document.getElementById("bookmarkBtn");

    function isLessonBookmarked() {
        const list = readJson(BOOKMARK_LIST_KEY, []);
        return Array.isArray(list) && (list.includes(BOOKMARK_ID) || list.includes(LESSON_ID));
    }

    function syncBookmarkButtonState() {
        if (!bookmarkBtn) return;
        const active = isLessonBookmarked();
        bookmarkBtn.classList.toggle("active", active);
        bookmarkBtn.setAttribute("aria-pressed", String(active));
        bookmarkBtn.title = active ? "บันทึกแล้ว (คลิกเพื่อนำออก)" : "บันทึกบทเรียนนี้";
    }

    function setLessonBookmarked(shouldSave) {
        let list = readJson(BOOKMARK_LIST_KEY, []);
        if (!Array.isArray(list)) list = [];
        const details = readJson(BOOKMARK_DETAILS_KEY, {});
        const safeDetails = details && typeof details === "object" ? { ...details } : {};

        if (shouldSave) {
            if (!list.includes(BOOKMARK_ID)) {
                list.push(BOOKMARK_ID);
            }
            safeDetails[BOOKMARK_ID] = {
                ...(safeDetails[BOOKMARK_ID] || {}),
                id: BOOKMARK_ID,
                title: LESSON_BOOKMARK_META.title,
                subtitle: LESSON_BOOKMARK_META.subtitle,
                category: LESSON_BOOKMARK_META.category,
                url: LESSON_BOOKMARK_META.url,
                image: LESSON_BOOKMARK_META.image,
                savedAt: Date.now()
            };
        } else {
            list = list.filter((id) => id !== BOOKMARK_ID && id !== LESSON_ID && id !== "FontPairing");
            delete safeDetails[BOOKMARK_ID];
            delete safeDetails[LESSON_ID];
            delete safeDetails["FontPairing"];
        }

        localStorage.setItem(BOOKMARK_LIST_KEY, JSON.stringify(list));
        localStorage.setItem(BOOKMARK_DETAILS_KEY, JSON.stringify(safeDetails));
        syncBookmarkButtonState();
        window.dispatchEvent(
            new CustomEvent(BOOKMARK_EVENT, {
                detail: { lessonId: BOOKMARK_ID, bookmarked: shouldSave }
            })
        );
    }

    if (bookmarkBtn) {
        syncBookmarkButtonState();
        bookmarkBtn.addEventListener("click", () => {
            setLessonBookmarked(!isLessonBookmarked());
        });
    }

    window.addEventListener("storage", (e) => {
        if (e.key === BOOKMARK_LIST_KEY || e.key === BOOKMARK_DETAILS_KEY) {
            syncBookmarkButtonState();
        }
    });
    window.addEventListener(BOOKMARK_EVENT, syncBookmarkButtonState);

    // ========================================================
    // 2. จัดการเมนู Hamburger & Dropdown (ทุกขนาดหน้าจอ)
    // ========================================================
    const mobileMenuBtn = document.getElementById("mobileMenuBtn");
    const navLinks = document.getElementById("navLinks");
    const dropdowns = document.querySelectorAll(".nav-dropdown");

    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const isOpen = navLinks.classList.toggle("active");
            mobileMenuBtn.classList.toggle("is-active", isOpen);
            mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
        });
    }

    dropdowns.forEach((dropdown) => {
        const trigger = dropdown.querySelector(".nav-item");
        if (!trigger) return;
        trigger.addEventListener("click", (e) => {
            const isUnclickable = trigger.classList.contains("unclickable");
            const isTouchOrSmallScreen = window.innerWidth <= 1024 || window.matchMedia("(hover: none)").matches;
            if (isUnclickable) {
                e.preventDefault();
            }
            if (isTouchOrSmallScreen || isUnclickable) {
                const isOpen = dropdown.classList.contains("open");
                dropdowns.forEach((other) => {
                    other.classList.remove("open");
                });
                if (!isOpen) {
                    dropdown.classList.add("open");
                }
            }
        });
    });

    document.addEventListener("click", (e) => {
        if (!e.target.closest(".navbar")) {
            dropdowns.forEach((dropdown) => dropdown.classList.remove("open"));
            if (navLinks && mobileMenuBtn) {
                navLinks.classList.remove("active");
                mobileMenuBtn.classList.remove("is-active");
                mobileMenuBtn.setAttribute("aria-expanded", "false");
            }
        }
    });

    // ========================================================
    // 3. นับความคืบหน้า 0% -> 100% แบบเรียลไทม์ + เชื่อม MyLearny.html
    // ========================================================
    let isRestartingNow = false;

    function saveProgressToStorage(percent, allowOverwrite = false) {
        const clamped = Math.min(100, Math.max(0, Math.round(percent)));
        const savedProgress = readJson("lessonProgress", {});
        const prev = Number(savedProgress[LESSON_ID] || 0);
        const nextVal = allowOverwrite ? clamped : Math.max(prev, clamped);
        savedProgress[LESSON_ID] = nextVal;
        localStorage.setItem("lessonProgress", JSON.stringify(savedProgress));
    }

    function calculateScrollPercent() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (docHeight <= 0) return 100;
        if (scrollTop + window.innerHeight >= document.documentElement.scrollHeight - 4) {
            return 100;
        }
        return Math.min(100, Math.max(0, Math.round((scrollTop / docHeight) * 100)));
    }

    function initLessonProgressLink() {
        const params = new URLSearchParams(window.location.search);
        const shouldRestart =
            params.get("reset") === "1" ||
            localStorage.getItem(`forceRestart_${LESSON_ID}`) === "true" ||
            localStorage.getItem(`forceRestart_${LEGACY_LESSON_ID}`) === "true";

        const savedProgress = readJson("lessonProgress", {});
        if (savedProgress[LEGACY_LESSON_ID] !== undefined && savedProgress[LESSON_ID] === undefined) {
            savedProgress[LESSON_ID] = savedProgress[LEGACY_LESSON_ID];
            localStorage.setItem("lessonProgress", JSON.stringify(savedProgress));
        }

        if (shouldRestart) {
            isRestartingNow = true;
            localStorage.removeItem(`forceRestart_${LESSON_ID}`);
            localStorage.removeItem(`forceRestart_${LEGACY_LESSON_ID}`);
            localStorage.removeItem(`scrollPos_${LESSON_ID}`);
            localStorage.removeItem(`scrollPos_${LEGACY_LESSON_ID}`);
            saveProgressToStorage(0, true);
            window.scrollTo({ top: 0, behavior: "instant" });
            setTimeout(() => {
                isRestartingNow = false;
            }, 300);
        } else {
            const initialPct = Number(savedProgress[LESSON_ID] || 0);
            const savedScrollPos = localStorage.getItem(`scrollPos_${LESSON_ID}`);
            if (savedScrollPos !== null && initialPct > 0 && initialPct < 100) {
                const targetY = parseInt(savedScrollPos, 10);
                if (!Number.isNaN(targetY) && targetY > 0) {
                    setTimeout(() => {
                        window.scrollTo({ top: targetY, behavior: "smooth" });
                    }, 120);
                }
            } else {
                const startPct = calculateScrollPercent();
                if (startPct > initialPct) {
                    saveProgressToStorage(startPct, false);
                }
            }
        }

        window.addEventListener(
            "scroll",
            () => {
                if (isRestartingNow) return;
                const scrollTop = Math.max(0, Math.round(window.scrollY || document.documentElement.scrollTop || 0));
                localStorage.setItem(`scrollPos_${LESSON_ID}`, String(scrollTop));
                saveProgressToStorage(calculateScrollPercent(), false);
            },
            { passive: true }
        );

        window.addEventListener("resize", () => {
            if (isRestartingNow) return;
            saveProgressToStorage(calculateScrollPercent(), false);
        });
    }

    initLessonProgressLink();

    // ========================================================
    // 4. ปุ่มคีย์บอร์ด 6 ตัว: คลิกสลับทีละปุ่ม & วนลูปเร็วขึ้น
    // ========================================================
    const keys = Array.from(document.querySelectorAll(".mini-key[data-key]"));
    let activeIndex = 0;
    function setActiveKey(index) {
        if (!keys.length) return;
        activeIndex = ((index % keys.length) + keys.length) % keys.length;
        keys.forEach((btn, idx) => {
            btn.classList.toggle("is-active", idx === activeIndex);
        });
    }
    keys.forEach((btn, idx) => {
        btn.addEventListener("click", () => {
            setActiveKey(idx);
        });
    });
    setActiveKey(0);
    setInterval(() => {
        setActiveKey(activeIndex + 1);
    }, 850);

    // ========================================================
    // 5. สร้างดาววิบวับบนพื้นหลังสีดำ
    // ========================================================
    const starryLayer = document.getElementById("starryLayer");
    if (starryLayer) {
        const starCount = window.innerWidth <= 480 ? 28 : 48;
        for (let i = 0; i < starCount; i++) {
            const star = document.createElement("span");
            star.className = "star-dot";
            const size = (Math.random() * 2.4 + 1.2).toFixed(1);
            star.style.width = `${size}px`;
            star.style.height = `${size}px`;
            star.style.top = `${(Math.random() * 96 + 2).toFixed(1)}%`;
            star.style.left = `${(Math.random() * 96 + 2).toFixed(1)}%`;
            star.style.setProperty("--twinkle-dur", `${(Math.random() * 2.5 + 1.8).toFixed(1)}s`);
            star.style.setProperty("--twinkle-delay", `${(Math.random() * 3).toFixed(1)}s`);
            starryLayer.appendChild(star);
        }
    }

    // ========================================================
    // 6. การ์ด 4 ช่อง Flip It
    // ========================================================
    const cardConfigs = {
        tl: {
            el: document.querySelector('.flip-card[data-card="tl"]'),
            axisClass: "flip-v",
            themes: ["theme-purple-green", "theme-forest-pink", "theme-coral-yellow"],
            positions: ["pos-top-left", "pos-mid-left", "pos-bottom-left"],
            intervalMs: 2800,
            step: 0
        },
        tr: {
            el: document.querySelector('.flip-card[data-card="tr"]'),
            axisClass: "flip-h",
            themes: ["theme-yellow-dark", "theme-coral-yellow", "theme-purple-green"],
            positions: ["pos-top-right", "pos-mid-right", "pos-bottom-right"],
            intervalMs: 3400,
            step: 1
        },
        bl: {
            el: document.querySelector('.flip-card[data-card="bl"]'),
            axisClass: "flip-v",
            themes: ["theme-forest-pink", "theme-purple-green", "theme-yellow-dark"],
            positions: ["pos-bottom-left", "pos-top-left", "pos-mid-left"],
            intervalMs: 3800,
            step: 2
        },
        br: {
            el: document.querySelector('.flip-card[data-card="br"]'),
            axisClass: "flip-h",
            themes: ["theme-coral-yellow", "theme-yellow-dark", "theme-forest-pink"],
            positions: ["pos-bottom-right", "pos-top-right", "pos-mid-right"],
            intervalMs: 3100,
            step: 1
        }
    };
    const allThemes = [
        "theme-purple-green",
        "theme-yellow-dark",
        "theme-forest-pink",
        "theme-coral-yellow"
    ];
    Object.values(cardConfigs).forEach((cfg) => {
        if (!cfg.el) return;
        cfg.el.classList.add(cfg.axisClass);
        const wordEl = cfg.el.querySelector(".card-word");
        function updateCard() {
            const theme = cfg.themes[cfg.step % cfg.themes.length];
            const pos = cfg.positions[cfg.step % cfg.positions.length];
            cfg.el.classList.add("is-flipping");
            setTimeout(() => {
                cfg.el.classList.remove(...allThemes);
                cfg.el.classList.add(theme);
                if (wordEl) {
                    wordEl.className = "card-word " + (cfg.el.classList.contains("card-tr") || cfg.el.classList.contains("card-br") ? "it-word" : "flip-word") + " " + pos;
                }
                cfg.el.classList.remove("is-flipping");
            }, 380);
        }
        updateCard();
        setInterval(() => {
            cfg.step += 1;
            updateCard();
        }, cfg.intervalMs);
        cfg.el.addEventListener("click", () => {
            cfg.step += 1;
            updateCard();
        });
    });

    // ========================================================
    // 7. Lightbox กดรูปให้ใหญ่ขึ้น
    // ========================================================
    const zoomModal = document.createElement("div");
    zoomModal.className = "image-zoom-modal";
    zoomModal.setAttribute("role", "dialog");
    zoomModal.setAttribute("aria-modal", "true");
    zoomModal.setAttribute("aria-label", "ขยายรูปภาพ");
    zoomModal.innerHTML = `
        <div class="image-zoom-content">
            <button type="button" class="image-zoom-close" id="closeZoomBtn" aria-label="ปิดรูปขยาย">&times;</button>
            <img src="" alt="" class="image-zoom-img" id="zoomModalImg">
        </div>
    `;
    document.body.appendChild(zoomModal);
    const zoomModalImg = document.getElementById("zoomModalImg");
    const closeZoomBtn = document.getElementById("closeZoomBtn");
    function closeZoomModal() {
        zoomModal.classList.remove("is-open");
        if (zoomModalImg) zoomModalImg.src = "";
    }
    function openZoomModal(imgEl) {
        if (!imgEl || !imgEl.src || imgEl.style.display === "none") return;
        if (zoomModalImg) {
            zoomModalImg.src = imgEl.src;
            zoomModalImg.alt = imgEl.alt || "รูปขยาย";
        }
        zoomModal.classList.add("is-open");
    }
    if (closeZoomBtn) {
        closeZoomBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            closeZoomModal();
        });
    }
    zoomModal.addEventListener("click", () => closeZoomModal());
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && zoomModal.classList.contains("is-open")) closeZoomModal();
    });

    // ========================================================
    // 8. ตัวควบคุมสไลด์ (Carousel) ทั้ง 3 บท
    // ========================================================
    function createCarouselController({
        viewportId,
        slideSelector,
        dotSelector,
        prevBtnId,
        nextBtnId,
        intervalMs = 3500
    }) {
        const viewport = document.getElementById(viewportId);
        const slides = Array.from(document.querySelectorAll(slideSelector));
        const dots = Array.from(document.querySelectorAll(dotSelector));
        const prevBtn = document.getElementById(prevBtnId);
        const nextBtn = document.getElementById(nextBtnId);
        let currentIndex = 0;
        function fitViewportToSlide(slide) {
            if (!viewport || !slide) return;
            const img = slide.querySelector(".carousel-img");
            const maxWidth = viewport.parentElement ? viewport.parentElement.clientWidth - 92 : 600;
            const safeMaxWidth = Math.max(180, maxWidth);
            const maxHeight = window.innerWidth <= 768 ? 300 : 440;
            if (img && img.naturalWidth > 0 && img.naturalHeight > 0 && img.style.display !== "none") {
                const natW = img.naturalWidth;
                const natH = img.naturalHeight;
                const scale = Math.min(safeMaxWidth / natW, maxHeight / natH, 1);
                const fittedW = Math.round(natW * scale);
                const fittedH = Math.round(natH * scale);
                img.style.width = `${fittedW}px`;
                img.style.height = `${fittedH}px`;
                viewport.style.width = `${fittedW}px`;
                viewport.style.height = `${fittedH}px`;
            } else if (img) {
                img.style.width = "100%";
                img.style.height = "auto";
                viewport.style.width = "100%";
                viewport.style.height = "auto";
            }
        }
        function goToSlide(index) {
            if (!slides.length) return;
            currentIndex = ((index % slides.length) + slides.length) % slides.length;
            slides.forEach((slide, idx) => {
                const active = idx === currentIndex;
                slide.classList.toggle("is-active", active);
                if (active) requestAnimationFrame(() => fitViewportToSlide(slide));
            });
            dots.forEach((dot, idx) => {
                dot.classList.toggle("is-active", idx === currentIndex);
            });
        }
        let timer = setInterval(() => {
            if (!zoomModal.classList.contains("is-open") && slides.length > 1) {
                goToSlide(currentIndex + 1);
            }
        }, intervalMs);
        function resetTimer() {
            clearInterval(timer);
            timer = setInterval(() => {
                if (!zoomModal.classList.contains("is-open") && slides.length > 1) {
                    goToSlide(currentIndex + 1);
                }
            }, intervalMs);
        }
        slides.forEach((slide) => {
            const img = slide.querySelector(".carousel-img");
            if (img) {
                img.addEventListener("load", () => {
                    if (slide.classList.contains("is-active")) fitViewportToSlide(slide);
                });
                img.addEventListener("click", (e) => {
                    e.stopPropagation();
                    if (zoomModal.classList.contains("is-open")) closeZoomModal();
                    else openZoomModal(img);
                });
            }
        });
        window.addEventListener("resize", () => {
            const activeSlide = slides[currentIndex];
            if (activeSlide) fitViewportToSlide(activeSlide);
        });
        if (prevBtn) {
            prevBtn.addEventListener("click", () => {
                goToSlide(currentIndex - 1);
                resetTimer();
            });
        }
        if (nextBtn) {
            nextBtn.addEventListener("click", () => {
                goToSlide(currentIndex + 1);
                resetTimer();
            });
        }
        dots.forEach((dot, idx) => {
            dot.addEventListener("click", () => {
                goToSlide(idx);
                resetTimer();
            });
        });
        goToSlide(0);
    }
    createCarouselController({
        viewportId: "carouselViewport",
        slideSelector: "#carouselViewport .carousel-slide",
        dotSelector: "#carouselDots .carousel-dot",
        prevBtnId: "prevSlideBtn",
        nextBtnId: "nextSlideBtn"
    });
    createCarouselController({
        viewportId: "carouselViewport2",
        slideSelector: "#carouselViewport2 .carousel-slide",
        dotSelector: "#carouselDots2 .carousel-dot",
        prevBtnId: "prevSlideBtn2",
        nextBtnId: "nextSlideBtn2"
    });
    createCarouselController({
        viewportId: "carouselViewport3",
        slideSelector: "#carouselViewport3 .carousel-slide",
        dotSelector: "#carouselDots3 .carousel-dot",
        prevBtnId: "prevSlideBtn3",
        nextBtnId: "nextSlideBtn3"
    });

    // ========================================================
    // 9. ปุ่มดินสอ (Pencil Navigation)
    // ========================================================
    const topicTargets = {
        "topic-1": { panel: document.getElementById("lessonDetailPanel"), box: document.getElementById("lessonDetailBox") },
        "topic-2": { panel: document.getElementById("lessonDetailPanel2"), box: document.getElementById("lessonDetailBox2") },
        "topic-3": { panel: document.getElementById("lessonDetailPanel3"), box: document.getElementById("lessonDetailBox3") }
    };
    const pencilButtons = document.querySelectorAll(".pencil-row[data-topic]");
    pencilButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const topicKey = btn.getAttribute("data-topic");
            const willEnlarge = !btn.classList.contains("is-enlarged");
            pencilButtons.forEach((item) => item.classList.remove("is-enlarged"));
            Object.values(topicTargets).forEach((t) => { if (t.box) t.box.classList.remove("is-enlarged"); });
            if (willEnlarge) {
                btn.classList.add("is-enlarged");
                const target = topicTargets[topicKey];
                if (target && target.box) target.box.classList.add("is-enlarged");
                if (target && target.panel) {
                    setTimeout(() => {
                        target.panel.scrollIntoView({ behavior: "smooth", block: "start" });
                    }, 140);
                }
            }
        });
    });

    // ========================================================
    // 10. ระบบกิจกรรม FONT PAIRING STUDIO (WORKSHOP)
    // ========================================================
    const uploadZone = document.getElementById("uploadZone");
    const bgImageInput = document.getElementById("bgImageInput");
    const uploadPrompt = document.getElementById("uploadPrompt");
    const uploadPreviewBar = document.getElementById("uploadPreviewBar");
    const uploadedFileName = document.getElementById("uploadedFileName");
    const removeImgBtn = document.getElementById("removeImgBtn");
    const pairCards = document.querySelectorAll(".pair-option-card");
    const btnConfirmPair = document.getElementById("btnConfirmPair");
    const confirmStatusText = document.getElementById("confirmStatusText");
    const headerTextInput = document.getElementById("headerTextInput");
    const bodyTextInput = document.getElementById("bodyTextInput");
    const btnGenerateArt = document.getElementById("btnGenerateArt");
    const canvasStage = document.getElementById("canvasStage");
    const canvasBgOverlay = document.getElementById("canvasBgOverlay");
    const canvasTitleText = document.getElementById("canvasTitleText");
    const canvasBodyText = document.getElementById("canvasBodyText");
    const currentFontBadge = document.getElementById("currentFontBadge");
    let selectedPairKey = "pair-1";
    let activePairKey = "pair-1";
    let uploadedImgElement = null;
    let layoutStep = 0;
    const pairNames = {
        "pair-1": "Clean & Warm (Prompt)",
        "pair-2": "Formal & Elegant (Playfair + Prompt)",
        "pair-3": "Playful & Creative (Charm + Prompt)",
        "pair-4": "Modern & Tech (Chakra Petch + Prompt)"
    };
    const pairClasses = {
        "pair-1": "font-pair-p1",
        "pair-2": "font-pair-p2",
        "pair-3": "font-pair-p3",
        "pair-4": "font-pair-p4"
    };
    const layoutClasses = [
        "layout-bottom-left",
        "layout-center",
        "layout-top-left",
        "layout-bottom-center"
    ];
    function handleImageFile(file) {
        if (!file || !file.type.startsWith("image/")) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            canvasStage.style.backgroundImage = `url('${e.target.result}')`;
            uploadedFileName.textContent = file.name;
            uploadPrompt.style.display = "none";
            uploadPreviewBar.style.display = "flex";
            const img = new Image();
            img.onload = () => {
                uploadedImgElement = img;
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
    if (uploadZone && bgImageInput) {
        uploadZone.addEventListener("click", (e) => {
            if (e.target.closest("#removeImgBtn")) return;
            bgImageInput.click();
        });
        uploadZone.addEventListener("dragover", (e) => {
            e.preventDefault();
            uploadZone.style.borderColor = "#ff6a00";
        });
        uploadZone.addEventListener("dragleave", () => {
            uploadZone.style.borderColor = "#cbd5e1";
        });
        uploadZone.addEventListener("drop", (e) => {
            e.preventDefault();
            uploadZone.style.borderColor = "#cbd5e1";
            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                handleImageFile(e.dataTransfer.files[0]);
            }
        });
        bgImageInput.addEventListener("change", () => {
            if (bgImageInput.files && bgImageInput.files[0]) {
                handleImageFile(bgImageInput.files[0]);
            }
        });
    }
    if (removeImgBtn) {
        removeImgBtn.addEventListener("click", () => {
            canvasStage.style.backgroundImage = "none";
            bgImageInput.value = "";
            uploadedImgElement = null;
            uploadPrompt.style.display = "flex";
            uploadPreviewBar.style.display = "none";
        });
    }
    pairCards.forEach((card) => {
        card.addEventListener("click", () => {
            pairCards.forEach((c) => c.classList.remove("selected"));
            card.classList.add("selected");
            selectedPairKey = card.getAttribute("data-pair");
        });
    });
    if (btnConfirmPair) {
        btnConfirmPair.addEventListener("click", () => {
            activePairKey = selectedPairKey;
            confirmStatusText.textContent = `เลือกแล้ว: ${pairNames[activePairKey] || ""}`;
            canvasStage.classList.remove("font-pair-p1", "font-pair-p2", "font-pair-p3", "font-pair-p4");
            canvasStage.classList.add(pairClasses[activePairKey]);
            if (currentFontBadge) {
                currentFontBadge.textContent = `Font: ${pairNames[activePairKey]}`;
            }
        });
    }
    function getImageBrightness(img) {
        if (!img) return 110;
        try {
            const tempCanvas = document.createElement("canvas");
            const ctx = tempCanvas.getContext("2d");
            tempCanvas.width = 32;
            tempCanvas.height = 32;
            ctx.drawImage(img, 0, 0, 32, 32);
            const data = ctx.getImageData(0, 0, 32, 32).data;
            let total = 0;
            for (let i = 0; i < data.length; i += 4) {
                total += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            }
            return total / (data.length / 4);
        } catch (err) {
            return 110;
        }
    }
    if (btnGenerateArt) {
        btnGenerateArt.addEventListener("click", () => {
            const headText = headerTextInput.value.trim() || "Design Up Studio";
            const bodyText = bodyTextInput.value.trim() || "เรียนรู้เทคนิคการเลือกจับคู่ฟอนต์อย่างมืออาชีพ";
            canvasTitleText.textContent = headText;
            canvasBodyText.textContent = bodyText;
            canvasStage.classList.remove("font-pair-p1", "font-pair-p2", "font-pair-p3", "font-pair-p4");
            canvasStage.classList.add(pairClasses[activePairKey]);
            const nextLayout = layoutClasses[layoutStep % layoutClasses.length];
            layoutStep += 1;
            canvasStage.classList.remove(...layoutClasses);
            canvasStage.classList.add(nextLayout);
            const brightness = getImageBrightness(uploadedImgElement);
            if (canvasBgOverlay) {
                if (brightness > 165) {
                    canvasBgOverlay.style.background = "rgba(15, 23, 42, 0.42)";
                } else if (brightness < 75) {
                    canvasBgOverlay.style.background = "rgba(15, 23, 42, 0.18)";
                } else {
                    canvasBgOverlay.style.background = "rgba(15, 23, 42, 0.28)";
                }
            }
            canvasStage.scrollIntoView({ behavior: "smooth", block: "center" });
        });
    }

    // ========================================================
    // 11. ระบบเล่นวิดีโอ 3 คลิป + Interactive Timestamps & Key Takeaways
    // ========================================================
    function initFontVideoModal() {
        const localVideoData = {
            "fp-video-1": {
                src: "TypographyBasics.mp4",
                youtubeUrl: "https://www.youtube.com/watch?v=ECI-nKRUsKc",
                title: "10 เทคนิคเลือกและจัดฟอนต์ให้สมดุล",
                channel: "Gift Lee",
                timestamps: [
                    { time: "00:20", seconds: 20, label: "ความต่างระหว่าง Serif, Sans-serif, Script และ Display" },
                    { time: "02:10", seconds: 130, label: "Anatomy ของตัวอักษรที่ส่งผลต่อการอ่าน" },
                    { time: "04:15", seconds: 255, label: "ตัวอย่างการจับคู่ฟอนต์หัวข้อกับเนื้อหา" }
                ],
                takeaways: [
                    "เข้าใจคาแรกเตอร์ของฟอนต์แต่ละประเภทก่อนจับคู่ใช้งานร่วมกัน",
                    "เลือกฟอนต์เนื้อหาที่โปร่งและอ่านง่ายโดยไม่ใช้ฟอนต์ประดิษฐ์ยาวๆ"
                ]
            },
            "fp-video-2": {
                src: "BodyText.mp4",
                youtubeUrl: "https://www.youtube.com/watch?v=7I3BrV16Y-o&t=381s",
                title: "เลือกฟอนต์เนื้อความ (Body Text) ให้อ่านสบาย",
                channel: "Cadson Demak",
                timestamps: [
                    { time: "00:30", seconds: 30, label: "คุมจำนวนฟอนต์ให้อยู่ในกรอบ 2–3 แบบ" },
                    { time: "03:05", seconds: 185, label: "สร้าง Hierarchy ด้วยขนาด น้ำหนัก และสี" },
                    { time: "06:21", seconds: 381, label: "ข้อควรระวังในการเลือกฟอนต์เนื้อความยาว" }
                ],
                takeaways: [
                    "ความต่างของขนาดและน้ำหนักช่วยแยกหัวข้อออกจากเนื้อหาได้ชัดเจน",
                    "หลีกเลี่ยงการจับคู่ฟอนต์ที่ใกล้เคียงกันเกินไปจนดูเหมือนพิมพ์พลาด"
                ]
            },
            "fp-video-3": {
                src: "Tutorial.mp4",
                youtubeUrl: "https://www.youtube.com/watch?v=1OnglwIW1DY&t=89s",
                title: "จับคู่ฟอนต์ให้เข้ากับ Mood ของงานออกแบบ",
                channel: "Kittl",
                timestamps: [
                    { time: "00:45", seconds: 45, label: "โทน Clean & Warm สำหรับคาเฟ่และไลฟ์สไตล์" },
                    { time: "01:29", seconds: 89, label: "การปรับคู่ฟอนต์ให้ตรง Mood & Context" },
                    { time: "07:10", seconds: 430, label: "โทน Playful & Modern สำหรับโปสเตอร์และโซเชียล" }
                ],
                takeaways: [
                    "ปรับคู่ฟอนต์ให้สอดคล้องกับอารมณ์ของเรื่องและกลุ่มผู้ชม",
                    "ทดสอบการอ่านบนขนาดจริงของหน้างานก่อนสรุปผล"
                ]
            }
        };
        const modal = document.getElementById("videoPlayerModal");
        const closeBtn = document.getElementById("closeVideoModalBtn");
        const videoEl = document.getElementById("localVideoPlayer");
        const titleEl = document.getElementById("modalVideoTitle");
        const channelEl = document.getElementById("modalVideoChannel");
        const ytLinkEl = document.getElementById("youtubeExternalLink");
        const tsListEl = document.getElementById("timestampList");
        const taListEl = document.getElementById("takeawayList");
        const cards = Array.from(document.querySelectorAll(".youtube-card[data-video-id]"));
        if (!modal || !videoEl || !cards.length) return;
        function highlightActiveTimestamp() {
            if (!tsListEl) return;
            const current = videoEl.currentTime || 0;
            const buttons = tsListEl.querySelectorAll(".timestamp-btn-item");
            let activeIndex = -1;
            buttons.forEach((btn, idx) => {
                const sec = Number(btn.getAttribute("data-seconds") || 0);
                if (current >= sec) {
                    activeIndex = idx;
                }
            });
            buttons.forEach((btn, idx) => {
                btn.classList.toggle("is-active", idx === activeIndex);
            });
        }
        function openLocalVideoModal(videoId) {
            const data = localVideoData[videoId];
            if (!data) return;
            if (titleEl) titleEl.textContent = data.title;
            if (channelEl) channelEl.textContent = `ช่อง: ${data.channel}`;
            if (ytLinkEl) ytLinkEl.href = data.youtubeUrl;
            videoEl.pause();
            videoEl.removeAttribute("autoplay");
            videoEl.src = data.src;
            videoEl.load();
            if (tsListEl) {
                tsListEl.innerHTML = "";
                data.timestamps.forEach((item) => {
                    const li = document.createElement("li");
                    const btn = document.createElement("button");
                    btn.type = "button";
                    btn.className = "timestamp-btn-item";
                    btn.setAttribute("data-seconds", String(item.seconds));
                    btn.innerHTML = `<span class="ts-badge">▶ ${item.time}</span><span class="ts-label-text">${item.label}</span>`;
                    btn.addEventListener("click", () => {
                        videoEl.currentTime = item.seconds;
                        videoEl.play().catch(() => {});
                        highlightActiveTimestamp();
                    });
                    li.appendChild(btn);
                    tsListEl.appendChild(li);
                });
            }
            if (taListEl) {
                taListEl.innerHTML = "";
                data.takeaways.forEach((point) => {
                    const li = document.createElement("li");
                    li.textContent = point;
                    taListEl.appendChild(li);
                });
            }
            modal.style.display = "flex";
            document.body.style.overflow = "hidden";
        }
        function closeLocalVideoModal() {
            videoEl.pause();
            videoEl.removeAttribute("src");
            videoEl.load();
            modal.style.display = "none";
            document.body.style.overflow = "";
        }
        videoEl.addEventListener("timeupdate", highlightActiveTimestamp);
        cards.forEach((card) => {
            card.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                const vid = card.getAttribute("data-video-id");
                openLocalVideoModal(vid);
            });
        });
        if (closeBtn) {
            closeBtn.addEventListener("click", closeLocalVideoModal);
        }
        modal.addEventListener("click", (e) => {
            if (e.target === modal) {
                closeLocalVideoModal();
            }
        });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && modal.style.display === "flex") {
                closeLocalVideoModal();
            }
        });
    }
    initFontVideoModal();
    if (canvasStage) {
        canvasStage.classList.add("font-pair-p1");
    }

    // ========================================================
    // 12. สุ่มสร้างดาววิบวับด้านหลังแถบล่าง (Footer Stars Layer)
    // ========================================================
    const starsContainerFooter = document.getElementById("starsContainerFooter");
    if (starsContainerFooter) {
        starsContainerFooter.innerHTML = "";
        const starCount = window.innerWidth <= 480 ? 28 : 45;
        for (let i = 0; i < starCount; i++) {
            const star = document.createElement("div");
            star.className = "footer-star-dot";
            const topPos = Math.random() * 100;
            const leftPos = Math.random() * 100;
            const size = Math.random() * 3 + 1.5;
            const duration = Math.random() * 2.5 + 1.5;
            const delay = Math.random() * 2;
            star.style.cssText = `
                position: absolute;
                top: ${topPos}%;
                left: ${leftPos}%;
                width: ${size}px;
                height: ${size}px;
                background-color: #ffffff;
                border-radius: 50%;
                box-shadow: 0 0 6px rgba(255, 255, 255, 0.8);
                opacity: ${Math.random() * 0.7 + 0.3};
                animation: footerStarBlink ${duration}s ${delay}s infinite alternate ease-in-out;
                pointer-events: none;
            `;
            starsContainerFooter.appendChild(star);
        }
    }
});