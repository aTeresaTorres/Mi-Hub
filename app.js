// ========================================================
// LISTA DE APPS
// Agrega aquí cada sistema que vayas creando.
// "path" puede ser una carpeta relativa o una URL externa.
// ========================================================
const APPS = [
    {
        title: 'MENÚ ESCOLAR',
        desc: 'Genera menús semanales de cooperativa a partir de una foto, con IA.',
        icon: '🍎',
        path: 'menu-escolar/index.html',
        tag: 'IA · Visión',
        color: '#e6007e'
    },
    {
        title: 'MIS COBROS',
        desc: 'Gestiona los cobros de suscripciones de forma eficiente.',
        icon: '💳',
        path: 'mis-cobros/index.html',
        tag: 'Gestión',
        color: '#3b82f6'
    },
    {
        title: 'DESAYUNO DIF',
        desc: 'Arma los desayunos semanales del DIF capturando cada platillo a mano.',
        icon: '🥣',
        path: 'desayunos-dif/index.html',
        tag: 'Captura manual',
        color: '#10b981'
    },
    {
        title: 'CUBI ART',
        desc: 'Dibuja pixel art y calcula el costo real en hojas de colores, material y precio de venta.',
        icon: '🟥',
        path: 'https://ateresatorres.github.io/CubiArt/', // <-- CAMBIA ESTA URL
        tag: 'DISEÑO / CÁLCULO',
        color: '#ff1a75',
        external: true
    }
];

// Posiciones alrededor del núcleo (siguiendo las capturas)
const POSITIONS = ['tl', 'tr', 'bl', 'br'];

// ========================================================
// REFERENCIAS DOM
// ========================================================
const grid = document.getElementById('hub-grid');
const search = document.getElementById('hub-search');
const empty = document.getElementById('hub-empty');
const count = document.getElementById('hub-count');
const clock = document.getElementById('hub-clock');

// ========================================================
// RENDER DE NODOS
// ========================================================
function renderApps(lista) {
    grid.innerHTML = '';
    grid.classList.remove('has-focus');

    if (lista.length === 0) {
        empty.hidden = false;
        return;
    }
    empty.hidden = true;

    lista.forEach((app, index) => {
        const a = document.createElement('a');
        a.className = 'app-node';
        a.href = app.path;
        a.dataset.pos = POSITIONS[index % POSITIONS.length];
        a.style.animationDelay = `${0.08 * index + 0.1}s`;

        if (app.external || app.path.startsWith('http')) {
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
        }

        a.innerHTML = `
            <span class="app-node-icon" style="background:${app.color}22; border-color:${app.color}88;">
                ${app.icon || '📦'}
            </span>
            <span class="app-node-label">${app.title}</span>
            <span class="app-node-desc">
                ${app.desc || ''}
                ${app.tag ? `<br><span class="app-node-tag">${app.tag}</span>` : ''}
            </span>
        `;

        // Enfoque dinámico: al entrar, los demás se encogen
        a.addEventListener('mouseenter', () => grid.classList.add('has-focus'));
        a.addEventListener('mouseleave', () => grid.classList.remove('has-focus'));
        a.addEventListener('focus', () => grid.classList.add('has-focus'));
        a.addEventListener('blur', () => grid.classList.remove('has-focus'));

        grid.appendChild(a);
    });
}

// ========================================================
// BUSCADOR
// ========================================================
search.addEventListener('input', () => {
    const q = search.value.trim().toLowerCase();
    if (!q) {
        renderApps(APPS);
        return;
    }
    const filtradas = APPS.filter(app =>
        (app.title || '').toLowerCase().includes(q) ||
        (app.desc || '').toLowerCase().includes(q) ||
        (app.tag || '').toLowerCase().includes(q)
    );
    renderApps(filtradas);
});

// ========================================================
// RELOJ
// ========================================================
function actualizarReloj() {
    const now = new Date();
    const fecha = now.toLocaleDateString('es-MX', {
        weekday: 'short', day: 'numeric', month: 'short'
    });
    const hora = now.toLocaleTimeString('es-MX', {
        hour: '2-digit', minute: '2-digit'
    });
    clock.textContent = `${fecha} · ${hora}`;
}

// ========================================================
// PARTÍCULAS FLOTANTES
// ========================================================
const canvas = document.getElementById('particles');
const ctx = canvas.getContext('2d');
let particles = [];
let W = 0, H = 0;
let mouse = { x: -9999, y: -9999 };

function resizeCanvas() {
    W = canvas.width = window.innerWidth * devicePixelRatio;
    H = canvas.height = window.innerHeight * devicePixelRatio;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
}

function createParticles() {
    const count = Math.min(90, Math.floor((window.innerWidth * window.innerHeight) / 16000));
    particles = [];
    for (let i = 0; i < count; i++) {
        particles.push({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            r: Math.random() * 1.8 + 0.4,
            vx: (Math.random() - 0.5) * 0.35,
            vy: (Math.random() - 0.5) * 0.35,
            alpha: Math.random() * 0.6 + 0.2,
            phase: Math.random() * Math.PI * 2,
            twinkle: Math.random() * 0.02 + 0.005
        });
    }
}

function drawParticles() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.twinkle;

        // Repulsión suave con el mouse
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 90) {
            const force = (90 - dist) / 90;
            p.x += (dx / dist) * force * 1.2;
            p.y += (dy / dist) * force * 1.2;
        }

        // Rebote en bordes
        if (p.x < 0) p.x = window.innerWidth;
        if (p.x > window.innerWidth) p.x = 0;
        if (p.y < 0) p.y = window.innerHeight;
        if (p.y > window.innerHeight) p.y = 0;

        const opacity = p.alpha * (0.55 + 0.45 * Math.sin(p.phase));

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(170, 190, 255, ${opacity})`;
        ctx.shadowColor = 'rgba(140, 165, 255, 0.8)';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    requestAnimationFrame(drawParticles);
}

window.addEventListener('resize', () => {
    resizeCanvas();
    createParticles();
});

window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});

window.addEventListener('mouseleave', () => {
    mouse.x = -9999;
    mouse.y = -9999;
});

// ========================================================
// INICIALIZACIÓN
// ========================================================
count.textContent = APPS.length;
renderApps(APPS);
actualizarReloj();
setInterval(actualizarReloj, 30 * 1000);

resizeCanvas();
createParticles();
drawParticles();