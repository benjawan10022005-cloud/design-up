document.addEventListener("DOMContentLoaded", () => {
    // ========================================================
    // 0. บังคับให้หน้าเว็บเริ่มต้นที่ด้านบนสุด
    // ========================================================
    if ("scrollRestoration" in history) {
        history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);

    // ========================================================
    // 1. ค่าคงที่และตัวช่วยอ่าน/เขียน LocalStorage + Toast
    // ========================================================
    const LESSON_ID = "Rules";
    const PROGRESS_KEY = "lessonProgress";
    const RECORDS_KEY = "myLearningRecords";
    const BOOKMARKS_KEY = "bookmarkedLessons";
    const DETAILS_KEY = "bookmarkedLessonDetails";
    const ACTIVITY_STORAGE_KEY = "designUp_rules_1frame_activity";

    // รายการคีย์ซ้ำของการ์ดขวา (รูปตารางเปอร์เซ็นต์) ที่ต้องการลบทิ้ง
    const LEGACY_DUPLICATE_KEYS = [
        "poster-design-rules",
        "poster_design_rules",
        "Poster Design Rules",
        "lesson-rule"
    ];

    // ข้อมูลของการ์ดซ้าย (Principles for Good Design) ที่ต้องการเก็บไว้
    const LESSON_META = {
        id: LESSON_ID,
        title: "ออกแบบโปสเตอร์ให้สวยด้วยกฎ 3 ข้อ",
        subtitle: "จัดองค์ประกอบและจุดโฟกัสให้โปสเตอร์ดูโดดเด่น",
        category: "Design",
        url: "Rules.html",
        thumbnail: "Ruleposter.jpg",
        image: "Ruleposter.jpg"
    };

    function readJson(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (err) {
            return fallback;
        }
    }

    function writeJson(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (err) {
            // ignore storage errors
        }
    }

    let toastHideTimer = null;
    function showToast(message) {
        let toast = document.getElementById("toastNotification");
        if (!toast) {
            toast = document.createElement("div");
            toast.id = "toastNotification";
            toast.style.cssText = `
                position: fixed;
                bottom: 28px;
                left: 50%;
                transform: translateX(-50%);
                background: rgba(15, 23, 42, 0.94);
                color: #ffffff;
                padding: 10px 22px;
                border-radius: 24px;
                font-size: 0.88rem;
                font-family: 'Prompt', sans-serif;
                z-index: 10000;
                box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
                backdrop-filter: blur(4px);
                transition: opacity 0.3s ease;
                pointer-events: none;
                text-align: center;
                max-width: 90vw;
            `;
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.style.opacity = "1";
        clearTimeout(toastHideTimer);
        toastHideTimer = setTimeout(() => {
            toast.style.opacity = "0";
        }, 2300);
    }

    // ========================================================
    // 2. ระบบนับความคืบหน้าเรียลไทม์ (0% - 100%) + Bookmark
    // ========================================================
    const bookmarkBtn = document.getElementById("bookmarkBtn");

    function cleanupDuplicateBookmarkEntries() {
        const currentList = readJson(BOOKMARKS_KEY, []);
        const currentDetails = readJson(DETAILS_KEY, {});

        const cleanedList = currentList.filter((item) => {
            const keyStr = typeof item === "string" ? item : (item && item.id);
            return keyStr && !LEGACY_DUPLICATE_KEYS.includes(keyStr);
        });

        LEGACY_DUPLICATE_KEYS.forEach((dupKey) => {
            if (Object.prototype.hasOwnProperty.call(currentDetails, dupKey)) {
                delete currentDetails[dupKey];
            }
        });

        // ลบรายการที่มี subtitle ตรงกับการ์ดขวา ("Rule of Thirds, One Tone และ Less is More...")
        Object.keys(currentDetails).forEach((key) => {
            if (key !== LESSON_ID || (currentDetails[key] && currentDetails[key].subtitle && currentDetails[key].subtitle.includes("Rule of Thirds"))) {
                if (key !== LESSON_ID) delete currentDetails[key];
            }
        });

        const normalizedList = Array.from(
            new Set(cleanedList.map((item) => (typeof item === "string" ? item : item.id)).filter(Boolean))
        );

        writeJson(BOOKMARKS_KEY, normalizedList);
        writeJson(DETAILS_KEY, currentDetails);
    }

    cleanupDuplicateBookmarkEntries();

    function updateMyLearningRecord(percent, extraData = {}) {
        const clamped = Math.max(0, Math.min(100, Math.round(percent)));
        const progressMap = readJson(PROGRESS_KEY, {});
        const recordsMap = readJson(RECORDS_KEY, {});

        progressMap[LESSON_ID] = clamped;
        writeJson(PROGRESS_KEY, progressMap);

        const prevRecord = recordsMap[LESSON_ID] || {
            completedTopics: [],
            watchedVideos: []
        };

        recordsMap[LESSON_ID] = {
            ...prevRecord,
            ...LESSON_META,
            ...extraData,
            progress: clamped,
            status: clamped >= 100 ? "completed" : "in-progress",
            updatedAt: new Date().toISOString()
        };
        writeJson(RECORDS_KEY, recordsMap);
    }

    const urlParams = new URLSearchParams(window.location.search);
    const isRestartMode = urlParams.get("reset") === "1" || localStorage.getItem(`forceRestart_${LESSON_ID}`) === "true";

    if (isRestartMode) {
        localStorage.removeItem(`forceRestart_${LESSON_ID}`);
        updateMyLearningRecord(0);
        window.scrollTo({ top: 0, behavior: "instant" });
        if (window.history && window.history.replaceState) {
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    } else {
        const currentProgressMap = readJson(PROGRESS_KEY, {});
        const initialPercent = typeof currentProgressMap[LESSON_ID] === "number"
            ? currentProgressMap[LESSON_ID]
            : 0;
        updateMyLearningRecord(initialPercent);
    }

    function computeRealtimeScrollPercent() {
        const scrollTop = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
        const maxScrollable = document.documentElement.scrollHeight - window.innerHeight;

        if (maxScrollable <= 0) return 100;

        const effectiveMax = Math.max(1, maxScrollable - 24);
        if (scrollTop >= effectiveMax) return 100;

        return Math.min(100, Math.max(0, Math.round((scrollTop / effectiveMax) * 100)));
    }

    let scrollRafId = null;
    function handleRealtimeScroll() {
        if (scrollRafId !== null) return;
        scrollRafId = window.requestAnimationFrame(() => {
            scrollRafId = null;
            const currentPct = computeRealtimeScrollPercent();
            const progressMap = readJson(PROGRESS_KEY, {});
            const prevPct = Number(progressMap[LESSON_ID] || 0);

            const nextPct = prevPct >= 100 ? 100 : Math.max(prevPct, currentPct);
            updateMyLearningRecord(nextPct);
        });
    }

    window.addEventListener("scroll", handleRealtimeScroll, { passive: true });
    window.addEventListener("resize", handleRealtimeScroll, { passive: true });

    if (bookmarkBtn) {
        const savedBookmarks = readJson(BOOKMARKS_KEY, []);
        if (savedBookmarks.includes(LESSON_ID)) {
            bookmarkBtn.classList.add("active");
        }

        bookmarkBtn.addEventListener("click", () => {
            cleanupDuplicateBookmarkEntries();
            bookmarkBtn.classList.toggle("active");

            let currentBookmarks = readJson(BOOKMARKS_KEY, []);
            let currentDetails = readJson(DETAILS_KEY, {});

            if (bookmarkBtn.classList.contains("active")) {
                if (!currentBookmarks.includes(LESSON_ID)) {
                    currentBookmarks.push(LESSON_ID);
                }
                currentDetails[LESSON_ID] = {
                    ...LESSON_META,
                    savedAt: new Date().toISOString()
                };
                showToast("บันทึกบทเรียนนี้ไปยังหน้า Bookmark เรียบร้อยแล้ว!");
            } else {
                currentBookmarks = currentBookmarks.filter((id) => id !== LESSON_ID);
                delete currentDetails[LESSON_ID];
                showToast("นำบทเรียนนี้ออกจากหน้า Bookmark แล้ว");
            }

            writeJson(BOOKMARKS_KEY, currentBookmarks);
            writeJson(DETAILS_KEY, currentDetails);
        });
    }

    // ========================================================
    // 3. ดาววิบวับในส่วนพื้นหลังสีดำ + สไลด์โปสเตอร์
    // ========================================================
    const introSection = document.getElementById("introSection");
    const starsLayer1 = document.querySelector(".stars-layer-1");
    if (introSection && starsLayer1) {
        const starCount = window.innerWidth <= 768 ? 28 : 48;
        for (let i = 0; i < starCount; i++) {
            const star = document.createElement("span");
            const size = (Math.random() * 2.4 + 1.2).toFixed(1);
            const duration = (Math.random() * 2.6 + 1.8).toFixed(1);
            const delay = (Math.random() * 2.5).toFixed(1);
            star.style.cssText = `
                position: absolute;
                top: ${(Math.random() * 96 + 2).toFixed(1)}%;
                left: ${(Math.random() * 98 + 1).toFixed(1)}%;
                width: ${size}px;
                height: ${size}px;
                background: #ffffff;
                border-radius: 50%;
                box-shadow: 0 0 ${Number(size) * 2.5}px rgba(255, 255, 255, 0.85);
                opacity: 0.7;
                animation: starBlink ${duration}s ${delay}s infinite alternate ease-in-out;
                pointer-events: none;
            `;
            starsLayer1.appendChild(star);
        }
    }

    const posterImg = document.getElementById("posterImg");
    const posterList = ["poster1.jpg", "poster2.jpg", "poster3.jpg", "poster4.jpg", "poster5.jpg"];
    let posterIdx = 0;

    if (posterImg) {
        setInterval(() => {
            posterIdx = (posterIdx + 1) % posterList.length;
            posterImg.style.opacity = "0.2";
            setTimeout(() => {
                posterImg.src = posterList[posterIdx];
                posterImg.style.opacity = "1";
            }, 180);
        }, 3200);
    }

    // ========================================================
    // 4. ระบบตั๋ว 3 ใบ
    // ========================================================
    const ticketCards = document.querySelectorAll(".ticket-card");
    ticketCards.forEach((card) => {
        const toggleTicket = () => {
            const wasFront = card.classList.contains("is-front");

            ticketCards.forEach((c) => c.classList.remove("is-front"));

            if (!wasFront) {
                card.classList.add("is-front");
                const targetId = card.getAttribute("data-target");

                const recordsMap = readJson(RECORDS_KEY, {});
                const currentRec = recordsMap[LESSON_ID] || {};
                const topicsSet = new Set(currentRec.completedTopics || []);
                if (targetId) topicsSet.add(targetId);
                updateMyLearningRecord(computeRealtimeScrollPercent(), {
                    completedTopics: Array.from(topicsSet)
                });

                const targetEl = targetId ? document.getElementById(targetId) : null;
                if (targetEl) {
                    targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
                }
            }
        };

        card.addEventListener("click", toggleTicket);
        card.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggleTicket();
            }
        });
    });

    // ========================================================
    // 5. ระบบ Video Player Modal
    // ========================================================
    const localVideoData = {
        "WjszTRbt8X8&t=7s": {
            src: "travelphotography.mp4",
            youtubeUrl: "https://www.youtube.com/watch?v=WjszTRbt8X8&t=7s",
            title: "เข้าใจกฏสามส่วนได้ง่ายๆ (ใน 5 นาที) | the rule of thirds | travel photography | Cross Cutting",
            channel: "Anne - Ekk CrossCutting",
            timestamps: [
                { time: "00:20", seconds: 20, label: "เส้นแบ่ง 3 ส่วน (Grid Lines) และจุดตัดทั้ง 4 จุด" },
                { time: "01:45", seconds: 105, label: "การวาง Focal Point และแบ่งพื้นที่ข้อความกับภาพ" }
            ],
            takeaways: [
                "วางจุดเด่นหรือพาดหัวสำคัญใกล้จุดตัด (Power Points) แทนการวางกึ่งกลางเสมอไป",
                "แบ่งสัดส่วนพื้นที่รูปภาพกับพื้นที่ว่างหรือข้อความให้สมดุลกัน"
            ]
        },
        "S_fVIfYSE00&t=10s": {
            src: "STREETPHOTOGRAPHY.mp4",
            youtubeUrl: "https://www.youtube.com/watch?v=S_fVIfYSE00&t=10s",
            title: "Rule of thirds and STREET PHOTOGRAPHY",
            channel: "Walk Like Alice",
            timestamps: [
                { time: "00:30", seconds: 30, label: "หลักการสร้างระดับค่าน้ำหนักสี Tint, Shade และ Tone" },
                { time: "02:10", seconds: 130, label: "คุม Visual Hierarchy และเพิ่ม Texture ไม่ให้ดูเรียบเกินไป" }
            ],
            takeaways: [
                "ใช้สีเข้ม-อ่อนคนละระดับเพื่อสร้าง Contrast ให้อ่านง่าย",
                "เพิ่ม Texture หรือเงาช่วยสร้างมิติโดยไม่ต้องเพิ่มสีใหม่"
            ]
        },
        "d11EIx3mD-M&t=2s": {
            src: "TheRuleofThirds.mp4",
            youtubeUrl: "https://www.youtube.com/watch?v=d11EIx3mD-M&t=2s",
            title: "ออกแบบได้ถ่ายรูปสวยด้วยกฎ 1ข้อ ช่วยจัดองค์ประกอบภาพ : กฎสามส่วน The Rule of Thirds",
            channel: "DesignMeee",
            timestamps: [
                { time: "00:15", seconds: 15, label: "คัดกรองเนื้อหาให้เหลือเฉพาะหัวใจที่ต้องรู้ทันที" },
                { time: "01:50", seconds: 110, label: "เปิดพื้นที่ว่าง (Negative Space) และลดของตกแต่งซ้ำซ้อน" }
            ],
            takeaways: [
                "ตั้งโจทย์ 1 จุดเด่นหลักต่อ 1 โปสเตอร์ เพื่อให้กวาดสายตาแล้วเข้าใจทันที",
                "เว้นพื้นที่ว่างรอบตัวอักษรและภาพหลักช่วยให้สบายตาและดูเป็นมืออาชีพ"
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

    function highlightActiveTimestamp() {
        if (!videoEl || !tsListEl) return;
        const current = videoEl.currentTime || 0;
        const buttons = tsListEl.querySelectorAll(".timestamp-btn-item");
        let activeIndex = -1;
        buttons.forEach((btn, idx) => {
            const sec = Number(btn.getAttribute("data-seconds") || 0);
            if (current >= sec) activeIndex = idx;
        });
        buttons.forEach((btn, idx) => {
            btn.classList.toggle("is-active", idx === activeIndex);
        });
    }

    if (videoEl) {
        videoEl.addEventListener("timeupdate", highlightActiveTimestamp);
    }

    function openLocalVideoModal(videoId) {
        const data = localVideoData[videoId];
        if (!data || !modal || !videoEl) return;

        const recordsMap = readJson(RECORDS_KEY, {});
        const currentRec = recordsMap[LESSON_ID] || {};
        const watchedSet = new Set(currentRec.watchedVideos || []);
        watchedSet.add(videoId);
        updateMyLearningRecord(computeRealtimeScrollPercent(), {
            watchedVideos: Array.from(watchedSet)
        });

        titleEl.textContent = data.title;
        channelEl.textContent = `ช่อง: ${data.channel}`;
        if (ytLinkEl) {
            ytLinkEl.href = data.youtubeUrl || "#";
        }

        videoEl.pause();
        videoEl.src = data.src;
        videoEl.load();

        tsListEl.innerHTML = "";
        data.timestamps.forEach((item) => {
            const li = document.createElement("li");
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "timestamp-btn-item";
            btn.setAttribute("data-seconds", item.seconds);
            btn.innerHTML = `<span class="ts-badge">▶ ${item.time}</span><span class="ts-label-text">${item.label}</span>`;
            btn.addEventListener("click", function () {
                videoEl.currentTime = item.seconds;
                videoEl.play().catch(() => {});
                highlightActiveTimestamp();
            });
            li.appendChild(btn);
            tsListEl.appendChild(li);
        });

        taListEl.innerHTML = "";
        data.takeaways.forEach((point) => {
            const li = document.createElement("li");
            li.textContent = point;
            taListEl.appendChild(li);
        });

        modal.style.display = "flex";
    }

    function closeLocalVideoModal() {
        if (!modal || !videoEl) return;
        videoEl.pause();
        videoEl.removeAttribute("src");
        videoEl.load();
        modal.style.display = "none";
    }

    document.querySelectorAll(".youtube-card").forEach((card) => {
        card.addEventListener("click", function (e) {
            e.preventDefault();
            e.stopPropagation();
            const vid = this.getAttribute("data-video-id");
            openLocalVideoModal(vid);
        });
    });

    if (closeBtn) closeBtn.addEventListener("click", closeLocalVideoModal);
    if (modal) {
        modal.addEventListener("click", function (e) {
            if (e.target === modal) closeLocalVideoModal();
        });
    }

    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && modal && modal.style.display === "flex") {
            closeLocalVideoModal();
        }
    });

    // ========================================================
    // 6. ดาวใน Footer
    // ========================================================
    const footerStars = document.getElementById("starsContainerFooter");
    if (footerStars) {
        const count = window.innerWidth <= 768 ? 22 : 35;
        for (let i = 0; i < count; i++) {
            const star = document.createElement("div");
            const size = Math.random() * 3 + 1;
            const duration = Math.random() * 3 + 2;
            star.style.cssText = `
                position: absolute;
                top: ${Math.random() * 100}%;
                left: ${Math.random() * 100}%;
                width: ${size}px;
                height: ${size}px;
                background-color: #ffffff;
                border-radius: 50%;
                opacity: ${Math.random() * 0.7 + 0.3};
                animation: starBlink ${duration}s infinite alternate ease-in-out;
                pointer-events: none;
            `;
            footerStars.appendChild(star);
        }
    }

    // ========================================================
    // 7. กิจกรรมท้ายบท
    // ========================================================
    const missionButtons = Array.from(document.querySelectorAll(".mission-btn"));
    const canvasTitleEl = document.getElementById("canvasTitle");
    const canvasSubEl = document.getElementById("canvasSub");
    const canvasCtaEl = document.getElementById("canvasCta");

    const toggleGridBtn = document.getElementById("toggleGridBtn");
    const gridOverlayEl = document.getElementById("gridOverlay");
    const powerPoints = Array.from(document.querySelectorAll(".power-point"));

    const colorDots = Array.from(document.querySelectorAll(".color-dot"));
    const posterCanvasEl = document.getElementById("posterCanvas");

    const posButtons = Array.from(document.querySelectorAll(".pos-btn"));
    const focalElementEl = document.getElementById("focalElement");

    const chkLessEl = document.getElementById("chkLess");
    const chkThirdsEl = document.getElementById("chkThirds");
    const chkToneEl = document.getElementById("chkTone");

    const refAns1El = document.getElementById("refAns1");
    const refAns2El = document.getElementById("refAns2");
    const saveActivityBtn = document.getElementById("btnSaveActivity");

    function getCurrentDraftState() {
        const activeMissionIdx = Math.max(
            0,
            missionButtons.findIndex((btn) => btn.classList.contains("active"))
        );
        const activeTheme = posterCanvasEl
            ? posterCanvasEl.getAttribute("data-theme") || "orange"
            : "orange";
        const activePos = focalElementEl
            ? focalElementEl.getAttribute("data-position") || "top-left"
            : "top-left";
        const gridVisible = gridOverlayEl
            ? !gridOverlayEl.classList.contains("hidden")
            : true;

        return {
            missionIndex: activeMissionIdx,
            theme: activeTheme,
            position: activePos,
            gridVisible,
            checklist: {
                lessIsMore: Boolean(chkLessEl && chkLessEl.checked),
                ruleOfThirds: Boolean(chkThirdsEl && chkThirdsEl.checked),
                oneTone: Boolean(chkToneEl && chkToneEl.checked)
            },
            reflection: {
                q1: refAns1El ? refAns1El.value : "",
                q2: refAns2El ? refAns2El.value : ""
            }
        };
    }

    function persistActivityDraft() {
        const existing = readJson(ACTIVITY_STORAGE_KEY, {});
        writeJson(ACTIVITY_STORAGE_KEY, {
            ...existing,
            ...getCurrentDraftState(),
            updatedAt: new Date().toISOString()
        });
    }

    function applyMissionByIndex(index) {
        if (!missionButtons.length) return;
        const targetBtn = missionButtons[index] || missionButtons[0];
        missionButtons.forEach((btn) => btn.classList.remove("active"));
        targetBtn.classList.add("active");

        if (canvasTitleEl) canvasTitleEl.textContent = targetBtn.dataset.title || "";
        if (canvasSubEl) canvasSubEl.textContent = targetBtn.dataset.sub || "";
        if (canvasCtaEl) {
            const ctaText = targetBtn.dataset.cta || "ดูรายละเอียด";
            canvasCtaEl.textContent = `${ctaText} →`;
        }
        persistActivityDraft();
    }

    function setGridVisible(visible) {
        if (!gridOverlayEl || !toggleGridBtn) return;
        gridOverlayEl.classList.toggle("hidden", !visible);
        toggleGridBtn.classList.toggle("active", visible);
        persistActivityDraft();
    }

    function applyOneToneTheme(themeName) {
        const chosen = themeName || "orange";
        if (posterCanvasEl) posterCanvasEl.setAttribute("data-theme", chosen);
        colorDots.forEach((dot) => {
            dot.classList.toggle("active", dot.dataset.color === chosen);
        });
        persistActivityDraft();
    }

    function applyFocalPosition(posKey) {
        const validPos = posKey || "top-left";
        if (focalElementEl) focalElementEl.setAttribute("data-position", validPos);
        posButtons.forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.pos === validPos);
        });
        powerPoints.forEach((pt) => {
            pt.classList.toggle("is-selected", pt.dataset.pos === validPos);
        });
        persistActivityDraft();
    }

    missionButtons.forEach((btn, idx) => {
        btn.addEventListener("click", () => applyMissionByIndex(idx));
    });

    if (toggleGridBtn && gridOverlayEl) {
        toggleGridBtn.addEventListener("click", () => {
            setGridVisible(gridOverlayEl.classList.contains("hidden"));
        });
    }

    colorDots.forEach((dot) => {
        dot.addEventListener("click", () => applyOneToneTheme(dot.dataset.color));
    });

    posButtons.forEach((btn) => {
        btn.addEventListener("click", () => applyFocalPosition(btn.dataset.pos));
    });

    powerPoints.forEach((pt) => {
        pt.style.pointerEvents = "auto";
        pt.style.cursor = "pointer";
        pt.addEventListener("click", () => applyFocalPosition(pt.dataset.pos));
    });

    [chkLessEl, chkThirdsEl, chkToneEl, refAns1El, refAns2El].forEach((field) => {
        if (!field) return;
        field.addEventListener("input", persistActivityDraft);
        field.addEventListener("change", persistActivityDraft);
    });

    const savedActivity = readJson(ACTIVITY_STORAGE_KEY, null);
    if (savedActivity) {
        if (typeof savedActivity.missionIndex === "number") applyMissionByIndex(savedActivity.missionIndex);
        if (savedActivity.theme) applyOneToneTheme(savedActivity.theme);
        if (savedActivity.position) applyFocalPosition(savedActivity.position);
        if (typeof savedActivity.gridVisible === "boolean") setGridVisible(savedActivity.gridVisible);
        if (savedActivity.checklist) {
            if (chkLessEl) chkLessEl.checked = Boolean(savedActivity.checklist.lessIsMore);
            if (chkThirdsEl) chkThirdsEl.checked = Boolean(savedActivity.checklist.ruleOfThirds);
            if (chkToneEl) chkToneEl.checked = Boolean(savedActivity.checklist.oneTone);
        }
        if (savedActivity.reflection) {
            if (refAns1El && typeof savedActivity.reflection.q1 === "string") refAns1El.value = savedActivity.reflection.q1;
            if (refAns2El && typeof savedActivity.reflection.q2 === "string") refAns2El.value = savedActivity.reflection.q2;
        }
    }

    if (saveActivityBtn) {
        saveActivityBtn.addEventListener("click", () => {
            const allChecked = Boolean(
                chkLessEl && chkLessEl.checked &&
                chkThirdsEl && chkThirdsEl.checked &&
                chkToneEl && chkToneEl.checked
            );

            if (!allChecked) {
                showToast("ติ๊กเช็กลิสต์ให้ครบทั้ง 3 ข้อก่อนบันทึกภารกิจ");
                return;
            }

            const draft = getCurrentDraftState();
            writeJson(ACTIVITY_STORAGE_KEY, {
                ...draft,
                completed: true,
                completedAt: new Date().toISOString()
            });

            updateMyLearningRecord(100, { activityCompleted: true });
            showToast("บันทึกภารกิจแล้ว");
        });
    }
});