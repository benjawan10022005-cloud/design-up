document.addEventListener("DOMContentLoaded", () => {
    const LESSON_ID = "Layout";
    const LEGACY_LESSON_ID = "lesson-layout";
    const BOOKMARK_LIST_KEY = "bookmarkedLessons";
    const BOOKMARK_DETAILS_KEY = "bookmarkedLessonDetails";
    const BOOKMARK_EVENT = "designup:bookmarks-updated";

    const LESSON_META = {
        id: LESSON_ID,
        title: "จัดวางภาพและข้อความให้น่าอ่าน",
        subtitle: "บาลานซ์สัดส่วนภาพ ข้อความ และพื้นที่ว่างอย่างลงตัว",
        category: "Design",
        url: "Layout.html",
        image: "Layout.png"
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
    // 1. ระบบ Bookmark (เชื่อมกับหน้า Bookmark และซิงก์เมื่อเอาออก)
    // ========================================================
    const bookmarkBtn = document.getElementById("bookmarkBtn");

    function isLessonBookmarked() {
        const list = readJson(BOOKMARK_LIST_KEY, []);
        return Array.isArray(list) && list.includes(LESSON_ID);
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
            if (!list.includes(LESSON_ID)) {
                list.push(LESSON_ID);
            }
            safeDetails[LESSON_ID] = {
                ...(safeDetails[LESSON_ID] || {}),
                id: LESSON_ID,
                title: LESSON_META.title,
                subtitle: LESSON_META.subtitle,
                category: LESSON_META.category,
                url: LESSON_META.url,
                image: LESSON_META.image,
                savedAt: Date.now()
            };
        } else {
            list = list.filter((id) => id !== LESSON_ID && id !== LEGACY_LESSON_ID);
            delete safeDetails[LESSON_ID];
            delete safeDetails[LEGACY_LESSON_ID];
        }

        localStorage.setItem(BOOKMARK_LIST_KEY, JSON.stringify(list));
        localStorage.setItem(BOOKMARK_DETAILS_KEY, JSON.stringify(safeDetails));
        syncBookmarkButtonState();
        window.dispatchEvent(
            new CustomEvent(BOOKMARK_EVENT, {
                detail: { lessonId: LESSON_ID, bookmarked: shouldSave }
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
    // 2. จัดการเมนู Hamburger & Dropdown (มือถือ / ไอแพด / เดสก์ท็อป)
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
            const isTouchOrSmallScreen = window.matchMedia("(max-width: 1024px), (hover: none)").matches;
            if (isUnclickable) {
                e.preventDefault();
            }
            if (isTouchOrSmallScreen || isUnclickable) {
                const isOpen = dropdown.classList.contains("open");
                dropdowns.forEach((other) => {
                    other.classList.remove("open");
                    const otherTrigger = other.querySelector(".nav-item");
                    if (otherTrigger) {
                        otherTrigger.setAttribute("aria-expanded", "false");
                    }
                });
                if (!isOpen) {
                    dropdown.classList.add("open");
                    trigger.setAttribute("aria-expanded", "true");
                }
            }
        });
    });

    document.addEventListener("click", (e) => {
        if (!e.target.closest(".navbar")) {
            dropdowns.forEach((dropdown) => {
                dropdown.classList.remove("open");
                const trigger = dropdown.querySelector(".nav-item");
                if (trigger) {
                    trigger.setAttribute("aria-expanded", "false");
                }
            });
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
    // 4. ดาววิบวับบนแถบสีดำ + โดนหรือแตะแล้วขยายตัวออก
    // ========================================================
    const starsLayer = document.getElementById("twinkleStarsLayer");
    if (starsLayer) {
        const starCount = window.innerWidth <= 480 ? 24 : 36;
        for (let i = 0; i < starCount; i++) {
            const dot = document.createElement("span");
            dot.className = "star-dot";
            const size = (Math.random() * 2.2 + 1.2).toFixed(1);
            const left = (Math.random() * 100).toFixed(2);
            const top = (Math.random() * 100).toFixed(2);
            const dur = (Math.random() * 3 + 2.2).toFixed(2);
            const delay = (Math.random() * 3.5).toFixed(2);
            dot.style.width = `${size}px`;
            dot.style.height = `${size}px`;
            dot.style.left = `${left}%`;
            dot.style.top = `${top}%`;
            dot.style.setProperty("--dur", `${dur}s`);
            dot.style.setProperty("--delay", `${delay}s`);
            starsLayer.appendChild(dot);
        }
    }

    const rubikStage = document.getElementById("rubikPlanesStage");
    if (rubikStage) {
        rubikStage.addEventListener("click", () => {
            rubikStage.classList.toggle("is-expanded");
        });
        rubikStage.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                rubikStage.classList.toggle("is-expanded");
            }
        });
    }

    // ========================================================
    // 5. Smooth Scroll สำหรับป้ายบอกทาง 5 บทเรียน
    // ========================================================
    const signpostLinks = document.querySelectorAll(".signpost-item");
    signpostLinks.forEach((link) => {
        link.addEventListener("click", (e) => {
            const targetId = link.getAttribute("href");
            if (targetId && targetId.startsWith("#")) {
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    e.preventDefault();
                    targetElement.scrollIntoView({ behavior: "smooth" });
                }
            }
        });
    });

    // ========================================================
    // 6. Activity: ปริศนาจับคู่เส้นไกด์
    // ========================================================
    const canvas = document.getElementById("detectiveCanvas");
    const pieceFocal = document.getElementById("pieceFocal");
    const pieceHeadline = document.getElementById("pieceHeadline");
    const pieceCaption = document.getElementById("pieceCaption");
    const headlineText = document.getElementById("headlineText");
    const captionText = document.getElementById("captionText");
    const gazeClueText = document.getElementById("gazeClueText");
    const guessFeedback = document.getElementById("guessFeedback");
    const toggleGuideBtn = document.getElementById("toggleGuideBtn");
    const resetBoardBtn = document.getElementById("resetBoardBtn");
    const balanceBadge = document.getElementById("balanceStatusBadge");
    const shiftFeedbackBox = document.getElementById("shiftFeedbackBox");
    const caseTabs = document.querySelectorAll(".case-tab");
    const guessBtns = document.querySelectorAll(".guess-btn");
    const guideLayers = document.querySelectorAll(".guide-layer");

    if (canvas && pieceFocal && pieceHeadline && pieceCaption) {
        const casesData = {
            poster: {
                answer: "golden-spiral",
                answerLabel: "Golden Spiral",
                headline: "LIGHT & SPACE",
                caption: "นิทรรศการแสงและพื้นที่ว่าง • 12–28 ธ.ค.",
                photoMode: false,
                gaze: "จุดเด่น → พาดหัวใหญ่ → คำบรรยายมุมล่าง",
                positions: {
                    focal: { left: 44, top: 38 },
                    headline: { left: 10, top: 14 },
                    caption: { left: 18, top: 80 }
                }
            },
            photo: {
                answer: "symmetry",
                answerLabel: "Symmetry",
                headline: "MIRROR HORIZON",
                caption: "ภาพถ่ายสมมาตรสะท้อนเงา • ชุดแสงยามเย็น",
                photoMode: true,
                gaze: "แกนกลางภาพ → ซ้ายและขวา → คำบรรยายมุมล่าง",
                positions: {
                    focal: { left: 31, top: 38 },
                    headline: { left: 22, top: 13 },
                    caption: { left: 22, top: 80 }
                }
            }
        };

        let currentCaseKey = "poster";
        let selectedGuess = "";
        let guidesVisible = false;

        function applyPositions() {
            const pos = casesData[currentCaseKey].positions;
            pieceFocal.style.left = `${pos.focal.left}%`;
            pieceFocal.style.top = `${pos.focal.top}%`;
            pieceHeadline.style.left = `${pos.headline.left}%`;
            pieceHeadline.style.top = `${pos.headline.top}%`;
            pieceCaption.style.left = `${pos.caption.left}%`;
            pieceCaption.style.top = `${pos.caption.top}%`;
            evaluateBalance();
        }

        function setGuideLayer(guideKey) {
            guideLayers.forEach((layer) => {
                layer.classList.toggle("is-active", layer.dataset.guide === guideKey);
            });
        }

        function updateGuideVisibility() {
            canvas.classList.toggle("guides-visible", guidesVisible);
            toggleGuideBtn.setAttribute("aria-pressed", String(guidesVisible));
            toggleGuideBtn.textContent = guidesVisible ? "ซ่อนเส้นไกด์" : "เปิดเส้นไกด์";
        }

        function evaluateBalance() {
            const pos = casesData[currentCaseKey].positions;
            const focalLeft = parseFloat(pieceFocal.style.left) || pos.focal.left;
            const focalTop = parseFloat(pieceFocal.style.top) || pos.focal.top;
            const headLeft = parseFloat(pieceHeadline.style.left) || pos.headline.left;
            const headTop = parseFloat(pieceHeadline.style.top) || pos.headline.top;
            const deltaFocal = Math.hypot(focalLeft - pos.focal.left, focalTop - pos.focal.top);
            const deltaHead = Math.hypot(headLeft - pos.headline.left, headTop - pos.headline.top);
            const shifted = deltaFocal > 6 || deltaHead > 6;

            if (!shifted) {
                balanceBadge.textContent = "สมดุลพอดี";
                balanceBadge.classList.remove("is-shifted");
                shiftFeedbackBox.classList.remove("alert");
                shiftFeedbackBox.textContent = "ลากวงกลมจุดเด่นหรือพาดหัวไปวางจุดอื่น แล้วลากกลับมา";
                return;
            }

            balanceBadge.textContent = "หลุดจากเส้นไกด์";
            balanceBadge.classList.add("is-shifted");
            shiftFeedbackBox.classList.add("alert");
            if (focalLeft < 20) {
                shiftFeedbackBox.textContent = "น้ำหนักเอียงซ้ายและชนขอบ — ลากกลับมาวางจุดเดิมเพื่อดูความสมดุล";
            } else if (focalLeft > 56) {
                shiftFeedbackBox.textContent = "น้ำหนักเทไปทางขวา — ลากกลับมาวางจุดเดิมเพื่อดูความสมดุล";
            } else {
                shiftFeedbackBox.textContent = "จังหวะสายตาเปลี่ยนไป — ลากกลับมาวางบนเส้นไกด์เดิม";
            }
        }

        function loadCase(caseKey) {
            currentCaseKey = caseKey;
            const data = casesData[caseKey];
            caseTabs.forEach((tab) => {
                const isActive = tab.dataset.case === caseKey;
                tab.classList.toggle("active", isActive);
                tab.setAttribute("aria-selected", String(isActive));
            });
            headlineText.textContent = data.headline;
            captionText.textContent = data.caption;
            gazeClueText.textContent = data.gaze;
            pieceFocal.classList.toggle("photo-mode", data.photoMode);
            selectedGuess = "";
            guessBtns.forEach((btn) => btn.classList.remove("selected"));
            guessFeedback.textContent = "เลือกคำตอบเพื่อทาย";
            guidesVisible = false;
            updateGuideVisibility();
            setGuideLayer(data.answer);
            applyPositions();
        }

        caseTabs.forEach((tab) => {
            tab.addEventListener("click", () => {
                loadCase(tab.dataset.case);
            });
        });

        guessBtns.forEach((btn) => {
            btn.addEventListener("click", () => {
                selectedGuess = btn.dataset.guess;
                guessBtns.forEach((b) => b.classList.toggle("selected", b === btn));
                const data = casesData[currentCaseKey];
                setGuideLayer(selectedGuess);
                if (selectedGuess === data.answer) {
                    guessFeedback.textContent = `ตรงกับ ${data.answerLabel}!`;
                } else {
                    guessFeedback.textContent = `ลองดู ${btn.textContent} หรือกดเปิดเส้นไกด์`;
                }
            });
        });

        toggleGuideBtn.addEventListener("click", () => {
            const data = casesData[currentCaseKey];
            if (!guidesVisible) {
                setGuideLayer(selectedGuess || data.answer);
            }
            guidesVisible = !guidesVisible;
            updateGuideVisibility();
        });

        resetBoardBtn.addEventListener("click", () => {
            applyPositions();
        });

        function enableDrag(el) {
            let isDragging = false;
            let startX = 0;
            let startY = 0;
            let origLeftPx = 0;
            let origTopPx = 0;

            el.addEventListener("pointerdown", (e) => {
                isDragging = true;
                el.setPointerCapture(e.pointerId);
                startX = e.clientX;
                startY = e.clientY;
                origLeftPx = el.offsetLeft;
                origTopPx = el.offsetTop;
            });

            el.addEventListener("pointermove", (e) => {
                if (!isDragging) return;
                const rect = canvas.getBoundingClientRect();
                const dx = e.clientX - startX;
                const dy = e.clientY - startY;
                const maxLeft = Math.max(0, rect.width - el.offsetWidth);
                const maxTop = Math.max(0, rect.height - el.offsetHeight);
                const nextLeftPx = Math.min(maxLeft, Math.max(0, origLeftPx + dx));
                const nextTopPx = Math.min(maxTop, Math.max(0, origTopPx + dy));
                el.style.left = `${((nextLeftPx / rect.width) * 100).toFixed(1)}%`;
                el.style.top = `${((nextTopPx / rect.height) * 100).toFixed(1)}%`;
                evaluateBalance();
            });

            const stopDrag = () => {
                isDragging = false;
            };
            el.addEventListener("pointerup", stopDrag);
            el.addEventListener("pointercancel", stopDrag);
        }

        [pieceFocal, pieceHeadline, pieceCaption].forEach(enableDrag);
        loadCase("poster");
    }

    // ========================================================
    // 6.5 ระบบเล่นวิดีโอ 3 คลิป + Interactive Timestamps & Key Takeaways
    // ========================================================
    function initVideoModal() {
        const localVideoData = {
            "a5KYlHNKQB8": {
                src: "Beginning.mp4",
                youtubeUrl: "https://www.youtube.com/watch?v=a5KYlHNKQB8",
                title: "เริ่มต้นการออกแบบกราฟิก: เลย์เอาต์และองค์ประกอบ",
                channel: "LearnFree",
                timestamps: [
                    { time: "00:15", seconds: 15, label: "พื้นฐานการจัดวางองค์ประกอบบนหน้างาน" },
                    { time: "01:45", seconds: 105, label: "ลำดับความสำคัญ (Hierarchy) และการจัดกลุ่ม" },
                    { time: "03:30", seconds: 210, label: "การใช้พื้นที่ว่าง (Whitespace) ให้หน้างานอ่านง่าย" }
                ],
                takeaways: [
                    "จัดลำดับความสำคัญของหัวข้อและเนื้อหาให้ชัดเจนเพื่อนำสายตาผู้ดู",
                    "เว้นระยะห่างและพื้นที่ว่างให้พอดีเพื่อลดความรกและเพิ่มความน่าอ่าน"
                ]
            },
            "MYlgj1hwcYw": {
                src: "7Rules.mp4",
                youtubeUrl: "https://www.youtube.com/watch?v=MYlgj1hwcYw",
                title: "7 Rules of Cinematic Framing and Composition",
                channel: "Kellan Reck",
                timestamps: [
                    { time: "00:40", seconds: 40, label: "การจัดเฟรมภาพและจุดโฟกัสในซีน" },
                    { time: "03:15", seconds: 195, label: "การใช้เส้นนำสายตาและสมดุลในภาพ" },
                    { time: "06:20", seconds: 380, label: "การคุมระยะห่างและบรรยากาศของเฟรม" }
                ],
                takeaways: [
                    "การวางตำแหน่งตัวแบบและองค์ประกอบช่วยกำหนดอารมณ์และความลึกของภาพ",
                    "เส้นนำสายตาและพื้นที่ว่างช่วยพาสายตาไปยังจุดสำคัญได้ลื่นไหลขึ้น"
                ]
            },
            "PKfZ1gnVJ44": {
                src: "TheFULL.mp4",
                youtubeUrl: "https://www.youtube.com/watch?v=PKfZ1gnVJ44",
                title: "The FULL 2026 Guide To Layout & Composition For Designers!",
                channel: "Satori Graphics",
                timestamps: [
                    { time: "01:00", seconds: 60, label: "ภาพรวมโครงสร้าง Layout และระบบกริด" },
                    { time: "08:30", seconds: 510, label: "การจัดสมดุลและจังหวะสายตาในงานออกแบบ" },
                    { time: "18:00", seconds: 1080, label: "การประยุกต์ใช้กับงานกราฟิกและสื่อสิ่งพิมพ์" }
                ],
                takeaways: [
                    "โครงสร้างกริดและระยะห่างที่สม่ำเสมอช่วยให้ layout ดูเป็นระบบและมืออาชีพ",
                    "ทำความเข้าใจหลักการก่อนปรับแต่งจะช่วยให้จัดวางงานได้ยืดหยุ่นขึ้น"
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
            if (ytLinkEl) ytLinkEl.href = data.youtubeUrl || `https://www.youtube.com/watch?v=${videoId}`;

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
            if (!document.querySelector(".mood-modal-backdrop.is-open")) {
                document.body.style.overflow = "";
            }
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

    initVideoModal();

    // ========================================================
    // 7. ดาววิบวับด้านหลังแถบล่าง (Footer)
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