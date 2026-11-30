document.addEventListener("DOMContentLoaded", () => {
    const LESSON_ID = "lesson-creative";
    const LESSON_BOOKMARK_ID = "creative-ideas";

    // ========================================================
    // 1. ระบบ Bookmark (กดได้ชัวร์ 100% บันทึกลง localStorage ทันที)
    // ========================================================
    const bookmarkBtn = document.getElementById("bookmarkBtn");

    function safeReadJson(key, fallback) {
        try {
            const parsed = JSON.parse(localStorage.getItem(key));
            return parsed ?? fallback;
        } catch {
            return fallback;
        }
    }

    function isLessonBookmarked() {
        const list = safeReadJson(BOOKMARK_LIST_KEY, []);
        if (Array.isArray(list) && (list.includes(LESSON_BOOKMARK_ID) || list.includes("Creative"))) {
            return true;
        }
        const altList = safeReadJson(ALT_BOOKMARK_KEY, []);
        return Array.isArray(altList) && altList.some(
            (item) => item && (item.id === LESSON_BOOKMARK_ID || item.id === "Creative")
        );
    }

    function setLessonBookmarked(shouldSave) {
        let list = safeReadJson(BOOKMARK_LIST_KEY, []);
        list = Array.isArray(list) ? [...list] : [];
        const details = safeReadJson(BOOKMARK_DETAILS_KEY, {});
        let altList = safeReadJson(ALT_BOOKMARK_KEY, []);
        altList = Array.isArray(altList) ? [...altList] : [];

        if (shouldSave) {
            if (!list.includes(LESSON_BOOKMARK_ID)) list.push(LESSON_BOOKMARK_ID);
            details[LESSON_BOOKMARK_ID] = {
                ...LESSON_BOOKMARK_META,
                savedAt: details[LESSON_BOOKMARK_ID]?.savedAt || Date.now()
            };
            altList = [
                { ...LESSON_BOOKMARK_META, savedAt: Date.now() },
                ...altList.filter((i) => i && i.id !== LESSON_BOOKMARK_ID && i.id !== "Creative")
            ];
        } else {
            list = list.filter((id) => id !== LESSON_BOOKMARK_ID && id !== "Creative");
            delete details[LESSON_BOOKMARK_ID];
            delete details["Creative"];
            altList = altList.filter((i) => i && i.id !== LESSON_BOOKMARK_ID && i.id !== "Creative");
        }

        localStorage.setItem(BOOKMARK_LIST_KEY, JSON.stringify(list));
        localStorage.setItem(BOOKMARK_DETAILS_KEY, JSON.stringify(details));
        localStorage.setItem(ALT_BOOKMARK_KEY, JSON.stringify(altList));

        window.dispatchEvent(new CustomEvent(BOOKMARK_UPDATE_EVENT, {
            detail: { lessonId: LESSON_BOOKMARK_ID, bookmarked: shouldSave }
        }));
        window.dispatchEvent(new CustomEvent("designup:bookmarks-changed", {
            detail: { bookmarks: altList }
        }));
    }

    function syncBookmarkButtons() {
        if (!bookmarkBtn) return;
        const saved = isLessonBookmarked();
        bookmarkBtn.classList.toggle("active", saved);
        bookmarkBtn.setAttribute("aria-pressed", String(saved));
        bookmarkBtn.title = saved ? "นำออกจากบุ๊กมาร์ก" : "บันทึกบทเรียนนี้";
    }

    if (bookmarkBtn) {
        bookmarkBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            const nextState = !isLessonBookmarked();
            setLessonBookmarked(nextState);
            syncBookmarkButtons();
        });
    }

    window.addEventListener(BOOKMARK_UPDATE_EVENT, syncBookmarkButtons);
    window.addEventListener("designup:bookmarks-changed", syncBookmarkButtons);
    window.addEventListener("storage", (e) => {
        if ([BOOKMARK_LIST_KEY, BOOKMARK_DETAILS_KEY, ALT_BOOKMARK_KEY].includes(e.key)) {
            syncBookmarkButtons();
        }
    });
    syncBookmarkButtons();

    // ========================================================
    // 2. สุ่มสร้างดาววิบวับบนพื้นหลังสีดำส่วนหัว
    // ========================================================
    const twinkleStarsEl = document.getElementById("twinkleStars");
    if (twinkleStarsEl) {
        const starCount = 45;
        for (let i = 0; i < starCount; i++) {
            const star = document.createElement("span");
            star.className = "star-dot";
            const size = (Math.random() * 2.5 + 1.5).toFixed(1);
            star.style.width = `${size}px`;
            star.style.height = `${size}px`;
            star.style.top = `${(Math.random() * 96 + 2).toFixed(1)}%`;
            star.style.left = `${(Math.random() * 98 + 1).toFixed(1)}%`;
            star.style.animationDelay = `${(Math.random() * 2.6).toFixed(2)}s`;
            star.style.animationDuration = `${(Math.random() * 1.8 + 1.8).toFixed(2)}s`;
            twinkleStarsEl.appendChild(star);
        }
    }

    // ========================================================
    // 3. สไลด์รูปภาพ 8 ภาพ วนลูปอัตโนมัติ (ทุก 350ms)
    // ========================================================
    const slideImgEl = document.getElementById("ideaSlideImg");
    const IDEA_SLIDES = ["p1.png", "p2.png", "p3.png", "p4.png", "p5.png", "p6.png", "p7.png", "p8.png"];
    if (slideImgEl) {
        let currentIndex = 0;
        setInterval(() => {
            currentIndex = (currentIndex + 1) % IDEA_SLIDES.length;
            slideImgEl.src = IDEA_SLIDES[currentIndex];
        }, 350);
    }

    // ========================================================
    // 4. คลิกที่คั่นหนังสือ 3D เพื่อเลื่อนไปยังบทเรียน
    // ========================================================
    const bmStrips = document.querySelectorAll(".bm-long-strip");
    const lessonPanels = document.querySelectorAll(".lesson-detail-panel");
    bmStrips.forEach((strip) => {
        strip.addEventListener("click", () => {
            const isAlreadyActive = strip.classList.contains("active");
            bmStrips.forEach((s) => s.classList.remove("active"));
            lessonPanels.forEach((p) => p.classList.remove("highlighted"));

            if (!isAlreadyActive) {
                strip.classList.add("active");
            }
            const targetPanel = document.getElementById(`lesson-detail-${strip.dataset.lesson}`);
            if (targetPanel) {
                if (!isAlreadyActive) targetPanel.classList.add("highlighted");
                targetPanel.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    });

    // ========================================================
    // 5. Workshop บทเรียนที่ 4: สุ่มโจทย์ + Live Practice Canvas
    // ========================================================
    const PROMPT_POOL = [
        { topic: "โปรโมตกาแฟ", audience: "คนนอนดึก", constraint: "สไตล์มินิมอล", headline: "ตื่นสดชื่นกลางดึกแบบไม่ใจสั่น", subline: "แก้วเอสเปรสโซ่ + ดวงจันทร์เสี้ยว • โฟกัสต่อได้อีก 3 ชั่วโมง" },
        { topic: "แคมเปญอ่านหนังสือวันหยุด", audience: "นักศึกษาสายชิล", constraint: "ใช้ไม่เกิน 3 สี", headline: "วันหยุดนี้... ให้หน้ากระดาษพาไปพัก", subline: "มุมหน้าต่างรับลม + เล่มโปรด • อ่านจบสบายๆ ในบ่ายเดียว" },
        { topic: "เชิญชวนเดินป่าชมธรรมชาติ", audience: "คนอยากฮีลใจ", constraint: "เน้นพื้นที่ว่างเยอะ", headline: "วางมือถือ แล้วฟังเสียงใบไม้ไหว", subline: "เส้นทางเดินสั้นๆ + ลมเย็นยามเช้า • รีเซตพลังให้ตัวเอง" },
        { topic: "แนะนำเครื่องดื่มชาสมุนไพร", audience: "วัยทำงานหน้าจอ", constraint: "โปสเตอร์แนวตั้งสะอาดตา", headline: "พักสายตาจากจอ มาจิบอุ่นๆ กัน", subline: "กลิ่นหอมละมุน + จังหวะหายใจช้าลง • พร้อมลุยงานต่อ" }
    ];

    let activePrompt = PROMPT_POOL[0];
    let activeTool = "mindmap";
    let activePalette = { bg: "#18181b", card: "#27272a", text: "#fef08a", accent: "#facc15" };

    const randomPromptBtn = document.getElementById("randomPromptBtn");
    const specTopicEl = document.getElementById("specTopic");
    const specAudienceEl = document.getElementById("specAudience");
    const specConstraintEl = document.getElementById("specConstraint");
    const toolTabBtns = document.querySelectorAll(".tool-tab-btn");
    const mindmapFields = document.getElementById("mindmapFields");
    const scamperFields = document.getElementById("scamperFields");
    const paletteChips = document.querySelectorAll(".palette-chip");
    const fontChoiceSelect = document.getElementById("fontChoiceSelect");
    const renderLayoutBtn = document.getElementById("renderLayoutBtn");
    const canvasStatusBadge = document.getElementById("canvasStatusBadge");
    const draftPosterPreview = document.getElementById("draftPosterPreview");
    const draftToolTag = document.getElementById("draftToolTag");
    const draftHeadline = document.getElementById("draftHeadline");
    const draftSubline = document.getElementById("draftSubline");
    const draftBriefFooter = document.getElementById("draftBriefFooter");

    function renderDraftCanvas(customHeadline, customSubline) {
        if (!draftPosterPreview) return;
        draftPosterPreview.style.setProperty("--draft-bg", activePalette.bg);
        draftPosterPreview.style.setProperty("--draft-card", activePalette.card);
        draftPosterPreview.style.setProperty("--draft-text", activePalette.text);
        draftPosterPreview.style.setProperty("--draft-accent", activePalette.accent);
        if (fontChoiceSelect) draftPosterPreview.style.setProperty("--draft-font", fontChoiceSelect.value);
        if (draftToolTag) draftToolTag.textContent = activeTool === "mindmap" ? "MIND MAP DRAFT" : "SCAMPER DRAFT";
        if (draftHeadline) draftHeadline.textContent = customHeadline;
        if (draftSubline) draftSubline.textContent = customSubline;
        if (draftBriefFooter) draftBriefFooter.textContent = `โจทย์: ${activePrompt.topic} + ${activePrompt.audience} + ${activePrompt.constraint}`;
    }

    if (randomPromptBtn) {
        let promptIdx = 0;
        randomPromptBtn.addEventListener("click", () => {
            promptIdx = (promptIdx + 1) % PROMPT_POOL.length;
            activePrompt = PROMPT_POOL[promptIdx];
            if (specTopicEl) specTopicEl.textContent = activePrompt.topic;
            if (specAudienceEl) specAudienceEl.textContent = activePrompt.audience;
            if (specConstraintEl) specConstraintEl.textContent = activePrompt.constraint;
            renderDraftCanvas(activePrompt.headline, activePrompt.subline);
            if (canvasStatusBadge) canvasStatusBadge.textContent = "สุ่มโจทย์ใหม่แล้ว พร้อมลงแคนวาส";
        });
    }

    toolTabBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            toolTabBtns.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            activeTool = btn.dataset.tool || "mindmap";
            if (mindmapFields && scamperFields) {
                mindmapFields.classList.toggle("active", activeTool === "mindmap");
                scamperFields.classList.toggle("active", activeTool === "scamper");
            }
        });
    });

    paletteChips.forEach((chip) => {
        chip.addEventListener("click", () => {
            paletteChips.forEach((c) => c.classList.remove("active"));
            chip.classList.add("active");
            activePalette = {
                bg: chip.dataset.bg || "#18181b",
                card: chip.dataset.card || "#27272a",
                text: chip.dataset.text || "#fef08a",
                accent: chip.dataset.accent || "#facc15"
            };
            renderDraftCanvas(draftHeadline?.textContent, draftSubline?.textContent);
        });
    });

    if (renderLayoutBtn) {
        renderLayoutBtn.addEventListener("click", () => {
            let headlineText = activePrompt.headline;
            let sublineText = activePrompt.subline;

            if (activeTool === "mindmap") {
                const centerVal = document.getElementById("mmCenter")?.value.trim();
                const b1Val = document.getElementById("mmBranch1")?.value.trim();
                const b2Val = document.getElementById("mmBranch2")?.value.trim();
                if (centerVal) headlineText = centerVal;
                const combined = [b1Val, b2Val].filter(Boolean).join(" • ");
                if (combined) sublineText = combined;
            } else {
                const subVal = document.getElementById("scSubstitute")?.value.trim();
                const combVal = document.getElementById("scCombine")?.value.trim();
                const revVal = document.getElementById("scReverse")?.value.trim();
                if (revVal) headlineText = revVal;
                const combined = [subVal, combVal].filter(Boolean).join(" • ");
                if (combined) sublineText = combined;
            }

            renderDraftCanvas(headlineText, sublineText);
            if (canvasStatusBadge) canvasStatusBadge.textContent = "อัปเดตร่างเลย์เอาต์บนแคนวาสแล้ว";
        });
    }

    // ========================================================
    // 6. ระบบเล่นวิดีโอ 3 คลิป + Modal Timestamps & Key Takeaways
    // ========================================================
    const localVideoData = {
        "UZ_peeloxAA": {
            src: "Nextcore.mp4",
            youtubeUrl: "https://www.youtube.com/watch?v=UZ_peeloxAA",
            title: "How to generate the most Creative Ideas (even if you are not creative)",
            channel: "Nextcore",
            timestamps: [
                { time: "00:00", seconds: 0, label: "ทำลายความเชื่อผิดๆ ว่าความคิดสร้างสรรค์มีเฉพาะคนมีพรสวรรค์" },
                { time: "00:40", seconds: 40, label: "หลักการเชื่อมโยงสิ่งที่มีอยู่เดิมให้เกิดมุมมองใหม่" },
                { time: "01:20", seconds: 80, label: "วิธีฝึกตั้งคำถามและรวบรวมวัตถุดิบไอเดียให้ใช้งานได้จริง" }
            ],
            takeaways: [
                "ความคิดสร้างสรรค์ไม่ใช่พรสวรรค์ติดตัว แต่เป็นทักษะการเชื่อมโยงข้อมูลที่ฝึกฝนได้",
                "ยิ่งสะสมคลังไอเดียและแรงบันดาลใจมากเท่าไร ยิ่งต่อยอดงานใหม่ได้ไวขึ้น"
            ]
        },
        "qD7DXMtGs1g": {
            src: "Awesomind.mp4",
            youtubeUrl: "https://www.youtube.com/watch?v=qD7DXMtGs1g",
            title: "How to Generate the Most Creative Ideas (No Talent Required)",
            channel: "Awesomind",
            timestamps: [
                { time: "00:00", seconds: 0, label: "สาเหตุที่คิดงานไม่ออกเมื่อกดดันตัวเองให้สมบูรณ์แบบทันที" },
                { time: "00:45", seconds: 45, label: "เทคนิคการจดบันทึกและจับคู่ไอเดียแบบไม่ต้องพึ่งพรสวรรค์" },
                { time: "01:35", seconds: 95, label: "วิธีคัดกรองไอเดียดิบให้กลายเป็นคอนเซปต์ที่โดดเด่น" }
            ],
            takeaways: [
                "แยกขั้นตอนการระดมไอเดียออกจากการตัดสิน เพื่อให้สมองกล้าคิดนอกกรอบ",
                "การนำ 2 แนวคิดที่ไม่เกี่ยวข้องกันมาผสมกัน ช่วยสร้างคอนเซปต์ที่สดใหม่ได้เสมอ"
            ]
        },
        "2j0eNzcJCIw": {
            src: "AlsoNut.mp4",
            youtubeUrl: "https://www.youtube.com/watch?v=2j0eNzcJCIw",
            title: "Never Worry about \"Creativity\" Again.",
            channel: "AlsoNut",
            timestamps: [
                { time: "00:00", seconds: 0, label: "ทำไมความกังวลเรื่อง 'กลัวไม่ครีเอทีฟ' ถึงทำให้สมองตัน" },
                { time: "02:30", seconds: 150, label: "เปลี่ยนมุมมองจากการสร้างสิ่งใหม่จากศูนย์ เป็นการดัดแปลงและต่อยอด" },
                { time: "05:45", seconds: 345, label: "ระบบการทำงานที่ช่วยให้ผลิตไอเดียได้สม่ำเสมอโดยไม่หมดไฟ" }
            ],
            takeaways: [
                "ไม่ต้องรอให้เกิดแรงบันดาลใจ แต่ให้สร้างระบบการค้นคว้าและทดลองทำอย่างต่อเนื่อง",
                "งานออกแบบที่ดีเกิดจากการสังเกต เก็บข้อมูล และนำมาตีความใหม่ให้ตรงจุดประสงค์"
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
    const videoCards = document.querySelectorAll(".youtube-card[data-video-id]");

    function openVideoModal(videoId) {
        const data = localVideoData[videoId];
        if (!data || !modal || !videoEl) return;
        if (titleEl) titleEl.textContent = data.title;
        if (channelEl) channelEl.textContent = `ช่อง: ${data.channel}`;
        if (ytLinkEl) ytLinkEl.href = data.youtubeUrl;

        videoEl.pause();
        videoEl.src = data.src;
        videoEl.load();

        if (tsListEl) {
            tsListEl.innerHTML = "";
            data.timestamps.forEach((item) => {
                const li = document.createElement("li");
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "timestamp-btn-item";

                btn.innerHTML = `<span class="ts-badge">▶ ${item.time}</span><span class="ts-label-text">${item.label}</span>`;
                btn.addEventListener("click", () => {
                    videoEl.currentTime = item.seconds;
                    videoEl.play().catch(() => {});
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

    function closeVideoModal() {
        if (!modal || !videoEl) return;
        videoEl.pause();
        videoEl.removeAttribute("src");
        modal.style.display = "none";
        document.body.style.overflow = "";
    }

    videoCards.forEach((card) => {
        card.addEventListener("click", () => openVideoModal(card.getAttribute("data-video-id")));
    });

    if (closeBtn) closeBtn.addEventListener("click", closeVideoModal);
    if (modal) {
        modal.addEventListener("click", (e) => {
            if (e.target === modal) closeVideoModal();
        });
    }

    // ========================================================
    // 7. ดาววิบวับในส่วน Footer
    // ========================================================
    const starsContainerFooter = document.getElementById("starsContainerFooter");
    if (starsContainerFooter) {
        const starCount = 45;
        for (let i = 0; i < starCount; i++) {
            const star = document.createElement("div");
            star.className = "footer-star-dot";
            const size = Math.random() * 3 + 1.5;
            star.style.cssText = `
                position: absolute;
                top: ${Math.random() * 100}%;
                left: ${Math.random() * 100}%;
                width: ${size}px;
                height: ${size}px;
                background-color: #ffffff;
                border-radius: 50%;
                opacity: ${Math.random() * 0.7 + 0.3};
                animation: footerStarBlink ${Math.random() * 2.5 + 1.5}s ${Math.random() * 2}s infinite alternate ease-in-out;
                pointer-events: none;
            `;
            starsContainerFooter.appendChild(star);
        }
    }
});
document.addEventListener("DOMContentLoaded", () => {
    const LESSON_ID = "Creative";
    const LESSON_BOOKMARK_ID = "creative-ideas";
    const PROGRESS_STORAGE_KEY = "lessonProgress";
    const BOOKMARK_LIST_KEY = "bookmarkedLessons";
    const BOOKMARK_DETAILS_KEY = "bookmarkedLessonDetails";
    const ALT_BOOKMARK_KEY = "designup_bookmarks";
    const BOOKMARK_UPDATE_EVENT = "designup:bookmarks-updated";

    const LESSON_BOOKMARK_META = {
        id: LESSON_BOOKMARK_ID,
        title: "เทคนิคการหาไอเดีย",
        subtitle: "ปลดล็อกความคิดสร้างสรรค์และต่อยอดไอเดียใหม่ๆ ได้ไม่ตัน",
        category: "Tools",
        url: "Creative.html",
        image: "Creative.png"
    };

    // ========================================================
    // 0. เมนู Dropdown รองรับทั้ง Hover และ Tap บนมือถือ/iPad
    // ========================================================
    const navDropdowns = document.querySelectorAll(".nav-dropdown");
    navDropdowns.forEach((dropdown) => {
        const trigger = dropdown.querySelector(".nav-item");
        if (!trigger) return;
        trigger.addEventListener("click", (e) => {
            const isTouchOrSmall = window.innerWidth <= 1024 || window.matchMedia("(hover: none)").matches;
            if (isTouchOrSmall && dropdown.querySelector(".dropdown-menu")) {
                const isOpen = dropdown.classList.contains("open");
                if (!isOpen) {
                    e.preventDefault();
                    navDropdowns.forEach((d) => d.classList.remove("open"));
                    dropdown.classList.add("open");
                }
            }
        });
    });
    document.addEventListener("click", (e) => {
        if (!e.target.closest(".nav-dropdown")) {
            navDropdowns.forEach((d) => d.classList.remove("open"));
        }
    });

    // ========================================================
    // 1. ระบบ Bookmark (เพิ่ม/เอาออก ซิงก์กับ Bookmark.html ทันที)
    // ========================================================
    const bookmarkBtn = document.getElementById("bookmarkBtn");

    function safeReadJson(key, fallback) {
        try {
            const parsed = JSON.parse(localStorage.getItem(key));
            return parsed ?? fallback;
        } catch {
            return fallback;
        }
    }

    function isLessonBookmarked() {
        const list = safeReadJson(BOOKMARK_LIST_KEY, []);
        if (Array.isArray(list) && list.includes(LESSON_BOOKMARK_ID)) return true;
        const altList = safeReadJson(ALT_BOOKMARK_KEY, []);
        return Array.isArray(altList) && altList.some(
            (item) => item && (item.id === LESSON_BOOKMARK_ID || item.id === "Creative")
        );
    }

    function setLessonBookmarked(shouldSave) {
        let list = safeReadJson(BOOKMARK_LIST_KEY, []);
        list = Array.isArray(list) ? [...list] : [];
        const details = safeReadJson(BOOKMARK_DETAILS_KEY, {});
        let altList = safeReadJson(ALT_BOOKMARK_KEY, []);
        altList = Array.isArray(altList) ? [...altList] : [];

        if (shouldSave) {
            if (!list.includes(LESSON_BOOKMARK_ID)) list.push(LESSON_BOOKMARK_ID);
            details[LESSON_BOOKMARK_ID] = {
                ...LESSON_BOOKMARK_META,
                savedAt: details[LESSON_BOOKMARK_ID]?.savedAt || Date.now()
            };
            altList = [
                { ...LESSON_BOOKMARK_META, savedAt: Date.now() },
                ...altList.filter((i) => i && i.id !== LESSON_BOOKMARK_ID && i.id !== "Creative")
            ];
        } else {
            list = list.filter((id) => id !== LESSON_BOOKMARK_ID && id !== "Creative");
            delete details[LESSON_BOOKMARK_ID];
            delete details["Creative"];
            altList = altList.filter((i) => i && i.id !== LESSON_BOOKMARK_ID && i.id !== "Creative");
        }

        localStorage.setItem(BOOKMARK_LIST_KEY, JSON.stringify(list));
        localStorage.setItem(BOOKMARK_DETAILS_KEY, JSON.stringify(details));
        localStorage.setItem(ALT_BOOKMARK_KEY, JSON.stringify(altList));

        window.dispatchEvent(new CustomEvent(BOOKMARK_UPDATE_EVENT, {
            detail: { lessonId: LESSON_BOOKMARK_ID, bookmarked: shouldSave }
        }));
        window.dispatchEvent(new CustomEvent("designup:bookmarks-changed", {
            detail: { bookmarks: altList }
        }));
    }

    function syncBookmarkButtons() {
        if (!bookmarkBtn) return;
        const saved = isLessonBookmarked();
        bookmarkBtn.classList.toggle("active", saved);
        bookmarkBtn.setAttribute("aria-pressed", String(saved));
        bookmarkBtn.title = saved ? "นำออกจากบุ๊กมาร์ก" : "บันทึกบทเรียนนี้";
    }

    if (bookmarkBtn) {
        bookmarkBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            const nextState = !isLessonBookmarked();
            setLessonBookmarked(nextState);
            syncBookmarkButtons();
        });
    }

    window.addEventListener(BOOKMARK_UPDATE_EVENT, syncBookmarkButtons);
    window.addEventListener("designup:bookmarks-changed", syncBookmarkButtons);
    window.addEventListener("storage", (e) => {
        if ([BOOKMARK_LIST_KEY, BOOKMARK_DETAILS_KEY, ALT_BOOKMARK_KEY].includes(e.key)) {
            syncBookmarkButtons();
        }
    });
    syncBookmarkButtons();

    // ========================================================
    // 1.5 ระบบนับความคืบหน้า 0% - 100% แบบเรียลไทม์ -> My Learny
    // ========================================================
    const urlParams = new URLSearchParams(window.location.search);
    const forceResetParam = urlParams.get("reset") === "1";
    const forceRestartFlag = localStorage.getItem(`forceRestart_${LESSON_ID}`) === "true";

    let maxPercentReached = 0;
    let isRestartLockActive = false;

    function readProgressMap() {
        const parsed = safeReadJson(PROGRESS_STORAGE_KEY, {});
        return parsed && typeof parsed === "object" ? parsed : {};
    }

    function saveLessonProgress(percent) {
        const clamped = Math.min(100, Math.max(0, Math.round(percent)));
        const progressMap = readProgressMap();
        const prev = Number(progressMap[LESSON_ID] || 0);
        const nextPercent = isRestartLockActive ? clamped : Math.max(prev, clamped);

        progressMap[LESSON_ID] = nextPercent;
        localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progressMap));
        localStorage.setItem(`scrollPos_${LESSON_ID}`, String(window.scrollY || 0));

        try {
            const records = safeReadJson("myLearningRecords", {});
            records[LESSON_ID] = {
                ...(records[LESSON_ID] || {}),
                id: LESSON_ID,
                title: "Creative Idea Generation",
                progress: nextPercent,
                status: nextPercent >= 100 ? "completed" : "in-progress",
                updatedAt: Date.now()
            };
            localStorage.setItem("myLearningRecords", JSON.stringify(records));
        } catch {
            // ignore
        }
    }

    function computeScrollPercent() {
        const docEl = document.documentElement;
        const scrollTop = window.scrollY || docEl.scrollTop || 0;
        const maxScrollable = Math.max(0, docEl.scrollHeight - window.innerHeight);
        if (maxScrollable <= 4) return 100;
        if (scrollTop + window.innerHeight >= docEl.scrollHeight - 6) return 100;
        return Math.min(100, Math.max(0, Math.round((scrollTop / maxScrollable) * 100)));
    }

    function handleRealtimeScrollProgress() {
        const currentPct = computeScrollPercent();
        if (isRestartLockActive && currentPct > 2) {
            isRestartLockActive = false;
            localStorage.removeItem(`forceRestart_${LESSON_ID}`);
        }
        maxPercentReached = isRestartLockActive ? currentPct : Math.max(maxPercentReached, currentPct);
        saveLessonProgress(maxPercentReached);
    }

    if (forceResetParam || forceRestartFlag) {
        isRestartLockActive = true;
        maxPercentReached = 0;
        localStorage.removeItem(`forceRestart_${LESSON_ID}`);
        saveLessonProgress(0);
        window.scrollTo({ top: 0, behavior: "instant" });
        if (forceResetParam && window.history && window.history.replaceState) {
            const cleanUrl = window.location.pathname + window.location.hash;
            window.history.replaceState({}, "", cleanUrl);
        }
    } else {
        const existingPct = Number(readProgressMap()[LESSON_ID] || 0);
        maxPercentReached = Number.isFinite(existingPct) ? existingPct : 0;
        saveLessonProgress(computeScrollPercent());
    }

    let scrollRafId = null;
    window.addEventListener("scroll", () => {
        if (scrollRafId) return;
        scrollRafId = window.requestAnimationFrame(() => {
            handleRealtimeScrollProgress();
            scrollRafId = null;
        });
    }, { passive: true });
    window.addEventListener("resize", handleRealtimeScrollProgress, { passive: true });

    // ========================================================
    // 2. สุ่มสร้างดาววิบวับบนพื้นหลังสีดำส่วนหัว
    // ========================================================
    const twinkleStarsEl = document.getElementById("twinkleStars");
    if (twinkleStarsEl) {
        const starCount = window.innerWidth <= 480 ? 28 : 45;
        for (let i = 0; i < starCount; i++) {
            const star = document.createElement("span");
            star.className = "star-dot";
            const size = (Math.random() * 2.5 + 1.5).toFixed(1);
            star.style.width = `${size}px`;
            star.style.height = `${size}px`;
            star.style.top = `${(Math.random() * 96 + 2).toFixed(1)}%`;
            star.style.left = `${(Math.random() * 98 + 1).toFixed(1)}%`;
            star.style.animationDelay = `${(Math.random() * 2.6).toFixed(2)}s`;
            star.style.animationDuration = `${(Math.random() * 1.8 + 1.8).toFixed(2)}s`;
            twinkleStarsEl.appendChild(star);
        }
    }

    // ========================================================
    // 3. สไลด์รูปภาพ 8 ภาพ วนลูปอัตโนมัติ (ทุก 350ms)
    // ========================================================
    const slideImgEl = document.getElementById("ideaSlideImg");
    const IDEA_SLIDES = ["p1.png", "p2.png", "p3.png", "p4.png", "p5.png", "p6.png", "p7.png", "p8.png"];
    if (slideImgEl) {
        let currentIndex = 0;
        setInterval(() => {
            currentIndex = (currentIndex + 1) % IDEA_SLIDES.length;
            slideImgEl.src = IDEA_SLIDES[currentIndex];
        }, 350);
    }

    // ========================================================
    // 4. คลิกที่คั่นหนังสือ 3D เพื่อเลื่อนไปยังบทเรียน
    // ========================================================
    const bmStrips = document.querySelectorAll(".bm-long-strip");
    const lessonPanels = document.querySelectorAll(".lesson-detail-panel");
    bmStrips.forEach((strip) => {
        strip.addEventListener("click", () => {
            const isAlreadyActive = strip.classList.contains("active");
            bmStrips.forEach((s) => s.classList.remove("active"));
            lessonPanels.forEach((p) => p.classList.remove("highlighted"));
            if (!isAlreadyActive) {
                strip.classList.add("active");
            }
            const targetPanel = document.getElementById(`lesson-detail-${strip.dataset.lesson}`);
            if (targetPanel) {
                if (!isAlreadyActive) targetPanel.classList.add("highlighted");
                targetPanel.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    });

    // ========================================================
    // 5. Workshop บทเรียนที่ 4: สุ่มโจทย์ + Live Practice Canvas
    // ========================================================
    const PROMPT_POOL = [
        { topic: "โปรโมตกาแฟ", audience: "คนนอนดึก", constraint: "สไตล์มินิมอล", headline: "ตื่นสดชื่นกลางดึกแบบไม่ใจสั่น", subline: "แก้วเอสเปรสโซ่ + ดวงจันทร์เสี้ยว • โฟกัสต่อได้อีก 3 ชั่วโมง" },
        { topic: "แคมเปญอ่านหนังสือวันหยุด", audience: "นักศึกษาสายชิล", constraint: "ใช้ไม่เกิน 3 สี", headline: "วันหยุดนี้... ให้หน้ากระดาษพาไปพัก", subline: "มุมหน้าต่างรับลม + เล่มโปรด • อ่านจบสบายๆ ในบ่ายเดียว" },
        { topic: "เชิญชวนเดินป่าชมธรรมชาติ", audience: "คนอยากฮีลใจ", constraint: "เน้นพื้นที่ว่างเยอะ", headline: "วางมือถือ แล้วฟังเสียงใบไม้ไหว", subline: "เส้นทางเดินสั้นๆ + ลมเย็นยามเช้า • รีเซตพลังให้ตัวเอง" },
        { topic: "แนะนำเครื่องดื่มชาสมุนไพร", audience: "วัยทำงานหน้าจอ", constraint: "โปสเตอร์แนวตั้งสะอาดตา", headline: "พักสายตาจากจอ มาจิบอุ่นๆ กัน", subline: "กลิ่นหอมละมุน + จังหวะหายใจช้าลง • พร้อมลุยงานต่อ" }
    ];
    let activePrompt = PROMPT_POOL[0];
    let activeTool = "mindmap";
    let activePalette = { bg: "#18181b", card: "#27272a", text: "#fef08a", accent: "#facc15" };

    const randomPromptBtn = document.getElementById("randomPromptBtn");
    const specTopicEl = document.getElementById("specTopic");
    const specAudienceEl = document.getElementById("specAudience");
    const specConstraintEl = document.getElementById("specConstraint");
    const toolTabBtns = document.querySelectorAll(".tool-tab-btn");
    const mindmapFields = document.getElementById("mindmapFields");
    const scamperFields = document.getElementById("scamperFields");
    const paletteChips = document.querySelectorAll(".palette-chip");
    const fontChoiceSelect = document.getElementById("fontChoiceSelect");
    const renderLayoutBtn = document.getElementById("renderLayoutBtn");
    const canvasStatusBadge = document.getElementById("canvasStatusBadge");
    const draftPosterPreview = document.getElementById("draftPosterPreview");
    const draftToolTag = document.getElementById("draftToolTag");
    const draftHeadline = document.getElementById("draftHeadline");
    const draftSubline = document.getElementById("draftSubline");
    const draftBriefFooter = document.getElementById("draftBriefFooter");

    function renderDraftCanvas(customHeadline, customSubline) {
        if (!draftPosterPreview) return;
        draftPosterPreview.style.setProperty("--draft-bg", activePalette.bg);
        draftPosterPreview.style.setProperty("--draft-card", activePalette.card);
        draftPosterPreview.style.setProperty("--draft-text", activePalette.text);
        draftPosterPreview.style.setProperty("--draft-accent", activePalette.accent);
        if (fontChoiceSelect) draftPosterPreview.style.setProperty("--draft-font", fontChoiceSelect.value);
        if (draftToolTag) draftToolTag.textContent = activeTool === "mindmap" ? "MIND MAP DRAFT" : "SCAMPER DRAFT";
        if (draftHeadline) draftHeadline.textContent = customHeadline;
        if (draftSubline) draftSubline.textContent = customSubline;
        if (draftBriefFooter) draftBriefFooter.textContent = `โจทย์: ${activePrompt.topic} + ${activePrompt.audience} + ${activePrompt.constraint}`;
    }

    if (randomPromptBtn) {
        let promptIdx = 0;
        randomPromptBtn.addEventListener("click", () => {
            promptIdx = (promptIdx + 1) % PROMPT_POOL.length;
            activePrompt = PROMPT_POOL[promptIdx];
            if (specTopicEl) specTopicEl.textContent = activePrompt.topic;
            if (specAudienceEl) specAudienceEl.textContent = activePrompt.audience;
            if (specConstraintEl) specConstraintEl.textContent = activePrompt.constraint;
            renderDraftCanvas(activePrompt.headline, activePrompt.subline);
            if (canvasStatusBadge) canvasStatusBadge.textContent = "สุ่มโจทย์ใหม่แล้ว พร้อมลงแคนวาส";
        });
    }

    toolTabBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            toolTabBtns.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            activeTool = btn.dataset.tool || "mindmap";
            if (mindmapFields && scamperFields) {
                mindmapFields.classList.toggle("active", activeTool === "mindmap");
                scamperFields.classList.toggle("active", activeTool === "scamper");
            }
        });
    });

    paletteChips.forEach((chip) => {
        chip.addEventListener("click", () => {
            paletteChips.forEach((c) => c.classList.remove("active"));
            chip.classList.add("active");
            activePalette = {
                bg: chip.dataset.bg || "#18181b",
                card: chip.dataset.card || "#27272a",
                text: chip.dataset.text || "#fef08a",
                accent: chip.dataset.accent || "#facc15"
            };
            renderDraftCanvas(draftHeadline?.textContent, draftSubline?.textContent);
        });
    });

    if (renderLayoutBtn) {
        renderLayoutBtn.addEventListener("click", () => {
            let headlineText = activePrompt.headline;
            let sublineText = activePrompt.subline;
            if (activeTool === "mindmap") {
                const centerVal = document.getElementById("mmCenter")?.value.trim();
                const b1Val = document.getElementById("mmBranch1")?.value.trim();
                const b2Val = document.getElementById("mmBranch2")?.value.trim();
                if (centerVal) headlineText = centerVal;
                const combined = [b1Val, b2Val].filter(Boolean).join(" • ");
                if (combined) sublineText = combined;
            } else {
                const subVal = document.getElementById("scSubstitute")?.value.trim();
                const combVal = document.getElementById("scCombine")?.value.trim();
                const revVal = document.getElementById("scReverse")?.value.trim();
                if (revVal) headlineText = revVal;
                const combined = [subVal, combVal].filter(Boolean).join(" • ");
                if (combined) sublineText = combined;
            }
            renderDraftCanvas(headlineText, sublineText);
            if (canvasStatusBadge) canvasStatusBadge.textContent = "อัปเดตร่างเลย์เอาต์บนแคนวาสแล้ว";
        });
    }

    // ========================================================
    // 6. ระบบเล่นวิดีโอ 3 คลิป + Modal Timestamps & Key Takeaways
    // ========================================================
    const localVideoData = {
        "UZ_peeloxAA": {
            src: "Nextcore.mp4",
            youtubeUrl: "https://www.youtube.com/watch?v=UZ_peeloxAA",
            title: "How to generate the most Creative Ideas (even if you are not creative)",
            channel: "Nextcore",
            timestamps: [
                { time: "00:00", seconds: 0, label: "ทำลายความเชื่อผิดๆ ว่าความคิดสร้างสรรค์มีเฉพาะคนมีพรสวรรค์" },
                { time: "00:40", seconds: 40, label: "หลักการเชื่อมโยงสิ่งที่มีอยู่เดิมให้เกิดมุมมองใหม่" },
                { time: "01:20", seconds: 80, label: "วิธีฝึกตั้งคำถามและรวบรวมวัตถุดิบไอเดียให้ใช้งานได้จริง" }
            ],
            takeaways: [
                "ความคิดสร้างสรรค์ไม่ใช่พรสวรรค์ติดตัว แต่เป็นทักษะการเชื่อมโยงข้อมูลที่ฝึกฝนได้",
                "ยิ่งสะสมคลังไอเดียและแรงบันดาลใจมากเท่าไร ยิ่งต่อยอดงานใหม่ได้ไวขึ้น"
            ]
        },
        "qD7DXMtGs1g": {
            src: "Awesomind.mp4",
            youtubeUrl: "https://www.youtube.com/watch?v=qD7DXMtGs1g",
            title: "How to Generate the Most Creative Ideas (No Talent Required)",
            channel: "Awesomind",
            timestamps: [
                { time: "00:00", seconds: 0, label: "สาเหตุที่คิดงานไม่ออกเมื่อกดดันตัวเองให้สมบูรณ์แบบทันที" },
                { time: "00:45", seconds: 45, label: "เทคนิคการจดบันทึกและจับคู่ไอเดียแบบไม่ต้องพึ่งพรสวรรค์" },
                { time: "01:35", seconds: 95, label: "วิธีคัดกรองไอเดียดิบให้กลายเป็นคอนเซปต์ที่โดดเด่น" }
            ],
            takeaways: [
                "แยกขั้นตอนการระดมไอเดียออกจากการตัดสิน เพื่อให้สมองกล้าคิดนอกกรอบ",
                "การนำ 2 แนวคิดที่ไม่เกี่ยวข้องกันมาผสมกัน ช่วยสร้างคอนเซปต์ที่สดใหม่ได้เสมอ"
            ]
        },
        "2j0eNzcJCIw": {
            src: "AlsoNut.mp4",
            youtubeUrl: "https://www.youtube.com/watch?v=2j0eNzcJCIw",
            title: "Never Worry about \"Creativity\" Again.",
            channel: "AlsoNut",
            timestamps: [
                { time: "00:00", seconds: 0, label: "ทำไมความกังวลเรื่อง 'กลัวไม่ครีเอทีฟ' ถึงทำให้สมองตัน" },
                { time: "02:30", seconds: 150, label: "เปลี่ยนมุมมองจากการสร้างสิ่งใหม่จากศูนย์ เป็นการดัดแปลงและต่อยอด" },
                { time: "05:45", seconds: 345, label: "ระบบการทำงานที่ช่วยให้ผลิตไอเดียได้สม่ำเสมอโดยไม่หมดไฟ" }
            ],
            takeaways: [
                "ไม่ต้องรอให้เกิดแรงบันดาลใจ แต่ให้สร้างระบบการค้นคว้าและทดลองทำอย่างต่อเนื่อง",
                "งานออกแบบที่ดีเกิดจากการสังเกต เก็บข้อมูล และนำมาตีความใหม่ให้ตรงจุดประสงค์"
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
    const videoCards = document.querySelectorAll(".youtube-card[data-video-id]");

    function openVideoModal(videoId) {
        const data = localVideoData[videoId];
        if (!data || !modal || !videoEl) return;
        if (titleEl) titleEl.textContent = data.title;
        if (channelEl) channelEl.textContent = `ช่อง: ${data.channel}`;
        if (ytLinkEl) ytLinkEl.href = data.youtubeUrl;
        videoEl.pause();
        videoEl.src = data.src;
        videoEl.load();
        if (tsListEl) {
            tsListEl.innerHTML = "";
            data.timestamps.forEach((item) => {
                const li = document.createElement("li");
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "timestamp-btn-item";
                btn.innerHTML = `<span class="ts-badge">▶ ${item.time}</span><span class="ts-label-text">${item.label}</span>`;
                btn.addEventListener("click", () => {
                    videoEl.currentTime = item.seconds;
                    videoEl.play().catch(() => {});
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

    function closeVideoModal() {
        if (!modal || !videoEl) return;
        videoEl.pause();
        videoEl.removeAttribute("src");
        modal.style.display = "none";
        document.body.style.overflow = "";
    }

    videoCards.forEach((card) => {
        card.addEventListener("click", () => openVideoModal(card.getAttribute("data-video-id")));
    });
    if (closeBtn) closeBtn.addEventListener("click", closeVideoModal);
    if (modal) {
        modal.addEventListener("click", (e) => {
            if (e.target === modal) closeVideoModal();
        });
    }

    // ========================================================
    // 7. ดาววิบวับในส่วน Footer
    // ========================================================
    const starsContainerFooter = document.getElementById("starsContainerFooter");
    if (starsContainerFooter) {
        const starCount = window.innerWidth <= 480 ? 28 : 45;
        for (let i = 0; i < starCount; i++) {
            const star = document.createElement("div");
            star.className = "footer-star-dot";
            const size = Math.random() * 3 + 1.5;
            star.style.cssText = `
                position: absolute;
                top: ${Math.random() * 100}%;
                left: ${Math.random() * 100}%;
                width: ${size}px;
                height: ${size}px;
                background-color: #ffffff;
                border-radius: 50%;
                opacity: ${Math.random() * 0.7 + 0.3};
                animation: footerStarBlink ${Math.random() * 2.5 + 1.5}s ${Math.random() * 2}s infinite alternate ease-in-out;
                pointer-events: none;
            `;
            starsContainerFooter.appendChild(star);
        }
    }
});