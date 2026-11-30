const AVATAR_STORAGE_KEY = "profileAvatarImage";

document.addEventListener("DOMContentLoaded", () => {
    const dropdowns = document.querySelectorAll(".nav-dropdown");

    // รองรับการเปิด/ปิด Dropdown บนหน้าจอสัมผัส (มือถือ / ไอแพด) และคีย์บอร์ด
    dropdowns.forEach((dropdown) => {
        const trigger = dropdown.querySelector(".nav-item");
        if (!trigger) return;

        trigger.addEventListener("click", (e) => {
            const isTouchLike = window.matchMedia("(hover: none), (pointer: coarse)").matches;
            const href = trigger.getAttribute("href") || "";
            const isPlaceholderLink =
                trigger.classList.contains("unclickable") ||
                href === "#" ||
                href === "#top" ||
                href.startsWith("javascript:");

            if (isTouchLike || isPlaceholderLink) {
                e.preventDefault();
                const willOpen = !dropdown.classList.contains("open");
                closeAllDropdowns(dropdown);
                dropdown.classList.toggle("open", willOpen);
                trigger.setAttribute("aria-expanded", String(willOpen));
            }
        });
    });

    document.addEventListener("click", (e) => {
        if (!e.target.closest(".nav-dropdown")) {
            closeAllDropdowns();
        }
    });

    window.addEventListener("resize", () => {
        if (!window.matchMedia("(hover: none), (pointer: coarse)").matches) {
            closeAllDropdowns();
        }
    });

    // ผูกปุ่มเปลี่ยนหน้าภายในหน้า Profile
    document.querySelectorAll("[data-page]").forEach((el) => {
        el.addEventListener("click", (e) => {
            e.preventDefault();
            const targetPage = el.getAttribute("data-page");
            if (targetPage) {
                closeAllDropdowns();
                showPage(targetPage);
                scrollToTopSmooth();
            }
        });
    });

    // แมปลิงก์ Dropdown ของ Profile (#info, #edit, #notifications)
    const hashToPage = {
        "#info": "profile",
        "#user": "user",
        "#edit": "edit",
        "#notifications": "notification"
    };

    document.querySelectorAll(".dropdown-menu a[data-target-page]").forEach((link) => {
        link.addEventListener("click", (e) => {
            const pageId = link.getAttribute("data-target-page");
            if (pageId && document.getElementById(pageId)) {
                e.preventDefault();
                closeAllDropdowns();
                showPage(pageId);
                scrollToTopSmooth();
            }
        });
    });

    function syncPageFromHash() {
        const mappedPage = hashToPage[window.location.hash] || "profile";
        showPage(mappedPage);
    }

    window.addEventListener("hashchange", syncPageFromHash);

    // คลิกกรอบรูปในหน้าข้อมูลผู้ใช้เพื่อเลือกรูปและเชื่อมไปหน้า PROFILE หลัก
    const changeAvatarBtn = document.getElementById("changeAvatarBtn");
    const avatarInput = document.getElementById("avatarInput");
    if (changeAvatarBtn && avatarInput) {
        changeAvatarBtn.addEventListener("click", () => {
            avatarInput.click();
        });
        avatarInput.addEventListener("change", (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                const imageData = typeof reader.result === "string" ? reader.result : "";
                if (imageData) {
                    localStorage.setItem(AVATAR_STORAGE_KEY, imageData);
                    applyAvatarImage(imageData);
                }
            };
            reader.readAsDataURL(file);
        });
    }

    // ฟอร์มบันทึกข้อมูลส่วนตัว
    const editForm = document.getElementById("editProfileForm");
    if (editForm) {
        editForm.addEventListener("submit", saveProfile);
    }

    // ปุ่มบันทึกการแจ้งเตือน
    const saveNotiBtn = document.getElementById("saveNotificationBtn");
    if (saveNotiBtn) {
        saveNotiBtn.addEventListener("click", saveNotification);
    }

    // โหลดข้อมูลเริ่มต้น
    updateProfile();
    loadAvatarImage();
    loadNotification();
    syncPageFromHash();
});

function closeAllDropdowns(exceptDropdown = null) {
    document.querySelectorAll(".nav-dropdown").forEach((item) => {
        if (item !== exceptDropdown) {
            item.classList.remove("open");
            const trigger = item.querySelector(".nav-item");
            if (trigger) trigger.setAttribute("aria-expanded", "false");
        }
    });
}

function scrollToTopSmooth() {
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function showPage(pageId) {
    const pages = document.querySelectorAll(".page");
    const targetSection = document.getElementById(pageId);
    if (!targetSection) return;

    pages.forEach((page) => {
        page.classList.remove("active");
    });
    targetSection.classList.add("active");

    const saveMsg = document.getElementById("saveMessage");
    const notiMsg = document.getElementById("notificationMessage");
    if (saveMsg) saveMsg.innerText = "";
    if (notiMsg) notiMsg.innerText = "";

    if (pageId === "edit") {
        document.getElementById("name").value = localStorage.getItem("name") || "Benjawan";
        document.getElementById("email").value = localStorage.getItem("email") || "user@email.com";
    }
    if (pageId === "user" || pageId === "profile") {
        updateProfile();
        loadAvatarImage();
    }
}

function saveProfile(event) {
    event.preventDefault();
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    localStorage.setItem("name", name);
    localStorage.setItem("email", email);
    updateProfile();
    showPage("profile");
}

function updateProfile() {
    const name = localStorage.getItem("name") || "Benjawan";
    const email = localStorage.getItem("email") || "user@email.com";
    const displayName = document.getElementById("displayName");
    const displayEmail = document.getElementById("displayEmail");
    const userName = document.getElementById("userName");
    const userEmail = document.getElementById("userEmail");

    if (displayName) displayName.innerText = name;
    if (displayEmail) displayEmail.innerText = email;
    if (userName) userName.innerText = name;
    if (userEmail) userEmail.innerText = email;
}

function applyAvatarImage(imageData) {
    const profileAvatar = document.getElementById("profileAvatar");
    const profileAvatarImg = document.getElementById("profileAvatarImg");
    const userAvatarPicker = document.getElementById("changeAvatarBtn");
    const userAvatarImg = document.getElementById("userAvatarImg");

    if (imageData) {
        if (profileAvatarImg) profileAvatarImg.src = imageData;
        if (userAvatarImg) userAvatarImg.src = imageData;
        if (profileAvatar) profileAvatar.classList.add("has-image");
        if (userAvatarPicker) userAvatarPicker.classList.add("has-image");
    } else {
        if (profileAvatarImg) profileAvatarImg.removeAttribute("src");
        if (userAvatarImg) userAvatarImg.removeAttribute("src");
        if (profileAvatar) profileAvatar.classList.remove("has-image");
        if (userAvatarPicker) userAvatarPicker.classList.remove("has-image");
    }
}

function loadAvatarImage() {
    const savedAvatar = localStorage.getItem(AVATAR_STORAGE_KEY) || "";
    applyAvatarImage(savedAvatar);
}

function saveNotification() {
    const settings = {
        lesson: document.getElementById("lesson").checked,
        news: document.getElementById("news").checked,
        progress: document.getElementById("progress").checked
    };
    localStorage.setItem("notifications", JSON.stringify(settings));
    showPage("profile");
}

function loadNotification() {
    let settings = {};
    try {
        settings = JSON.parse(localStorage.getItem("notifications") || "{}");
    } catch {
        settings = {};
    }
    ["lesson", "news", "progress"].forEach((id) => {
        const checkbox = document.getElementById(id);
        if (checkbox && settings[id] !== undefined) {
            checkbox.checked = Boolean(settings[id]);
        }
    });
}