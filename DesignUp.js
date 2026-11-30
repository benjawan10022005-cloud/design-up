document.addEventListener("DOMContentLoaded", function () {
    // 1. Helper Function: สร้างดาวระยิบระยับ
    function createStars(containerId, count) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const fragment = document.createDocumentFragment();
        for (let i = 0; i < count; i++) {
            const star = document.createElement('div');
            star.classList.add('star');
            const size = Math.random() * 2.5 + 1.5;
            star.style.width = size + 'px';
            star.style.height = size + 'px';
            star.style.top = Math.random() * 100 + '%';
            star.style.left = Math.random() * 100 + '%';
            star.style.setProperty('--duration', (Math.random() * 2 + 1.5) + 's');
            star.style.animationDelay = (Math.random() * 3) + 's';
            fragment.appendChild(star);
        }
        container.appendChild(fragment);
    }

    createStars('starsContainer', 80);
    createStars('showcaseStars', 40);
    createStars('footerStars', 60);

    // 2. ควบคุม Mobile Hamburger Menu & Dropdown บนมือถือ/แท็บเล็ต
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    const navDropdowns = document.querySelectorAll('.nav-dropdown');
    const navItems = document.querySelectorAll('.nav-item');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', function () {
            const isOpen = navLinks.classList.toggle('active');
            menuToggle.classList.toggle('active', isOpen);
            menuToggle.setAttribute('aria-expanded', isOpen);
        });
    }

    navItems.forEach(item => {
        item.addEventListener('click', function (e) {
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');

            // บนหน้าจอ <= 992px ให้คลิกเพื่อเปิด/ปิดเมนูย่อยแทนการเปลี่ยนหน้าทันที
            if (window.innerWidth <= 992) {
                const parentDropdown = this.closest('.nav-dropdown');
                if (parentDropdown && parentDropdown.querySelector('.dropdown-menu')) {
                    e.preventDefault();
                    const wasOpen = parentDropdown.classList.contains('open');
                    navDropdowns.forEach(d => d.classList.remove('open'));
                    if (!wasOpen) {
                        parentDropdown.classList.add('open');
                    }
                }
            }
        });
    });

    // ปิดเมนูมือถือเมื่อกดเลือกลิงก์ย่อย
    document.querySelectorAll('.dropdown-menu a').forEach(link => {
        link.addEventListener('click', () => {
            if (navLinks && menuToggle) {
                navLinks.classList.remove('active');
                menuToggle.classList.remove('active');
                menuToggle.setAttribute('aria-expanded', 'false');
            }
        });
    });

    // 3. สคริปต์ควบคุมปุ่มลูกศรซ้าย-ขวา สไลด์คลิปวิดีโอ
    const videoSlider = document.getElementById('videoSlider');
    const slideLeft = document.getElementById('slideLeft');
    const slideRight = document.getElementById('slideRight');
    if (slideLeft && slideRight && videoSlider) {
        const getScrollAmount = () => (window.innerWidth <= 600 ? 300 : 360);
        slideLeft.addEventListener('click', function () {
            videoSlider.scrollBy({ left: -getScrollAmount(), behavior: 'smooth' });
        });
        slideRight.addEventListener('click', function () {
            videoSlider.scrollBy({ left: getScrollAmount(), behavior: 'smooth' });
        });
    }

    // 4. สร้างจิ๊กซอว์ + แอนิเมชันลอยประกอบและขยับหนี (ปรับขนาดตามกล่องอัตโนมัติ)
    const jigsawContainer = document.getElementById('jigsawContainer');
    if (jigsawContainer) {
        const pieceCount = 18;
        const jigsawSVG = `
            <svg viewBox="0 0 100 100">
                <path d="M 0,0 L 35,0 C 35,15 65,15 65,0 L 100,0 L 100,35 C 85,35 85,65 100,65 L 100,100 L 65,100 C 65,85 35,85 35,100 L 0,100 L 0,65 C 15,65 15,35 0,35 Z" fill="currentColor"/>
            </svg>
        `;
        const colors = [
            '#ff4757', '#ffa502', '#2ed573', '#1e90ff', 
            '#9b59b6', '#ff6b81', '#eccc68', '#70a1ff', 
            '#ff7f50', '#2bcbba', '#a55eea', '#fd9644', 
            '#fc5c65', '#45aaf2', '#26de81', '#fed330',
            '#eb3b5a', '#fa8231'
        ];
        const pieces = [];

        function calculateJigsawPositions() {
            const boxW = jigsawContainer.offsetWidth || 320;
            const boxH = jigsawContainer.offsetHeight || 280;
            const pieceSize = window.innerWidth <= 600 ? 52 : 70;
            const centerX = (boxW - pieceSize) / 2;
            const centerY = (boxH - pieceSize) / 2;
            const radiusMax = Math.min(boxW, boxH) * 0.34;

            pieces.forEach((p, i) => {
                const angle = (i / pieceCount) * Math.PI * 2;
                const radius = (radiusMax * 0.25) + (p.randFactor * radiusMax * 0.75);
                p.targetX = centerX + Math.cos(angle) * radius;
                p.targetY = centerY + Math.sin(angle) * (radius * 0.85);
                p.element.style.left = p.targetX + 'px';
                p.element.style.top = p.targetY + 'px';
            });
        }

        for (let i = 0; i < pieceCount; i++) {
            const piece = document.createElement('div');
            piece.classList.add('jigsaw-piece');
            piece.innerHTML = jigsawSVG;
            piece.style.color = colors[i % colors.length];

            const startX = (Math.random() - 0.5) * 400;
            const startY = (Math.random() - 0.5) * 400;
            const baseRot = (Math.random() - 0.5) * 40;

            piece.style.opacity = '0';
            piece.style.transform = `translate(${startX}px, ${startY}px) scale(0.2) rotate(120deg)`;
            jigsawContainer.appendChild(piece);

            const pieceData = {
                element: piece,
                targetX: 0,
                targetY: 0,
                baseRot: baseRot,
                randFactor: Math.random()
            };
            pieces.push(pieceData);

            setTimeout(() => {
                piece.style.opacity = '1';
                piece.style.transform = `translate(0px, 0px) scale(1) rotate(${baseRot}deg)`;
            }, 300 + (i * 70));

            const triggerFlee = () => {
                const range = window.innerWidth <= 600 ? 90 : 150;
                const randomX = (Math.random() - 0.5) * range;
                const randomY = (Math.random() - 0.5) * range;
                const randomRot = baseRot + (Math.random() - 0.5) * 60;
                piece.style.transform = `translate(${randomX}px, ${randomY}px) scale(1.2) rotate(${randomRot}deg)`;
                setTimeout(() => {
                    piece.style.transform = `translate(0px, 0px) scale(1) rotate(${baseRot}deg)`;
                }, 1100);
            };
            piece.addEventListener('mouseenter', triggerFlee);
            piece.addEventListener('touchstart', triggerFlee, { passive: true });
        }

        calculateJigsawPositions();
        window.addEventListener('resize', calculateJigsawPositions);

        window.addEventListener('mousemove', function (e) {
            if (window.innerWidth <= 992) return;
            const rect = jigsawContainer.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            pieces.forEach(p => {
                const pieceCenterX = p.targetX + 35;
                const pieceCenterY = p.targetY + 35;
                const dx = pieceCenterX - mouseX;
                const dy = pieceCenterY - mouseY;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 100) {
                    const pushFactor = (100 - dist) / 100;
                    const pushX = (dx / dist) * pushFactor * 90;
                    const pushY = (dy / dist) * pushFactor * 90;
                    p.element.style.transform = `translate(${pushX}px, ${pushY}px) scale(1.15) rotate(${p.baseRot + 20}deg)`;
                }
            });
        });
    }

    // 5. ควบคุมวิดีโอ (เล่นเมื่อเอาเมาส์ชี้)
    const videoCards = document.querySelectorAll(".video-card");
    videoCards.forEach(card => {
        const video = card.querySelector("video");
        if (video) {
            card.addEventListener("mouseenter", () => {
                video.play().catch(() => {});
            });
            card.addEventListener("mouseleave", () => {
                video.pause();
                video.currentTime = 0;
            });
        }
    });

    // 6. จัดวาง Showcase (Desktop กระจายตัว / Tablet & Mobile เป็น Grid) + เปิดแถบข้าง
    const showcaseCanvas = document.getElementById('showcaseCanvas');
    const showcaseItems = document.querySelectorAll('.showcase-item');
    const lessonSidebarOverlay = document.getElementById('lessonSidebarOverlay');
    const sidebarTitle = document.getElementById('sidebarTitle');
    const sidebarImg = document.getElementById('sidebarImg');
    const sidebarDesc = document.getElementById('sidebarDesc');
    const sidebarCloseBtn = document.getElementById('sidebarCloseBtn');

    function openLessonSidebar(item) {
        const title = item.getAttribute('data-title') || item.querySelector('h3')?.textContent?.trim() || '';
        const img = item.getAttribute('data-img') || item.querySelector('img')?.getAttribute('src') || '';
        const desc = item.getAttribute('data-desc') || '';
        if (sidebarTitle) sidebarTitle.textContent = title;
        if (sidebarImg) {
            sidebarImg.src = img;
            sidebarImg.alt = title;
        }
        if (sidebarDesc) sidebarDesc.textContent = desc;
        if (lessonSidebarOverlay) {
            lessonSidebarOverlay.classList.add('active');
        }
    }

    function closeLessonSidebar() {
        if (lessonSidebarOverlay) {
            lessonSidebarOverlay.classList.remove('active');
        }
    }

    if (showcaseCanvas && showcaseItems.length > 0) {
        const initialPositions = [
            { left: 2,  top: 8  },  
            { left: 22, top: 50 },  
            { left: 42, top: 10 },  
            { left: 63, top: 48 },  
            { left: 81, top: 8  }   
        ];

        function layoutShowcaseItems() {
            const isCompact = window.innerWidth <= 992;
            showcaseItems.forEach((item, index) => {
                if (isCompact) {
                    item.style.left = '';
                    item.style.top = '';
                    item.style.transform = '';
                } else {
                    const pos = initialPositions[index] || { left: index * 18, top: 20 };
                    item.style.left = pos.left + '%';
                    item.style.top = pos.top + '%';
                }
            });
        }

        showcaseItems.forEach((item) => {
            item.addEventListener('click', function (e) {
                e.stopPropagation();
                openLessonSidebar(item);
            });
        });

        layoutShowcaseItems();
        window.addEventListener('resize', layoutShowcaseItems);

        window.addEventListener('mousemove', function (e) {
            if (window.innerWidth <= 992) return;
            const canvasRect = showcaseCanvas.getBoundingClientRect();
            const mouseX = e.clientX - canvasRect.left;
            const mouseY = e.clientY - canvasRect.top;
            showcaseItems.forEach(item => {
                const itemRect = item.getBoundingClientRect();
                const itemCenterX = (itemRect.left + itemRect.width / 2) - canvasRect.left;
                const itemCenterY = (itemRect.top + itemRect.height / 2) - canvasRect.top;
                const dx = itemCenterX - mouseX;
                const dy = itemCenterY - mouseY;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 130) {
                    const force = (130 - dist) / 130;
                    const pushX = (dx / dist) * force * 100;
                    const pushY = (dy / dist) * force * 100;
                    const randomRot = (dx > 0 ? 1 : -1) * 10;
                    item.style.transform = `translate(${pushX}px, ${pushY}px) rotate(${randomRot}deg) scale(1.06)`;
                } else {
                    item.style.transform = `translate(0px, 0px) rotate(0deg) scale(1)`;
                }
            });
        });
    }

    if (sidebarCloseBtn) {
        sidebarCloseBtn.addEventListener('click', closeLessonSidebar);
    }
    if (lessonSidebarOverlay) {
        lessonSidebarOverlay.addEventListener('click', function (e) {
            if (e.target === lessonSidebarOverlay) {
                closeLessonSidebar();
            }
        });
    }

    // 7. ควบคุมการคลิกขยายการ์ดใน Design Starter Kit
    const kitCards = document.querySelectorAll('.kit-card');
    kitCards.forEach(card => {
        card.addEventListener('click', function (e) {
            if (e.target.closest('.kit-start-btn')) return;
            kitCards.forEach(c => c.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // 8. ควบคุม Modal โปรไฟล์ทีมงาน
    const profileModal = document.getElementById('profileModal');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    const modalImg = document.getElementById('modalImg');
    const modalName = document.getElementById('modalName');
    const modalRole = document.getElementById('modalRole');
    const modalBio = document.getElementById('modalBio');
    const modalLink = document.getElementById('modalLink');
    const marqueeItems = document.querySelectorAll('.marquee-item');

    marqueeItems.forEach(item => {
        item.addEventListener('click', function () {
            const name = this.getAttribute('data-name');
            const role = this.getAttribute('data-role');
            const img = this.getAttribute('data-img');
            const bio = this.getAttribute('data-bio');
            const link = this.getAttribute('data-link');

            if (modalImg) modalImg.src = img || '';
            if (modalName) modalName.textContent = name || '';
            if (modalRole) modalRole.textContent = `(${role || ''})`;
            if (modalBio) modalBio.textContent = bio || '';
            if (modalLink) modalLink.href = link || '#';

            if (profileModal) {
                profileModal.classList.add('active');
            }
        });
    });

    function closeModal() {
        if (profileModal) {
            profileModal.classList.remove('active');
        }
    }
    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', closeModal);
    }
    if (profileModal) {
        profileModal.addEventListener('click', (e) => {
            if (e.target === profileModal) {
                closeModal();
            }
        });
    }
});
document.addEventListener("DOMContentLoaded", function () {
    // 1. Helper Function: สร้างดาวระยิบระยับ
    function createStars(containerId, count) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const fragment = document.createDocumentFragment();
        for (let i = 0; i < count; i++) {
            const star = document.createElement('div');
            star.classList.add('star');
            const size = Math.random() * 2.5 + 1.5;
            star.style.width = size + 'px';
            star.style.height = size + 'px';
            star.style.top = Math.random() * 100 + '%';
            star.style.left = Math.random() * 100 + '%';
            star.style.setProperty('--duration', (Math.random() * 2 + 1.5) + 's');
            star.style.animationDelay = (Math.random() * 3) + 's';
            fragment.appendChild(star);
        }
        container.appendChild(fragment);
    }
    createStars('starsContainer', 80);
    createStars('showcaseStars', 40);
    createStars('footerStars', 60);

    // 2. Mobile Hamburger Menu & Dropdown บนมือถือ/แท็บเล็ต
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    const navDropdowns = document.querySelectorAll('.nav-dropdown');
    const navItems = document.querySelectorAll('.nav-item');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', function () {
            const isOpen = navLinks.classList.toggle('active');
            menuToggle.classList.toggle('active', isOpen);
            menuToggle.setAttribute('aria-expanded', isOpen);
        });
    }

    navItems.forEach(item => {
        item.addEventListener('click', function (e) {
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');

            if (window.innerWidth <= 992) {
                const parentDropdown = this.closest('.nav-dropdown');
                if (parentDropdown && parentDropdown.querySelector('.dropdown-menu')) {
                    e.preventDefault();
                    const wasOpen = parentDropdown.classList.contains('open');
                    navDropdowns.forEach(d => d.classList.remove('open'));
                    if (!wasOpen) {
                        parentDropdown.classList.add('open');
                    }
                }
            }
        });
    });

    document.querySelectorAll('.dropdown-menu a').forEach(link => {
        link.addEventListener('click', () => {
            if (navLinks && menuToggle) {
                navLinks.classList.remove('active');
                menuToggle.classList.remove('active');
                menuToggle.setAttribute('aria-expanded', 'false');
            }
        });
    });

    // 3. สไลด์คลิปวิดีโอ
    const videoSlider = document.getElementById('videoSlider');
    const slideLeft = document.getElementById('slideLeft');
    const slideRight = document.getElementById('slideRight');

    if (slideLeft && slideRight && videoSlider) {
        const getScrollAmount = () => (window.innerWidth <= 600 ? 300 : 360);
        slideLeft.addEventListener('click', function () {
            videoSlider.scrollBy({ left: -getScrollAmount(), behavior: 'smooth' });
        });
        slideRight.addEventListener('click', function () {
            videoSlider.scrollBy({ left: getScrollAmount(), behavior: 'smooth' });
        });
    }

    // 4. จิ๊กซอว์แบบ Dynamic Responsive Positions
    const jigsawContainer = document.getElementById('jigsawContainer');
    if (jigsawContainer) {
        const pieceCount = 18;
        const jigsawSVG = `
            <svg viewBox="0 0 100 100">
                <path d="M 0,0 L 35,0 C 35,15 65,15 65,0 L 100,0 L 100,35 C 85,35 85,65 100,65 L 100,100 L 65,100 C 65,85 35,85 35,100 L 0,100 L 0,65 C 15,65 15,35 0,35 Z" fill="currentColor"/>
            </svg>
        `;
        const colors = [
            '#ff4757', '#ffa502', '#2ed573', '#1e90ff', 
            '#9b59b6', '#ff6b81', '#eccc68', '#70a1ff', 
            '#ff7f50', '#2bcbba', '#a55eea', '#fd9644', 
            '#fc5c65', '#45aaf2', '#26de81', '#fed330',
            '#eb3b5a', '#fa8231'
        ];
        const pieces = [];

        function calculateJigsawPositions() {
            const boxW = jigsawContainer.offsetWidth || 320;
            const boxH = jigsawContainer.offsetHeight || 280;
            const pieceSize = window.innerWidth <= 600 ? 52 : 70;
            const centerX = (boxW - pieceSize) / 2;
            const centerY = (boxH - pieceSize) / 2;
            const radiusMax = Math.min(boxW, boxH) * 0.34;

            pieces.forEach((p, i) => {
                const angle = (i / pieceCount) * Math.PI * 2;
                const radius = (radiusMax * 0.25) + (p.randFactor * radiusMax * 0.75);
                p.targetX = centerX + Math.cos(angle) * radius;
                p.targetY = centerY + Math.sin(angle) * (radius * 0.85);
                p.element.style.left = p.targetX + 'px';
                p.element.style.top = p.targetY + 'px';
            });
        }

        for (let i = 0; i < pieceCount; i++) {
            const piece = document.createElement('div');
            piece.classList.add('jigsaw-piece');
            piece.innerHTML = jigsawSVG;
            piece.style.color = colors[i % colors.length];

            const startX = (Math.random() - 0.5) * 400;
            const startY = (Math.random() - 0.5) * 400;
            const baseRot = (Math.random() - 0.5) * 40;

            piece.style.opacity = '0';
            piece.style.transform = `translate(${startX}px, ${startY}px) scale(0.2) rotate(120deg)`;
            jigsawContainer.appendChild(piece);

            const pieceData = {
                element: piece,
                targetX: 0,
                targetY: 0,
                baseRot: baseRot,
                randFactor: Math.random()
            };
            pieces.push(pieceData);

            setTimeout(() => {
                piece.style.opacity = '1';
                piece.style.transform = `translate(0px, 0px) scale(1) rotate(${baseRot}deg)`;
            }, 300 + (i * 70));

            const triggerFlee = () => {
                const range = window.innerWidth <= 600 ? 90 : 150;
                const randomX = (Math.random() - 0.5) * range;
                const randomY = (Math.random() - 0.5) * range;
                const randomRot = baseRot + (Math.random() - 0.5) * 60;

                piece.style.transform = `translate(${randomX}px, ${randomY}px) scale(1.2) rotate(${randomRot}deg)`;
                setTimeout(() => {
                    piece.style.transform = `translate(0px, 0px) scale(1) rotate(${baseRot}deg)`;
                }, 1100);
            };

            piece.addEventListener('mouseenter', triggerFlee);
            piece.addEventListener('touchstart', triggerFlee, { passive: true });
        }

        calculateJigsawPositions();
        window.addEventListener('resize', calculateJigsawPositions);

        window.addEventListener('mousemove', function (e) {
            if (window.innerWidth <= 992) return;
            const rect = jigsawContainer.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;

            pieces.forEach(p => {
                const pieceCenterX = p.targetX + 35;
                const pieceCenterY = p.targetY + 35;
                const dx = pieceCenterX - mouseX;
                const dy = pieceCenterY - mouseY;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 100) {
                    const pushFactor = (100 - dist) / 100;
                    const pushX = (dx / dist) * pushFactor * 90;
                    const pushY = (dy / dist) * pushFactor * 90;
                    p.element.style.transform = `translate(${pushX}px, ${pushY}px) scale(1.15) rotate(${p.baseRot + 20}deg)`;
                }
            });
        });
    }

    // 5. วิดีโอเล่นอัตโนมัติเมื่อเอาเมาส์วาง
    const videoCards = document.querySelectorAll(".video-card");
    videoCards.forEach(card => {
        const video = card.querySelector("video");
        if (video) {
            card.addEventListener("mouseenter", () => {
                video.play().catch(() => {});
            });
            card.addEventListener("mouseleave", () => {
                video.pause();
                video.currentTime = 0;
            });
        }
    });

   // 6. Showcase Canvas (Desktop: Scatter / Tablet & Mobile: Auto Grid)
    const showcaseCanvas = document.getElementById('showcaseCanvas');
    const showcaseItems = document.querySelectorAll('.showcase-item');
    const lessonSidebarOverlay = document.getElementById('lessonSidebarOverlay');
    const sidebarTitle = document.getElementById('sidebarTitle');
    const sidebarImg = document.getElementById('sidebarImg');
    const sidebarDesc = document.getElementById('sidebarDesc');
    const sidebarCloseBtn = document.getElementById('sidebarCloseBtn');

    function openLessonSidebar(item) {
        const title = item.getAttribute('data-title') || item.querySelector('h3')?.textContent?.trim() || '';
        const img = item.getAttribute('data-img') || item.querySelector('img')?.getAttribute('src') || '';
        const desc = item.getAttribute('data-desc') || '';

        if (sidebarTitle) sidebarTitle.textContent = title;
        if (sidebarImg) {
            sidebarImg.src = img;
            sidebarImg.alt = title;
        }
        if (sidebarDesc) sidebarDesc.textContent = desc;

        if (lessonSidebarOverlay) {
            lessonSidebarOverlay.classList.add('active');
        }
    }

    function closeLessonSidebar() {
        if (lessonSidebarOverlay) {
            lessonSidebarOverlay.classList.remove('active');
        }
    }

    if (showcaseCanvas && showcaseItems.length > 0) {
        const initialPositions = [
            { left: 2,  top: 8  },
            { left: 22, top: 50 },
            { left: 42, top: 10 },
            { left: 63, top: 48 },
            { left: 81, top: 8  }
        ];

        function layoutShowcaseItems() {
            const isCompact = window.innerWidth <= 992;
            showcaseItems.forEach((item, index) => {
                if (isCompact) {
                    item.style.left = '';
                    item.style.top = '';
                    item.style.transform = '';
                } else {
                    const pos = initialPositions[index] || { left: index * 18, top: 20 };
                    item.style.left = pos.left + '%';
                    item.style.top = pos.top + '%';
                }
            });
        }

        showcaseItems.forEach((item) => {
            item.addEventListener('click', function (e) {
                e.stopPropagation();
                openLessonSidebar(item);
            });
        });

        layoutShowcaseItems();
        window.addEventListener('resize', layoutShowcaseItems);

        window.addEventListener('mousemove', function (e) {
            if (window.innerWidth <= 992) return;
            const canvasRect = showcaseCanvas.getBoundingClientRect();
            const mouseX = e.clientX - canvasRect.left;
            const mouseY = e.clientY - canvasRect.top;

            showcaseItems.forEach(item => {
                const itemRect = item.getBoundingClientRect();
                const itemCenterX = (itemRect.left + itemRect.width / 2) - canvasRect.left;
                const itemCenterY = (itemRect.top + itemRect.height / 2) - canvasRect.top;
                const dx = itemCenterX - mouseX;
                const dy = itemCenterY - mouseY;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 130) {
                    const force = (130 - dist) / 130;
                    const pushX = (dx / dist) * force * 100;
                    const pushY = (dy / dist) * force * 100;
                    const randomRot = (dx > 0 ? 1 : -1) * 10;
                    item.style.transform = `translate(${pushX}px, ${pushY}px) rotate(${randomRot}deg) scale(1.06)`;
                } else {
                    item.style.transform = `translate(0px, 0px) rotate(0deg) scale(1)`;
                }
            });
        });
    }

    if (sidebarCloseBtn) sidebarCloseBtn.addEventListener('click', closeLessonSidebar);
    if (lessonSidebarOverlay) {
        lessonSidebarOverlay.addEventListener('click', function (e) {

            if (e.target === lessonSidebarOverlay) closeLessonSidebar();
        });
    }
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && lessonSidebarOverlay?.classList.contains('active')) {
            closeLessonSidebar();
        }
    });
    // 7. Design Starter Kit Cards
    const kitCards = document.querySelectorAll('.kit-card');
    kitCards.forEach(card => {
        card.addEventListener('click', function (e) {
            if (e.target.closest('.kit-start-btn')) return;
            kitCards.forEach(c => c.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // 8. Modal Profile
    const profileModal = document.getElementById('profileModal');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    const modalImg = document.getElementById('modalImg');
    const modalName = document.getElementById('modalName');
    const modalRole = document.getElementById('modalRole');
    const modalBio = document.getElementById('modalBio');
    const modalLink = document.getElementById('modalLink');
    const marqueeItems = document.querySelectorAll('.marquee-item');

    marqueeItems.forEach(item => {
        item.addEventListener('click', function () {
            const name = this.getAttribute('data-name');
            const role = this.getAttribute('data-role');
            const img = this.getAttribute('data-img');
            const bio = this.getAttribute('data-bio');
            const link = this.getAttribute('data-link');

            if (modalImg) modalImg.src = img || '';
            if (modalName) modalName.textContent = name || '';
            if (modalRole) modalRole.textContent = `(${role || ''})`;
            if (modalBio) modalBio.textContent = bio || '';
            if (modalLink) modalLink.href = link || '#';

            if (profileModal) profileModal.classList.add('active');
        });
    });

    function closeModal() {
        if (profileModal) profileModal.classList.remove('active');
    }

    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    if (profileModal) {
        profileModal.addEventListener('click', (e) => {
            if (e.target === profileModal) closeModal();
        });
    }
});