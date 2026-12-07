let translations = {};
let currentLang = 'en';

async function initTranslations() {
    try {
        const response = await fetch('translations.json');
        if (!response.ok) {
            throw new Error(`Translation request failed: ${response.status}`);
        }
        translations = await response.json();
        applyLanguage(currentLang);
    } catch (error) {
        console.error('Error loading translations:', error);
        updateLanguageControls(currentLang);
    }
}

function applyLanguage(lang) {
    currentLang = ['en', 'zh'].includes(lang) ? lang : 'en';

    document.documentElement.lang = currentLang === 'zh' ? 'zh-CN' : 'en';
    document.title = currentLang === 'zh'
        ? 'Carlos Salas Flores — 产品与技术'
        : 'Carlos Salas Flores — Product & Technology';

    document.querySelectorAll('[data-key]').forEach(element => {
        const key = element.dataset.key;
        const value = translations[currentLang]?.[key];
        if (value) {
            element.innerHTML = value;
        }
    });

    document.querySelectorAll('[data-alt-key]').forEach(element => {
        const value = translations[currentLang]?.[element.dataset.altKey];
        if (value) {
            element.alt = value;
        }
    });

    document.querySelectorAll('[data-aria-key]').forEach(element => {
        const value = translations[currentLang]?.[element.dataset.ariaKey];
        if (value) {
            element.setAttribute('aria-label', value);
        }
    });

    updateLanguageControls(currentLang);
}

function updateLanguageControls(lang) {
    document.querySelectorAll('[data-language]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.language === lang));
    });
}

document.querySelectorAll('[data-language]').forEach(button => {
    button.addEventListener('click', () => applyLanguage(button.dataset.language));
});

initTranslations();

const menuToggle = document.getElementById('menu-toggle');
const primaryNav = document.getElementById('primary-nav');

function closeMenu() {
    if (!menuToggle || !primaryNav) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    primaryNav.classList.remove('is-open');
}

if (menuToggle && primaryNav) {
    menuToggle.addEventListener('click', () => {
        const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
        menuToggle.setAttribute('aria-expanded', String(!isOpen));
        primaryNav.classList.toggle('is-open', !isOpen);
    });

    primaryNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeMenu();
    });

    document.addEventListener('click', event => {
        if (!event.target.closest('.site-header')) closeMenu();
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 900) closeMenu();
    });
}

const notesDialog = document.getElementById('notes-dialog');
const notesOpenButton = document.querySelector('[data-open-notes]');
const notesCloseButton = document.querySelector('[data-close-notes]');

function openNotes() {
    if (!notesDialog) return;
    if (typeof notesDialog.showModal === 'function') {
        notesDialog.showModal();
    } else {
        notesDialog.setAttribute('open', '');
    }
    document.body.classList.add('dialog-open');
}

function closeNotes() {
    if (!notesDialog) return;
    if (typeof notesDialog.close === 'function') {
        notesDialog.close();
    } else {
        notesDialog.removeAttribute('open');
    }
    document.body.classList.remove('dialog-open');
}

if (notesDialog && notesOpenButton && notesCloseButton) {
    notesOpenButton.addEventListener('click', openNotes);
    notesCloseButton.addEventListener('click', closeNotes);
    notesDialog.addEventListener('close', () => document.body.classList.remove('dialog-open'));
    notesDialog.addEventListener('click', event => {
        const rect = notesDialog.getBoundingClientRect();
        const outside = event.clientX < rect.left || event.clientX > rect.right
            || event.clientY < rect.top || event.clientY > rect.bottom;
        if (outside) closeNotes();
    });
}

function initNetwork() {
    const canvas = document.getElementById('hero-network');
    if (!canvas) return;

    const context = canvas.getContext('2d');
    if (!context) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const nodes = [];
    const ripples = [];
    const pointer = { x: null, y: null, radius: 170 };
    let width = 0;
    let height = 0;
    let animationFrame = null;
    let inViewport = true;

    function createNode(x = Math.random() * width, y = Math.random() * height) {
        return {
            x,
            y,
            vx: (Math.random() - 0.5) * 0.42,
            vy: (Math.random() - 0.5) * 0.42,
            radius: Math.random() * 1.3 + 1.1
        };
    }

    function resize() {
        const rect = canvas.getBoundingClientRect();
        width = rect.width;
        height = rect.height;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        context.setTransform(dpr, 0, 0, dpr, 0, 0);

        const targetCount = Math.max(24, Math.min(Math.floor((width * height) / 12000), 90));
        while (nodes.length < targetCount) nodes.push(createNode());
        if (nodes.length > targetCount) nodes.length = targetCount;
        nodes.forEach(node => {
            node.x = Math.min(node.x, width);
            node.y = Math.min(node.y, height);
        });
        requestDraw();
    }

    function updatePointer(event) {
        const rect = canvas.getBoundingClientRect();
        pointer.x = event.clientX - rect.left;
        pointer.y = event.clientY - rect.top;
        requestDraw();
    }

    canvas.addEventListener('pointermove', updatePointer, { passive: true });
    canvas.addEventListener('pointerleave', () => {
        pointer.x = null;
        pointer.y = null;
        requestDraw();
    });
    canvas.addEventListener('pointerdown', event => {
        updatePointer(event);
        nodes.push(createNode(pointer.x, pointer.y));
        if (nodes.length > 115) nodes.shift();
        ripples.push({ x: pointer.x, y: pointer.y, radius: 2, alpha: 0.45 });
        requestDraw();
    });

    function draw() {
        animationFrame = null;
        context.clearRect(0, 0, width, height);

        for (let i = ripples.length - 1; i >= 0; i--) {
            const ripple = ripples[i];
            if (!motionQuery.matches) {
                ripple.radius += 2.2;
                ripple.alpha -= 0.018;
            }
            if (ripple.alpha <= 0 || motionQuery.matches) {
                ripples.splice(i, 1);
                continue;
            }
            context.beginPath();
            context.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
            context.strokeStyle = `rgba(10, 10, 10, ${ripple.alpha})`;
            context.lineWidth = 1;
            context.stroke();
        }

        nodes.forEach(node => {
            if (!motionQuery.matches) {
                node.x += node.vx;
                node.y += node.vy;
                if (node.x <= 0 || node.x >= width) node.vx *= -1;
                if (node.y <= 0 || node.y >= height) node.vy *= -1;

                if (pointer.x !== null) {
                    const dx = pointer.x - node.x;
                    const dy = pointer.y - node.y;
                    const distance = Math.hypot(dx, dy);
                    if (distance < pointer.radius && distance > 10) {
                        const force = (pointer.radius - distance) / pointer.radius;
                        node.x += (dx / distance) * force * 0.45;
                        node.y += (dy / distance) * force * 0.45;
                    }
                }
            }
        });

        for (let i = 0; i < nodes.length; i++) {
            const a = nodes[i];
            for (let j = i + 1; j < nodes.length; j++) {
                const b = nodes[j];
                const distance = Math.hypot(a.x - b.x, a.y - b.y);
                if (distance < 145) {
                    const alpha = (1 - distance / 145) * 0.2;
                    context.beginPath();
                    context.moveTo(a.x, a.y);
                    context.lineTo(b.x, b.y);
                    context.strokeStyle = `rgba(10, 10, 10, ${alpha})`;
                    context.lineWidth = 0.8;
                    context.stroke();
                }
            }

            if (pointer.x !== null) {
                const distance = Math.hypot(a.x - pointer.x, a.y - pointer.y);
                if (distance < pointer.radius) {
                    const alpha = (1 - distance / pointer.radius) * 0.36;
                    context.beginPath();
                    context.moveTo(a.x, a.y);
                    context.lineTo(pointer.x, pointer.y);
                    context.strokeStyle = `rgba(10, 10, 10, ${alpha})`;
                    context.lineWidth = 0.9;
                    context.stroke();
                }
            }

            context.beginPath();
            context.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
            context.fillStyle = 'rgba(10, 10, 10, 0.72)';
            context.fill();
        }

        if (!motionQuery.matches && inViewport && !document.hidden) {
            animationFrame = requestAnimationFrame(draw);
        }
    }

    function requestDraw() {
        if (animationFrame === null && inViewport && !document.hidden) {
            animationFrame = requestAnimationFrame(draw);
        }
    }

    function stopDrawing() {
        if (animationFrame !== null) {
            cancelAnimationFrame(animationFrame);
            animationFrame = null;
        }
    }

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            inViewport = entries[0].isIntersecting;
            if (inViewport) requestDraw();
            else stopDrawing();
        });
        observer.observe(canvas);
    }

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopDrawing();
        else requestDraw();
    });

    motionQuery.addEventListener('change', () => {
        stopDrawing();
        requestDraw();
    });
    window.addEventListener('resize', resize);
    resize();
}

initNetwork();

function initExperienceSphere() {
    const canvas = document.getElementById('experience-sphere');
    const layout = document.querySelector('.experience-layout');
    if (!canvas || !layout) return;

    const context = canvas.getContext('2d');
    if (!context) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const points = [];
    const pointCount = 72;
    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    let width = 0;
    let height = 0;
    let animationFrame = null;
    let inViewport = false;
    let autoAngle = 0;
    let scrollAngle = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let tiltX = 0;
    let tiltY = 0;

    for (let i = 0; i < pointCount; i++) {
        const theta = (2 * Math.PI * i) / goldenRatio;
        const phi = Math.acos(1 - (2 * (i + 0.5)) / pointCount);
        points.push({
            x: Math.cos(theta) * Math.sin(phi),
            y: Math.sin(theta) * Math.sin(phi),
            z: Math.cos(phi)
        });
    }

    const links = [];
    points.forEach((point, index) => {
        points
            .map((other, otherIndex) => ({
                index: otherIndex,
                distance: Math.hypot(point.x - other.x, point.y - other.y, point.z - other.z)
            }))
            .filter(candidate => candidate.index !== index)
            .sort((a, b) => a.distance - b.distance)
            .slice(0, 3)
            .forEach(candidate => {
                const pair = [Math.min(index, candidate.index), Math.max(index, candidate.index)];
                if (!links.some(link => link[0] === pair[0] && link[1] === pair[1])) {
                    links.push(pair);
                }
            });
    });

    function updateScrollAngle() {
        const rect = layout.getBoundingClientRect();
        const travel = Math.max(rect.height - window.innerHeight, 1);
        const progress = Math.min(1, Math.max(0, -rect.top / travel));
        scrollAngle = progress * Math.PI * 2.4;
    }

    function resize() {
        const rect = canvas.parentElement.getBoundingClientRect();
        width = rect.width;
        height = rect.height;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        context.setTransform(dpr, 0, 0, dpr, 0, 0);
        updateScrollAngle();
        requestDraw();
    }

    canvas.addEventListener('pointermove', event => {
        if (motionQuery.matches) return;
        const rect = canvas.getBoundingClientRect();
        targetTiltY = ((event.clientX - rect.left) / rect.width - 0.5) * 0.9;
        targetTiltX = ((event.clientY - rect.top) / rect.height - 0.5) * 0.55;
        requestDraw();
    }, { passive: true });

    canvas.addEventListener('pointerleave', () => {
        targetTiltX = 0;
        targetTiltY = 0;
        requestDraw();
    });

    function draw() {
        animationFrame = null;
        context.clearRect(0, 0, width, height);

        if (!motionQuery.matches) {
            autoAngle += 0.004;
            tiltX += (targetTiltX - tiltX) * 0.08;
            tiltY += (targetTiltY - tiltY) * 0.08;
        }

        const angleY = 0.65 + autoAngle + (motionQuery.matches ? 0 : scrollAngle) + tiltY;
        const angleX = 0.55 + (motionQuery.matches ? 0 : scrollAngle * 0.35) + tiltX;
        const cosY = Math.cos(angleY);
        const sinY = Math.sin(angleY);
        const cosX = Math.cos(angleX);
        const sinX = Math.sin(angleX);
        const radius = Math.min(width, height) * 0.34;
        const centerX = width / 2;
        const centerY = height / 2;

        const projected = points.map(point => {
            const x1 = point.x * cosY - point.z * sinY;
            const z1 = point.z * cosY + point.x * sinY;
            const y2 = point.y * cosX - z1 * sinX;
            const z2 = z1 * cosX + point.y * sinX;
            const scale = 2.4 / (2.4 - z2 * 0.65);
            return {
                x: centerX + x1 * radius * scale,
                y: centerY + y2 * radius * scale,
                z: z2,
                scale
            };
        });

        links.forEach(([first, second]) => {
            const a = projected[first];
            const b = projected[second];
            const alpha = ((a.z + b.z + 2) / 4) * 0.34 + 0.05;
            context.beginPath();
            context.moveTo(a.x, a.y);
            context.lineTo(b.x, b.y);
            context.strokeStyle = `rgba(10, 10, 10, ${alpha})`;
            context.lineWidth = 0.85;
            context.stroke();
        });

        projected.forEach(point => {
            const alpha = ((point.z + 1) / 2) * 0.75 + 0.2;
            context.beginPath();
            context.arc(point.x, point.y, 1.8 * point.scale, 0, Math.PI * 2);
            context.fillStyle = `rgba(10, 10, 10, ${alpha})`;
            context.fill();
        });

        if (!motionQuery.matches && inViewport && !document.hidden) {
            animationFrame = requestAnimationFrame(draw);
        }
    }

    function requestDraw() {
        if (animationFrame === null && inViewport && !document.hidden) {
            animationFrame = requestAnimationFrame(draw);
        }
    }

    function stopDrawing() {
        if (animationFrame !== null) {
            cancelAnimationFrame(animationFrame);
            animationFrame = null;
        }
    }

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            inViewport = entries[0].isIntersecting;
            if (inViewport) requestDraw();
            else stopDrawing();
        });
        observer.observe(canvas);
    } else {
        inViewport = true;
    }

    window.addEventListener('scroll', () => {
        updateScrollAngle();
        requestDraw();
    }, { passive: true });
    window.addEventListener('resize', resize);

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopDrawing();
        else requestDraw();
    });

    motionQuery.addEventListener('change', () => {
        stopDrawing();
        updateScrollAngle();
        requestDraw();
    });

    resize();
}

initExperienceSphere();
