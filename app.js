// ========================================================
// LISTA DE APPS
// Agrega aquí cada sistema que vayas creando.
// El "path" es la carpeta relativa a este index.html.
// ========================================================
const APPS = [
    {
        title: 'Menú Escolar',
        desc: 'Genera menús semanales de cooperativa a partir de una foto, con IA.',
        icon: '🍎',
        path: 'menu-escolar/index.html',
        tag: 'IA · Visión',
        color: '#e6007e'
    },
    {
        title: 'Desayunos DIF',
        desc: 'Arma los desayunos semanales del DIF capturando cada platillo a mano.',
        icon: '🥣',
        path: 'desayunos-dif/index.html',
        tag: 'Captura manual',
        color: '#10b981'
    },
    {
        title: 'Mis Cobros',
        desc: 'Gestiona los cobros de suscripciones de forma eficiente.',
        icon: '💳',
        path: 'mis-cobros/index.html',
        tag: 'Gestión',
        color: '#3b82f6'
    },
    {
        title: 'Cubi Art',
        desc: 'Dibuja pixel art y calcula el costo real en hojas de colores, material y precio de venta.',
        icon: '🟥',
        path: 'https://ateresatorres.github.io/CubiArt/',
        tag: 'DISEÑO · CÁLCULO',
        color: '#ff1a75',
        external: true // Indica que es un enlace externo
    }
];

// ========================================================
// REFERENCIAS DOM
// ========================================================
const grid = document.getElementById('hub-grid');
const search = document.getElementById('hub-search');
const empty = document.getElementById('hub-empty');
const count = document.getElementById('hub-count');
const clock = document.getElementById('hub-clock');

// ========================================================
// RENDER DE TARJETAS
// ========================================================
function renderApps(lista) {
    grid.innerHTML = '';

    if (lista.length === 0) {
        empty.hidden = false;
        return;
    }
    empty.hidden = true;

    lista.forEach(app => {
        const a = document.createElement('a');
        a.className = 'app-card';
        a.href = app.path;
        
        // Si es externa o empieza con http, abrir en nueva pestaña
        if (app.external || app.path.startsWith('http')) {
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
        }

        a.style.setProperty('--app-color', app.color || '#7c3aed');
        a.innerHTML = `
      <div class="app-card-icon">${app.icon || '📦'}</div>
      <div class="app-card-title">${app.title}</div>
      <div class="app-card-desc">${app.desc || ''}</div>
      <div class="app-card-footer">
        <span class="app-card-tag">${app.tag || 'App'}</span>
        <span class="app-card-arrow">${app.external ? '↗' : '→'}</span>
      </div>
    `;
        grid.appendChild(a);
    });
}

// ========================================================
// BUSCADOR (filtra por título, descripción y tag)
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
// RELOJ DEL HEADER
// ========================================================
function actualizarReloj() {
    const now = new Date();
    const fecha = now.toLocaleDateString('es-MX', {
        weekday: 'long', day: 'numeric', month: 'long'
    });
    const hora = now.toLocaleTimeString('es-MX', {
        hour: '2-digit', minute: '2-digit'
    });
    clock.textContent = `${fecha} · ${hora}`;
}

// ========================================================
// INICIALIZACIÓN
// ========================================================
count.textContent = APPS.length;
renderApps(APPS);
actualizarReloj();
setInterval(actualizarReloj, 30 * 1000); // cada 30s
