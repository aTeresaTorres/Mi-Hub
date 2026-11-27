// ========================================================
// REFERENCIAS DOM
// ========================================================
const $ = (id) => document.getElementById(id);

const pantallaResultado = $('pantalla-resultado');
const btnGenerar = $('btn-generar');
const btnVerPreview = $('btn-ver-preview');
const btnLimpiar = $('btn-limpiar');
const estadoIA = $('estado-ia');

// Selector de método
const methodBtns = document.querySelectorAll('.method-btn');
const panelFoto = $('panel-foto');
const panelVoz = $('panel-voz');
let metodoActivo = 'foto';

// Foto
const dropzone = $('dropzone');
const inFoto = $('in-foto');
const dropzoneEmpty = $('dropzone-empty');
const dropzonePreview = $('dropzone-preview');
const imgPreview = $('img-preview');
const btnQuitarFoto = $('btn-quitar-foto');
const textoExtraFoto = $('texto-extra-foto');

// Voz
const btnMic = $('btn-mic');
const btnMicClear = $('btn-mic-clear');
const micLabel = $('mic-label');
const vozEstado = $('voz-estado');
const textoVoz = $('texto-voz');
const textoExtraVoz = $('texto-extra-voz');

// Estado imagen
let imagenBase64 = null;
let imagenMime = 'image/jpeg';

// ========================================================
// API KEY GEMINI
// ========================================================
const API_KEY_STORAGE = 'menu-escolar-gemini-key';

const btnApiToggle = $('btn-api-toggle');
const btnApiClose = $('btn-api-close');
const apiPanel = $('api-panel');
const inApiKey = $('in-api-key');
const btnApiSave = $('btn-api-save');
const btnApiClear = $('btn-api-clear');
const btnApiVisibility = $('btn-api-toggle-visibility');
const apiFeedback = $('api-feedback');
const apiStatusDot = $('api-status-dot');

function getApiKey() { return localStorage.getItem(API_KEY_STORAGE) || ''; }

function setApiKey(key) {
  if (key && key.trim()) localStorage.setItem(API_KEY_STORAGE, key.trim());
  else localStorage.removeItem(API_KEY_STORAGE);
  actualizarEstadoApi();
}

function actualizarEstadoApi() {
  const key = getApiKey();
  const tiene = !!key && key.length > 10;
  apiStatusDot.classList.toggle('api-dot-on', tiene);
  apiStatusDot.classList.toggle('api-dot-off', !tiene);
  inApiKey.value = key;
}

function mostrarFeedbackApi(msg, tipo = '') {
  apiFeedback.textContent = msg;
  apiFeedback.className = 'api-feedback ' + tipo;
}

btnApiToggle.addEventListener('click', () => {
  apiPanel.hidden = !apiPanel.hidden;
  if (!apiPanel.hidden) { inApiKey.focus(); mostrarFeedbackApi(''); }
});
btnApiClose.addEventListener('click', () => { apiPanel.hidden = true; });
btnApiVisibility.addEventListener('click', () => {
  inApiKey.type = inApiKey.type === 'password' ? 'text' : 'password';
});
btnApiSave.addEventListener('click', () => {
  const val = inApiKey.value.trim();
  if (!val) return mostrarFeedbackApi('Escribe una API Key antes de guardar.', 'error');
  if (val.length < 20) return mostrarFeedbackApi('La API Key parece incompleta. Revísala.', 'error');
  setApiKey(val);
  mostrarFeedbackApi('Guardada correctamente.', 'exito');
  setTimeout(() => { apiPanel.hidden = true; }, 900);
});
btnApiClear.addEventListener('click', () => {
  setApiKey(''); inApiKey.value = '';
  mostrarFeedbackApi('API Key borrada.', 'error');
});
inApiKey.addEventListener('keydown', (e) => { if (e.key === 'Enter') btnApiSave.click(); });

actualizarEstadoApi();

// ========================================================
// SELECTOR DE MÉTODO
// ========================================================
methodBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const m = btn.dataset.method;
    if (m === metodoActivo) return;
    metodoActivo = m;
    methodBtns.forEach(b => {
      const on = b.dataset.method === m;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    panelFoto.hidden = m !== 'foto';
    panelVoz.hidden = m !== 'voz';
    setEstadoIA('');
  });
});

// ========================================================
// ESTRUCTURA DE DATOS
// ========================================================
const diasData = {
  lunes: { label: 'LUNES', cls: 'card-lunes', titleCls: 'title-lunes', items: [] },
  martes: { label: 'MARTES', cls: 'card-martes', titleCls: 'title-martes', items: [] },
  miercoles: { label: 'MIÉRCOLES', cls: 'card-miercoles', titleCls: 'title-miercoles', items: [] },
  jueves: { label: 'JUEVES', cls: 'card-jueves', titleCls: 'title-jueves', items: [] },
  viernes: { label: 'VIERNES', cls: 'card-viernes', titleCls: 'title-viernes', items: [] }
};

let guisadosData = [
  { dia: 'LUNES', key: 'lunes', value: '' },
  { dia: 'MARTES', key: 'martes', value: '' },
  { dia: 'MIÉRCOLES', key: 'miercoles', value: '' },
  { dia: 'JUEVES', key: 'jueves', value: '' },
  { dia: 'VIERNES', key: 'viernes', value: '' }
];

const DIARIAMENTE_DEFAULT = [
  { nombre: 'GELATINAS', precio: '$10', activo: true },
  { nombre: 'FLAN', precio: '$12', activo: true },
  { nombre: 'PALOMITAS', precio: '$10', activo: true },
  { nombre: 'CARLOTAS', precio: '$15', activo: true },
  { nombre: 'CACAHUATES', precio: '$10', activo: true },
  { nombre: 'AGUA NATURAL', precio: '$15', activo: true },
  { nombre: 'CHOCOMILK', precio: '$15', activo: true },
  { nombre: 'GALLETA DE AVENA', precio: '$13', activo: true },
  { nombre: 'GALLETA DE NUÉZ', precio: '$10', activo: true },
  { nombre: 'CHOCOBANANA', precio: '$10', activo: true },
  { nombre: 'HIELITOS', precio: '$10', activo: true },
  { nombre: 'YOGURT CON FRUTA', precio: '$15', activo: true },
  { nombre: 'FRUTA PICADA', precio: '$12', activo: true },
  { nombre: 'ARRÓZ CON LECHE', precio: '$15', activo: true },
  { nombre: 'ENERGÉTICAS', precio: '$30', activo: true }
];

let diariamenteItems = JSON.parse(JSON.stringify(DIARIAMENTE_DEFAULT));

// ========================================================
// PERSISTENCIA
// ========================================================
const STORAGE_KEY = 'menu-escolar-config-v3';

function guardarEstado() {
  try {
    const estado = {
      linea1: $('in-linea1').value,
      linea2: $('in-linea2').value,
      footerInfantil: $('in-footer-infantil').value,
      footerMaestros: $('in-footer-maestros').value,
      dias: {},
      guisados: guisadosData,
      diariamenteItems,
      timestamp: Date.now()
    };
    ['lunes', 'martes', 'miercoles', 'jueves', 'viernes'].forEach(k => {
      estado.dias[k] = diasData[k].items;
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
  } catch (e) { console.warn('No se pudo guardar:', e); }
}

function cargarEstado() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const e = JSON.parse(raw);

    if (e.linea1) $('in-linea1').value = e.linea1;
    if (e.linea2) {
      const sel = $('in-linea2');
      if (Array.from(sel.options).some(o => o.value === e.linea2)) sel.value = e.linea2;
    }
    if (e.footerInfantil) $('in-footer-infantil').value = e.footerInfantil;
    if (e.footerMaestros) $('in-footer-maestros').value = e.footerMaestros;

    if (e.dias && typeof e.dias === 'object') {
      ['lunes', 'martes', 'miercoles', 'jueves', 'viernes'].forEach(k => {
        if (Array.isArray(e.dias[k])) {
          diasData[k].items = e.dias[k].map(i => ({
            nombre: i.nombre || '', precio: i.precio || '', activo: i.activo !== false
          }));
        }
      });
    }
    if (Array.isArray(e.guisados) && e.guisados.length === 5) {
      guisadosData.forEach((g, i) => {
        if (e.guisados[i] && typeof e.guisados[i].value === 'string') g.value = e.guisados[i].value;
      });
    }
    if (Array.isArray(e.diariamenteItems) && e.diariamenteItems.length > 0) {
      diariamenteItems = e.diariamenteItems;
    }
  } catch (err) { console.warn('No se pudo cargar:', err); }
}

// ========================================================
// RENDER CONTROLES
// ========================================================
function renderDias() {
  const c = $('dias-container');
  c.innerHTML = '';
  ['lunes', 'martes', 'miercoles', 'jueves', 'viernes'].forEach(k => {
    const d = diasData[k];
    const div = document.createElement('div');
    div.innerHTML = `
      <div class="day-group-title ${d.titleCls}">${d.label}</div>
      <div class="items-container" id="items-${k}"></div>
      <button class="add-row-btn" type="button" onclick="agregarItemDia('${k}')">+ Agregar platillo</button>
    `;
    c.appendChild(div);
    renderDiaItems(k);
  });
}

function renderDiaItems(key) {
  const c = $(`items-${key}`);
  if (!c) return;
  c.innerHTML = '';
  diasData[key].items.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = 'item-row';
    row.innerHTML = `
      <div class="checkbox-wrap">
        <input type="checkbox" ${item.activo ? 'checked' : ''} onchange="toggleDiaItem('${key}', ${idx})">
      </div>
      <input type="text" value="${escapeAttr(item.nombre)}" oninput="updateDiaItem('${key}', ${idx}, 'nombre', this.value)">
      <input type="text" class="price-input" value="${escapeAttr(item.precio)}" oninput="updateDiaItem('${key}', ${idx}, 'precio', this.value)">
      <button class="btn-remove" type="button" onclick="eliminarDiaItem('${key}', ${idx})">✕</button>
    `;
    c.appendChild(row);
  });
}

function escapeAttr(str) {
  return String(str ?? '').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function agregarItemDia(key) {
  diasData[key].items.push({ nombre: 'Nuevo platillo', precio: '$0', activo: true });
  renderDiaItems(key); guardarEstado();
}
function eliminarDiaItem(key, idx) {
  diasData[key].items.splice(idx, 1);
  renderDiaItems(key); guardarEstado(); actualizarTodo();
}
function toggleDiaItem(key, idx) {
  diasData[key].items[idx].activo = !diasData[key].items[idx].activo;
  guardarEstado(); actualizarTodo();
}
function updateDiaItem(key, idx, field, val) {
  diasData[key].items[idx][field] = val; guardarEstado();
}

// ========================================================
// GUISADOS
// ========================================================
function renderGuisados() {
  const c = $('guisados-container');
  c.innerHTML = '';
  guisadosData.forEach((g, i) => {
    const row = document.createElement('div');
    row.className = 'item-row';
    row.innerHTML = `
      <span style="font-weight:600;font-size:13px;min-width:80px;color:#444;">${g.dia}</span>
      <input type="text" value="${escapeAttr(g.value)}" oninput="updateGuisado(${i}, this.value)">
    `;
    c.appendChild(row);
  });
}
function updateGuisado(i, val) { guisadosData[i].value = val; guardarEstado(); }

// ========================================================
// DIARIAMENTE
// ========================================================
function renderDiariamente() {
  const c = $('diariamente-container');
  c.innerHTML = '';
  diariamenteItems.forEach((item, i) => {
    const row = document.createElement('div');
    row.className = 'item-row';
    row.innerHTML = `
      <div class="checkbox-wrap">
        <input type="checkbox" ${item.activo ? 'checked' : ''} onchange="toggleDiario(${i})">
      </div>
      <input type="text" value="${escapeAttr(item.nombre)}" oninput="updateDiario(${i}, 'nombre', this.value)">
      <input type="text" class="price-input" value="${escapeAttr(item.precio)}" oninput="updateDiario(${i}, 'precio', this.value)">
      <button class="btn-remove" type="button" onclick="eliminarDiario(${i})">✕</button>
    `;
    c.appendChild(row);
  });
}
function toggleDiario(i) { diariamenteItems[i].activo = !diariamenteItems[i].activo; guardarEstado(); actualizarTodo(); }
function updateDiario(i, f, v) { diariamenteItems[i][f] = v; guardarEstado(); }
function eliminarDiario(i) { diariamenteItems.splice(i, 1); renderDiariamente(); guardarEstado(); actualizarTodo(); }
function agregarItemDiario() {
  diariamenteItems.push({ nombre: 'Nuevo producto', precio: '$10', activo: true });
  renderDiariamente(); guardarEstado(); actualizarTodo();
}

// ========================================================
// LIMPIAR TODO
// ========================================================
function limpiarTodo() {
  if (!confirm('¿Borrar todos los días, guisados y productos diarios? Los textos se conservan.')) return;
  ['lunes', 'martes', 'miercoles', 'jueves', 'viernes'].forEach(k => {
    diasData[k].items = []; renderDiaItems(k);
  });
  guisadosData.forEach(g => { g.value = ''; }); renderGuisados();
  diariamenteItems = JSON.parse(JSON.stringify(DIARIAMENTE_DEFAULT)); renderDiariamente();
  textoVoz.value = '';
  textoExtraFoto.value = '';
  textoExtraVoz.value = '';
  quitarFoto();
  setEstadoIA('Menú limpiado.', 'exito');
  guardarEstado(); actualizarTodo();
}

// ========================================================
// DICTADO POR VOZ (Web Speech API)
// ========================================================
const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognizer = null;
let dictando = false;
let dictadoFinal = '';

function initSpeech() {
  if (!SpeechRec) {
    vozEstado.textContent = 'Este navegador no soporta dictado por voz. Usa Chrome/Edge o escribe el texto a mano.';
    vozEstado.className = 'voice-status error';
    btnMic.disabled = true;
    return;
  }
  recognizer = new SpeechRec();
  recognizer.lang = 'es-MX';
  recognizer.continuous = true;
  recognizer.interimResults = true;

  recognizer.onresult = (ev) => {
    let interim = '';
    for (let i = ev.resultIndex; i < ev.results.length; i++) {
      const t = ev.results[i][0].transcript;
      if (ev.results[i].isFinal) dictadoFinal += t + ' ';
      else interim += t;
    }
    textoVoz.value = (dictadoFinal + interim).trim();
  };

  recognizer.onerror = (ev) => {
    if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
      vozEstado.textContent = 'Permiso de micrófono denegado.';
      vozEstado.className = 'voice-status error';
    } else if (ev.error === 'no-speech') {
      vozEstado.textContent = 'No se detectó voz. Intenta de nuevo.';
      vozEstado.className = 'voice-status warn';
    } else {
      vozEstado.textContent = 'Error de dictado: ' + ev.error;
      vozEstado.className = 'voice-status error';
    }
    detenerDictado();
  };

  recognizer.onend = () => {
    if (dictando) {
      try { recognizer.start(); } catch (e) {}
    } else {
      detenerDictado();
    }
  };
}

function iniciarDictado() {
  if (!recognizer) return;
  dictadoFinal = textoVoz.value ? textoVoz.value + ' ' : '';
  dictando = true;
  try { recognizer.start(); } catch (e) {}
  btnMic.classList.add('recording');
  micLabel.textContent = 'Detener dictado';
  vozEstado.textContent = 'Escuchando...';
  vozEstado.className = 'voice-status listening';
}

function detenerDictado() {
  dictando = false;
  try { recognizer && recognizer.stop(); } catch (e) {}
  btnMic.classList.remove('recording');
  micLabel.textContent = 'Iniciar dictado';
  if (vozEstado.className.includes('listening')) {
    vozEstado.textContent = 'Dictado detenido.';
    vozEstado.className = 'voice-status';
  }
}

btnMic.addEventListener('click', () => { dictando ? detenerDictado() : iniciarDictado(); });
btnMicClear.addEventListener('click', () => {
  textoVoz.value = '';
  dictadoFinal = '';
  vozEstado.textContent = '';
  vozEstado.className = 'voice-status';
});

initSpeech();

// ========================================================
// FOTO: dropzone + compresión
// ========================================================
dropzone.addEventListener('click', (e) => {
  if (e.target.closest('#btn-quitar-foto')) return;
  inFoto.click();
});
dropzone.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inFoto.click(); }
});
['dragenter', 'dragover'].forEach(ev => {
  dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.add('dragover'); });
});
['dragleave', 'drop'].forEach(ev => {
  dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.remove('dragover'); });
});
dropzone.addEventListener('drop', (e) => {
  const file = e.dataTransfer?.files?.[0];
  if (file && file.type.startsWith('image/')) cargarFoto(file);
});
inFoto.addEventListener('change', () => {
  const file = inFoto.files?.[0];
  if (file) cargarFoto(file);
  inFoto.value = '';
});
btnQuitarFoto.addEventListener('click', (e) => { e.stopPropagation(); quitarFoto(); });

function quitarFoto() {
  imagenBase64 = null; imagenMime = 'image/jpeg';
  imgPreview.src = '';
  dropzonePreview.hidden = true;
  dropzoneEmpty.hidden = false;
}

async function cargarFoto(file) {
  try {
    setEstadoIA('Preparando imagen...');
    const c = await comprimirImagen(file, 1600, 0.85);
    imagenBase64 = c.base64; imagenMime = c.mime;
    imgPreview.src = c.dataUrl;
    dropzonePreview.hidden = false;
    dropzoneEmpty.hidden = true;
    setEstadoIA('Foto lista. Pulsa "Procesar con IA".', 'exito');
  } catch (err) {
    console.error(err);
    setEstadoIA('❌ No se pudo leer la imagen.', 'error');
  }
}

function comprimirImagen(file, maxLado, calidad) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Error leyendo archivo'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Imagen inválida'));
      img.onload = () => {
        let { width, height } = img;
        const esc = Math.min(1, maxLado / Math.max(width, height));
        const w = Math.round(width * esc);
        const h = Math.round(height * esc);
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', calidad);
        resolve({ dataUrl, base64: dataUrl.split(',')[1], mime: 'image/jpeg' });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// ========================================================
// GEMINI — esquema y prompts
// ========================================================
const GEMINI_MODEL = 'gemini-3.8-flash';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    linea1: { type: 'string', nullable: true },
    linea2: { type: 'string', nullable: true },
    dias: {
      type: 'object',
      properties: {
        lunes:     { type: 'array', items: platilloSchema() },
        martes:    { type: 'array', items: platilloSchema() },
        miercoles: { type: 'array', items: platilloSchema() },
        jueves:    { type: 'array', items: platilloSchema() },
        viernes:   { type: 'array', items: platilloSchema() }
      },
      required: ['lunes','martes','miercoles','jueves','viernes']
    },
    guisados: {
      type: 'object',
      properties: {
        lunes:     { type: 'string', nullable: true },
        martes:    { type: 'string', nullable: true },
        miercoles: { type: 'string', nullable: true },
        jueves:    { type: 'string', nullable: true },
        viernes:   { type: 'string', nullable: true }
      },
      required: ['lunes','martes','miercoles','jueves','viernes']
    }
  },
  required: ['dias','guisados']
};

function platilloSchema() {
  return {
    type: 'object',
    properties: {
      nombre: { type: 'string' },
      precio: { type: 'string' },
      activo: { type: 'boolean' }
    },
    required: ['nombre','precio','activo']
  };
}

function promptFoto(extra) {
  let p = `Eres un asistente experto en leer menús escolares desde fotografías.
Vas a recibir UNA foto de un menú de cooperativa escolar. Extrae TODA la información y devuélvela en el JSON solicitado.

REGLAS:
1. Identifica los días de la semana (lunes a viernes). Si un día no aparece, deja su array vacío.
2. Incluye TODOS los platillos y bebidas que aparezcan dentro del día correspondiente. Las bebidas van como platillos del día.
3. Precios: "3 x 25" → "3 X $25". "25" → "$25". Sin precio → "".
4. Nombres de platillos SIEMPRE en MAYÚSCULAS.
5. "guisados": un solo guisado por día si la foto tiene esa sección; si no, "".
6. NO inventes platillos, precios ni días.
7. Ignora logotipos y texto decorativo.
8. Si la imagen está borrosa, extrae lo que puedas sin inventar.
9. Si lees escuela o nivel, ponlo en "linea1"/"linea2"; si no, null.

`;
  if (extra && extra.trim()) p += `INSTRUCCIONES ADICIONALES:\n"""${extra.trim()}"""\n\n`;
  p += `Devuelve SOLO el JSON que cumpla el schema.`;
  return p;
}

function promptVoz(texto, extra) {
  let p = `Eres un asistente que convierte un dictado en español sobre un menú escolar en JSON estructurado.

El usuario te dará un texto transcrito por voz. Puede tener errores de dictado, muletillas y desorden.
Interpreta la intención y devuelve SOLO el JSON que cumpla el schema.

REGLAS:
1. Identifica los días (lunes a viernes). Si un día no se menciona, deja su array vacío.
2. TODA comida o bebida mencionada va dentro del día correspondiente. Las aguas/refrescos también.
3. Precios: "3 por 25" o "3 x 25" → "3 X $25". "tacos a 25" → "$25". Sin precio → "".
4. Nombres SIEMPRE en MAYÚSCULAS.
5. "guisados": un solo guisado por día si se menciona ("de guisado el lunes ..."). Si no, "".
6. Ignora muletillas ("eh", "este", "o sea", "a ver").
7. NO inventes platillos, bebidas ni precios.
8. Si menciona la escuela o nivel, ponlo en "linea1"/"linea2"; si no, null.

EJEMPLO:
Texto: "El lunes tacos a 3 x 25 y aguas de jamaica a 15. El martes enchiladas a 30 con agua de horchata a 15. De guisado el lunes picadillo."
Salida:
{"dias":{"lunes":[{"nombre":"TACOS","precio":"3 X $25","activo":true},{"nombre":"AGUA DE JAMAICA","precio":"$15","activo":true}],"martes":[{"nombre":"ENCHILADAS","precio":"$30","activo":true},{"nombre":"AGUA DE HORCHATA","precio":"$15","activo":true}],"miercoles":[],"jueves":[],"viernes":[]},"guisados":{"lunes":"PICADILLO","martes":"","miercoles":"","jueves":"","viernes":""},"linea1":null,"linea2":null}

`;
  if (extra && extra.trim()) p += `INSTRUCCIONES ADICIONALES:\n"""${extra.trim()}"""\n\n`;
  p += `Texto dictado por el usuario:\n"""${texto}"""\n\nDevuelve SOLO el JSON.`;
  return p;
}

// ========================================================
// LLAMADA A GEMINI (foto o voz)
// ========================================================
async function llamarGemini(parts) {
  const apiKey = getApiKey();
  if (!apiKey) {
    apiPanel.hidden = false; inApiKey.focus();
    throw new Error('Configura primero tu API Key (botón 🔑).');
  }
  const body = {
    contents: [{ role: 'user', parts }],
    generationConfig: {
      temperature: 0,
      responseMimeType: 'application/json',
      responseSchema: RESPONSE_SCHEMA
    }
  };

  let lastError = null;
  for (let intento = 1; intento <= 3; intento++) {
    try {
      const res = await fetch(`${GEMINI_URL}?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const msg = err?.error?.message || `HTTP ${res.status}`;
        if (res.status === 400 && /API key/i.test(msg)) {
          setApiKey(''); apiPanel.hidden = false; inApiKey.focus();
          throw new Error('API Key inválida.');
        }
        if (res.status === 429 || res.status === 503) {
          lastError = new Error(msg);
          await new Promise(r => setTimeout(r, 2000 * intento));
          continue;
        }
        throw new Error(msg);
      }
      const json = await res.json();
      const txt = json?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim();
      if (!txt) throw new Error('Respuesta vacía de Gemini');
      return JSON.parse(txt);
    } catch (e) {
      lastError = e;
      const retry = /rate|overloaded|503/i.test(e.message || '');
      if (retry && intento < 3) { await new Promise(r => setTimeout(r, 2000 * intento)); continue; }
      throw e;
    }
  }
  throw lastError || new Error('Sin respuesta');
}

function aplicarResultadoIA(data) {
  ['lunes','martes','miercoles','jueves','viernes'].forEach(key => {
    if (Array.isArray(data.dias?.[key])) {
      diasData[key].items = data.dias[key]
        .filter(i => i && (i.nombre || i.precio))
        .map(i => ({
          nombre: (i.nombre || '').toString().trim(),
          precio: (i.precio || '').toString().trim(),
          activo: i.activo !== false
        }));
      renderDiaItems(key);
    }
  });
  if (data.guisados && typeof data.guisados === 'object') {
    guisadosData.forEach(g => {
      g.value = typeof data.guisados[g.key] === 'string' ? data.guisados[g.key] : '';
    });
    renderGuisados();
  }
  if (data.linea1) $('in-linea1').value = data.linea1;
  if (data.linea2) {
    const sel = $('in-linea2');
    if (Array.from(sel.options).some(o => o.value === data.linea2)) sel.value = data.linea2;
  }
  guardarEstado();
  actualizarTodo();
}

// ========================================================
// BOTÓN PROCESAR
// ========================================================
btnGenerar.addEventListener('click', async () => {
  btnGenerar.disabled = true;
  setEstadoIA(metodoActivo === 'foto' ? 'La IA está leyendo la foto...' : 'La IA está organizando lo dictado...');

  try {
    let data;
    if (metodoActivo === 'foto') {
      if (!imagenBase64) {
        setEstadoIA('Primero carga una foto del menú.', 'error');
        dropzone.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      const prompt = promptFoto(textoExtraFoto.value);
      data = await llamarGemini([
        { text: prompt },
        { inline_data: { mime_type: imagenMime, data: imagenBase64 } }
      ]);
    } else {
      const texto = textoVoz.value.trim();
      if (texto.length < 5) {
        setEstadoIA('Dicta o escribe al menos unas palabras.', 'error');
        textoVoz.focus();
        return;
      }
      const prompt = promptVoz(texto, textoExtraVoz.value);
      data = await llamarGemini([{ text: prompt }]);
    }

    aplicarResultadoIA(data);
    setEstadoIA('Días y guisados actualizados.', 'exito');
  } catch (err) {
    console.error(err);
    setEstadoIA('❌ ' + (err.message || 'Error desconocido'), 'error');
  } finally {
    btnGenerar.disabled = false;
  }
});

function setEstadoIA(msg, tipo = '') {
  estadoIA.textContent = msg;
  estadoIA.className = 'estado ' + tipo;
}

// ========================================================
// RENDER VISTA PREVIA
// ========================================================
function renderDayBlock(key) {
  const items = diasData[key].items.filter(i => i.activo && i.nombre.trim() !== '');
  return items.map(i => `<div class="menu-item"><span>${i.nombre}</span><span class="dots"></span><span>${i.precio}</span></div>`).join('');
}

function actualizarMenuSemanal() {
  $('out-linea1').innerText = $('in-linea1').value;
  $('out-linea2').innerText = $('in-linea2').value;

  const c = $('dias-render');
  c.innerHTML = '';
  let hay = false;
  ['lunes','martes','miercoles','jueves','viernes'].forEach(k => {
    const d = diasData[k];
    if (!d.items.some(i => i.activo && i.nombre.trim() !== '')) return;
    hay = true;
    const card = document.createElement('div');
    card.className = `menu-card ${d.cls}`;
    card.innerHTML = `<div class="card-title">${d.label}</div><div class="menu-list">${renderDayBlock(k)}</div>`;
    c.appendChild(card);
  });
  const left = document.querySelector('.left-column');
  if (left) left.style.display = hay ? '' : 'none';

  const diario = $('out-diariamente');
  diario.innerHTML = '';
  const actD = diariamenteItems.filter(i => i.activo && i.nombre.trim() !== '');
  $('card-diariamente').style.display = actD.length ? '' : 'none';
  actD.forEach(i => {
    diario.innerHTML += `<div class="menu-item"><span>${i.nombre}</span><span class="dots"></span><span>${i.precio}</span></div>`;
  });

  const gv = guisadosData.filter(g => g.value && g.value.trim() !== '');
  $('card-guisados').style.display = gv.length ? '' : 'none';
  $('card-guisados-wrap').style.display = gv.length ? '' : 'none';
  if (gv.length) {
    $('out-guisados').innerHTML = gv.map(g => `<div class="guisado-item"><span>${g.dia}</span><span class="dots"></span><span>${g.value}</span></div>`).join('');
  }

  $('out-footer-infantil').innerText = $('in-footer-infantil').value;
  $('out-footer-maestros').innerText = $('in-footer-maestros').value;
}

function renderMenusDia() {
  const c = $('day-menus-container');
  c.innerHTML = '';
  const inf = $('in-footer-infantil').value;
  const mae = $('in-footer-maestros').value;
  let hay = false;

  ['lunes','martes','miercoles','jueves','viernes'].forEach(k => {
    const d = diasData[k];
    const act = d.items.filter(i => i.activo && i.nombre.trim() !== '');
    if (!act.length) return;
    hay = true;
    const g = guisadosData.find(x => x.key === k);

    const grupo = document.createElement('div');
    grupo.className = 'day-menu-group';

    const cont = document.createElement('div');
    cont.className = 'day-menu-container';
    cont.id = `day-menu-${k}`;

    let html = `<div class="day-menu-title">MENÚ ${d.label}</div><ul class="day-menu-items">`;
    act.forEach(i => {
      html += `<li class="day-menu-item"><span class="item-name">${i.nombre}</span><span class="item-price">${i.precio}</span></li>`;
    });
    html += `</ul>`;
    if (g && g.value && g.value.trim() !== '') {
      html += `<div class="day-menu-guisado"><span class="label">GUISADO DEL DIA</span><span class="value">${g.value}</span></div>`;
    }
    html += `<div class="day-menu-precios"><div class="precio-line infantil">${inf}</div><div class="precio-line maestros">${mae}</div></div>`;
    cont.innerHTML = html;
    grupo.appendChild(cont);

    const btn = document.createElement('button');
    btn.className = 'btn-descarga';
    btn.textContent = `Descargar menú ${d.label.toLowerCase()}`;
    btn.onclick = () => descargarImagen(`day-menu-${k}`, `menu_${k}.png`);
    grupo.appendChild(btn);
    c.appendChild(grupo);
  });

  const div = document.querySelector('.canvas-divider');
  if (div) div.style.display = hay ? '' : 'none';
}

function renderDiarioOnly() {
  const c = $('diario-only-items');
  c.innerHTML = '';
  const act = diariamenteItems.filter(i => i.activo && i.nombre.trim() !== '');
  const wrap = $('diario-only-container');
  const div = $('divider-diario');
  if (!act.length) {
    if (wrap) wrap.style.display = 'none';
    if (div) div.style.display = 'none';
    return;
  }
  if (wrap) wrap.style.display = '';
  if (div) div.style.display = '';
  act.forEach(i => {
    const li = document.createElement('li');
    li.className = 'diario-only-item';
    li.innerHTML = `<span>${i.nombre}</span><span class="price">${i.precio}</span>`;
    c.appendChild(li);
  });
}

function actualizarTodo() {
  actualizarMenuSemanal();
  renderMenusDia();
  renderDiarioOnly();
}

['in-linea1','in-linea2','in-footer-infantil','in-footer-maestros'].forEach(id => {
  const el = $(id);
  if (el) {
    el.addEventListener('input', () => { guardarEstado(); actualizarTodo(); });
    el.addEventListener('change', () => { guardarEstado(); actualizarTodo(); });
  }
});

// ========================================================
// DESCARGA
// ========================================================
function descargarImagen(id, nombre) {
  const el = $(id);
  if (!el) return;
  html2canvas(el, { scale: 2, useCORS: true, backgroundColor: '#ffffff', logging: false })
    .then(canvas => {
      const a = document.createElement('a');
      a.download = nombre;
      a.href = canvas.toDataURL('image/png');
      a.click();
    })
    .catch(err => { console.error(err); alert('Error al generar imagen.'); });
}

// ========================================================
// BOTONES FINALES
// ========================================================
btnVerPreview.addEventListener('click', () => {
  actualizarTodo(); guardarEstado();
  pantallaResultado.scrollIntoView({ behavior: 'smooth' });
});
if (btnLimpiar) btnLimpiar.addEventListener('click', limpiarTodo);

// ========================================================
// INIT
// ========================================================
cargarEstado();
renderDias();
renderGuisados();
renderDiariamente();
actualizarTodo();
