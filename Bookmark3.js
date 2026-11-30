(function () {
    const STORAGE_LIST_KEY = "bookmarkedLessons";
    const STORAGE_DETAILS_KEY = "bookmarkedLessonDetails";
    const ALT_STORAGE_KEY = "designup_bookmarks";
    const CHANGE_EVENT = "designup:bookmarks-updated";

    const LESSONS_CATALOG = {
        "PosterDesignRules": {
            id: "PosterDesignRules",
            title: "ออกแบบโปสเตอร์ให้สวยด้วยกฎ 3 ข้อ",
            subtitle: "จัดองค์ประกอบและจุดโฟกัสให้โปสเตอร์ดูโดดเด่น",
            category: "Design",
            url: "Rules.html",
            image: "Rule.png"
        },
        "color-matching": {
            id: "color-matching",
            title: "จับคู่สีให้เข้ากัน",
            subtitle: "เรียนรู้หลักการจับคู่สีให้น่ามองและสื่ออารมณ์ได้ตรงจุด",
            category: "Color",
            url: "ColorMatching.html",
            image: "ColorMatching.png"
        },
        "Layout": {
            id: "Layout",
            title: "จัดวางภาพและข้อความให้น่าอ่าน",
            subtitle: "บาลานซ์สัดส่วนภาพ ข้อความ และพื้นที่ว่างอย่างลงตัว",
            category: "Design",
            url: "Layout.html",
            image: "Layout.png"
        },
        "font-pairing": {
            id: "font-pairing",
            title: "เลือกฟอนต์อย่างไรให้งานไม่ดูรก",
            subtitle: "จับคู่ฟอนต์หัวข้อและเนื้อหาให้อ่านง่ายและมีสไตล์",
            category: "Tools",
            url: "FontPairing.html",
            image: "Font.png"
        },
        "creative-ideas": {
            id: "creative-ideas",
            title: "เทคนิคการหาไอเดีย",
            subtitle: "ปลดล็อกความคิดสร้างสรรค์และต่อยอดไอเดียใหม่ๆ ได้ไม่ตัน",
            category: "Tools",
            url: "Creative.html",
            image: "Creative.png"
        }
    };

    const ID_ALIASES = {
        "rules-3": "PosterDesignRules",
        "Rules": "PosterDesignRules",
        "ColorMatching": "color-matching",
        "lesson-layout": "Layout",
        "layout-readable": "Layout",
        "FontPairing": "font-pairing",
        "Creative": "creative-ideas"
    };

    function safeParseJson(raw, fallback) {
        try {
            const parsed = JSON.parse(raw);
            return parsed ?? fallback;
        } catch {
            return fallback;
        }
    }

    function normalizeId(rawId, url = "", title = "") {
        const clean = String(rawId || "").trim();
        if (ID_ALIASES[clean]) return ID_ALIASES[clean];
        if (clean) return clean;
        const lowerUrl = String(url || "").toLowerCase();
        if (lowerUrl.includes("colormatching")) return "color-matching";
        if (lowerUrl.includes("rules")) return "PosterDesignRules";
        if (lowerUrl.includes("layout")) return "Layout";
        if (lowerUrl.includes("fontpairing")) return "font-pairing";
        if (lowerUrl.includes("creative")) return "creative-ideas";
        return String(title || "").trim();
    }

    function mergeStorageIntoCanonical() {
        const rawList = safeParseJson(localStorage.getItem(STORAGE_LIST_KEY), []);
        const rawDetails = safeParseJson(localStorage.getItem(STORAGE_DETAILS_KEY), {});
        const altList = safeParseJson(localStorage.getItem(ALT_STORAGE_KEY), []);
        const list = Array.isArray(rawList) ? [...rawList] : [];
        const details = rawDetails && typeof rawDetails === "object" ? { ...rawDetails } : {};

        if (Array.isArray(altList)) {
            altList.forEach((entry) => {
                if (!entry || typeof entry !== "object") return;
                const id = normalizeId(entry.id || entry.lessonId, entry.url, entry.title);
                if (!id) return;
                if (!list.includes(id)) {
                    list.push(id);
                }
                const existingDetail = details[id] || {};
                details[id] = {
                    ...existingDetail,
                    title: existingDetail.title || entry.title || id,
                    subtitle: existingDetail.subtitle || entry.subtitle || "",
                    category: existingDetail.category || entry.category || "Design",
                    url: existingDetail.url || entry.url || "#",
                    image: existingDetail.image || existingDetail.thumbnail || entry.image || "",
                    savedAt: existingDetail.savedAt || entry.savedAt || Date.now()
                };
            });
        }

        const uniqueList = [];
        list.forEach((rawId) => {
            const id = normalizeId(rawId);
            if (id && !uniqueList.includes(id)) {
                uniqueList.push(id);
            }
        });

        localStorage.setItem(STORAGE_LIST_KEY, JSON.stringify(uniqueList));
        localStorage.setItem(STORAGE_DETAILS_KEY, JSON.stringify(details));
        return { list: uniqueList, details };
    }

    function addLesson(lessonData, options = {}) {
        const { saveToBookmarks = true } = options;
        if (!lessonData || typeof lessonData !== "object") return null;
        const id = normalizeId(lessonData.id, lessonData.url, lessonData.title);
        if (!id) return null;

        const prevCatalog = LESSONS_CATALOG[id] || {};
        const mergedCatalogItem = {
            ...prevCatalog,
            ...lessonData,
            id,
            title: lessonData.title || prevCatalog.title || id,
            subtitle: lessonData.subtitle ?? prevCatalog.subtitle ?? "",
            category: lessonData.category || prevCatalog.category || "Design",
            url: lessonData.url || prevCatalog.url || "#",
            image: lessonData.image || lessonData.thumbnail || prevCatalog.image || ""
        };
        LESSONS_CATALOG[id] = mergedCatalogItem;

        if (saveToBookmarks) {
            const { list, details } = mergeStorageIntoCanonical();
            if (!list.includes(id)) {
                list.push(id);
            }
            const prevDetail = details[id] || {};
            details[id] = {
                ...prevDetail,
                title: mergedCatalogItem.title,
                subtitle: mergedCatalogItem.subtitle,
                category: mergedCatalogItem.category,
                url: mergedCatalogItem.url,
                image: mergedCatalogItem.image,
                savedAt: prevDetail.savedAt || Date.now()
            };
            localStorage.setItem(STORAGE_LIST_KEY, JSON.stringify(list));
            localStorage.setItem(STORAGE_DETAILS_KEY, JSON.stringify(details));
            window.dispatchEvent(
                new CustomEvent(CHANGE_EVENT, { detail: { lessonId: id, bookmarked: true } })
            );
        }
        return mergedCatalogItem;
    }

    function addLessons(lessonsArray, options = {}) {
        if (!Array.isArray(lessonsArray)) return [];
        return lessonsArray.map((item) => addLesson(item, options)).filter(Boolean);
    }

    function getBookmarks() {
        try {
            const { list, details } = mergeStorageIntoCanonical();
            return list.map((id) => {
                const detail = details[id] || {};
                const catalogFallback = LESSONS_CATALOG[id] || {};
                const savedAtRaw = detail.savedAt;
                const savedAtMs =
                    typeof savedAtRaw === "number"
                        ? savedAtRaw
                        : savedAtRaw
                        ? new Date(savedAtRaw).getTime()
                        : Date.now();
                return {
                    id,
                    title: detail.title || catalogFallback.title || id,
                    subtitle: detail.subtitle || catalogFallback.subtitle || "",
                    category: detail.category || catalogFallback.category || "Design",
                    url: detail.url || catalogFallback.url || "#",
                    image: detail.thumbnail || detail.image || catalogFallback.image || "",
                    savedAt: Number.isFinite(savedAtMs) ? savedAtMs : Date.now()
                };
            });
        } catch {
            return [];
        }
    }

    function removeBookmark(id) {
        try {
            const targetId = normalizeId(id);
            const matchingAliases = Object.keys(ID_ALIASES).filter(
                (key) => ID_ALIASES[key] === targetId
            );
            const idsToRemove = new Set([targetId, id, ...matchingAliases]);

            let { list, details } = mergeStorageIntoCanonical();
            list = list.filter((item) => !idsToRemove.has(item));
            idsToRemove.forEach((key) => {
                delete details[key];
            });
            localStorage.setItem(STORAGE_LIST_KEY, JSON.stringify(list));
            localStorage.setItem(STORAGE_DETAILS_KEY, JSON.stringify(details));

            const altList = safeParseJson(localStorage.getItem(ALT_STORAGE_KEY), []);
            if (Array.isArray(altList)) {
                const nextAlt = altList.filter((item) => {
                    if (!item || typeof item !== "object") return true;
                    const itemId = normalizeId(item.id || item.lessonId, item.url, item.title);
                    return !idsToRemove.has(itemId) && !idsToRemove.has(item.id);
                });
                localStorage.setItem(ALT_STORAGE_KEY, JSON.stringify(nextAlt));
            }

            window.dispatchEvent(
                new CustomEvent(CHANGE_EVENT, { detail: { lessonId: targetId, bookmarked: false } })
            );
        } catch (e) {
            console.error("Error removing bookmark:", e);
        }
    }

    window.DesignUpBookmarkManager = {
        catalog: LESSONS_CATALOG,
        addLesson,
        addLessons,
        getBookmarks,
        removeBookmark
    };

    document.addEventListener("DOMContentLoaded", () => {
        const dropdowns = document.querySelectorAll(".nav-dropdown");
        dropdowns.forEach((dropdown) => {
            const trigger = dropdown.querySelector(".nav-item");
            const menu = dropdown.querySelector(".dropdown-menu");
            if (!trigger || !menu) return;

            trigger.addEventListener("click", (e) => {
                const isTouchOrSmall =
                    window.innerWidth <= 1024 || window.matchMedia("(hover: none)").matches;
                if (trigger.classList.contains("unclickable") || isTouchOrSmall) {
                    e.preventDefault();
                    e.stopPropagation();
                    const isOpen = dropdown.classList.contains("open");
                    dropdowns.forEach((d) => d.classList.remove("open"));
                    if (!isOpen) {
                        dropdown.classList.add("open");
                    }
                }
            });
        });

        document.addEventListener("click", (e) => {
            if (!e.target.closest(".nav-dropdown")) {
                dropdowns.forEach((d) => d.classList.remove("open"));
            }
        });

        const gridEl = document.getElementById("bookmarkGrid");
        const emptyEl = document.getElementById("emptyState");
        const filterContainer = document.getElementById("categoryFilters");
        const sortSelect = document.getElementById("sortSelect");
        if (!gridEl) return;

        let activeCategory = "All";
        let activeSort = "recent";

        function getFilteredAndSorted() {
            const all = getBookmarks();
            const filtered =
                activeCategory === "All"
                    ? all
                    : all.filter(
                          (item) =>
                              (item.category || "").toLowerCase() ===
                              activeCategory.toLowerCase()
                      );
            const sorted = [...filtered];
            if (activeSort === "recent") {
                sorted.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
            } else if (activeSort === "oldest") {
                sorted.sort((a, b) => (a.savedAt || 0) - (b.savedAt || 0));
            } else if (activeSort === "title") {
                sorted.sort((a, b) =>
                    (a.title || "").localeCompare(b.title || "", ["th", "en"])
                );
            }
            return sorted;
        }

        function render() {
            const items = getFilteredAndSorted();
            gridEl.innerHTML = "";
            if (items.length === 0) {
                if (emptyEl) emptyEl.hidden = false;
                return;
            }
            if (emptyEl) emptyEl.hidden = true;

            items.forEach((item) => {
                const card = document.createElement("article");
                card.className = "bookmark-card";
                const safeImage = sanitizeUrl(item.image);
                const safeUrl = sanitizeUrl(item.url) || "#";
                const mediaHtml = safeImage
                    ? `<img src="${escapeAttr(safeImage)}" alt="${escapeAttr(item.title)}">`
                    : `<div class="card-media-placeholder"><span>${escapeHtml(item.title)}</span></div>`;

                card.innerHTML = `
                    <div class="card-media">
                        ${mediaHtml}
                        <span class="card-badge">${escapeHtml(item.category || "Design")}</span>
                        <button type="button" class="card-remove-top" data-remove-id="${escapeAttr(item.id)}" title="นำออกจากบุ๊กมาร์ก" aria-label="นำ ${escapeAttr(item.title)} ออกจากบุ๊กมาร์ก">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
                                <path d="M18 6L6 18M6 6l12 12"/>
                            </svg>
                        </button>
                    </div>
                    <div class="card-body">
                        <a href="${escapeAttr(safeUrl)}" class="card-link">
                            <h2 class="card-title">${escapeHtml(item.title)}</h2>
                            <p class="card-subtitle">${escapeHtml(item.subtitle || "")}</p>
                        </a>
                        <button type="button" class="card-bookmark-btn" data-remove-id="${escapeAttr(item.id)}" title="เอาออก" aria-label="เอา ${escapeAttr(item.title)} ออกจากบุ๊กมาร์ก">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                <path d="M6 2h12a2 2 0 0 1 2 2v18l-8-4-8 4V4a2 2 0 0 1 2-2z"/>
                            </svg>
                        </button>
                    </div>
                `;
                gridEl.appendChild(card);
            });
        }

        function sanitizeUrl(url) {
            if (!url || typeof url !== "string") return "";
            const trimmed = url.trim();
            if (
                trimmed.startsWith("#") ||
                trimmed.startsWith("/") ||
                trimmed.startsWith("./") ||
                trimmed.startsWith("../") ||
                /^[a-zA-Z0-9_-]+\.(html|png|jpg|jpeg|webp|avif|gif)([?#].*)?$/i.test(trimmed) ||
                /^https?:\/\//i.test(trimmed)
            ) {
                return trimmed;
            }
            return "";
        }

        function escapeHtml(str) {
            return String(str ?? "")
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;");
        }

        function escapeAttr(str) {
            return escapeHtml(str).replace(/'/g, "&#39;");
        }

        gridEl.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-remove-id]");
            if (!btn) return;
            const id = btn.getAttribute("data-remove-id");
            removeBookmark(id);
            render();
        });

        if (filterContainer) {
            filterContainer.addEventListener("click", (e) => {
                const pill = e.target.closest(".filter-pill");
                if (!pill) return;
                filterContainer
                    .querySelectorAll(".filter-pill")
                    .forEach((p) => p.classList.remove("active"));
                pill.classList.add("active");
                activeCategory = pill.getAttribute("data-category") || "All";
                render();
            });
        }

        if (sortSelect) {
            sortSelect.addEventListener("change", (e) => {
                activeSort = e.target.value;
                render();
            });
        }

        window.addEventListener("storage", (e) => {
            if (
                e.key === STORAGE_LIST_KEY ||
                e.key === STORAGE_DETAILS_KEY ||
                e.key === ALT_STORAGE_KEY
            ) {
                render();
            }
        });

        window.addEventListener(CHANGE_EVENT, render);
        render();
    });
})();