const KEY = 'cobros_v1';
const SOON = 14; // días para considerar "pendiente" vs "futuro"

const $ = s => document.querySelector(s);
const uid = () => Math.random().toString(36).slice(2, 9);
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c); };
const money = n => Number(n || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));
const fmt = (s, o = { day: 'numeric', month: 'long' }) =>
  parse(s).toLocaleDateString('es-MX', o);

const FREQ = {
  once: 'Único',
  weekly: 'Semanal',
  biweekly: 'Quincenal',
  monthly: 'Mensual',
  bimonthly: 'Bimestral',
  yearly: 'Anual'
};

// ========================================================
// CARGA / GUARDADO (arranca vacío, sin seeds)
// ========================================================
let items = load();
let editing = null;

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(d)) return d;
  } catch (e) {}
  return [];
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch (e) {}
}

// ========================================================
// FECHAS / OCURRENCIAS
// ========================================================
function addMonths(base, n) {
  const d = new Date(base.getFullYear(), base.getMonth() + n, 1);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(base.getDate(), last));
  return d;
}

function nth(it, i) {
  const s = parse(it.start);
  switch (it.freq) {
    case 'weekly':    return new Date(s.getFullYear(), s.getMonth(), s.getDate() + 7 * i);
    case 'biweekly':  return new Date(s.getFullYear(), s.getMonth(), s.getDate() + 15 * i);
    case 'monthly':   return addMonths(s, i);
    case 'bimonthly': return addMonths(s, 2 * i);
    case 'yearly':    return addMonths(s, 12 * i);
    default:          return s;
  }
}

function occurrences(it) {
  if (it.freq === 'once') return [it.start];
  const t = new Date();
  const end = new Date(t.getFullYear(), t.getMonth() + 1, 0);
  const out = [];
  for (let i = 0; i < 1500; i++) {
    const d = nth(it, i);
    if (d > end) break;
    out.push(iso(d));
  }
  return out;
}

function pStatus(it, date, p) {
  if (it.paid[date + '|' + p.id]) return 'completado';
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  const diff = Math.round((parse(date) - t) / 864e5);
  return diff < 0 ? 'atrasado' : diff <= SOON ? 'pendiente' : 'futuro';
}

function oStatus(it, date) {
  const st = it.people.map(p => pStatus(it, date, p));
  if (!st.length) return 'futuro';
  if (st.every(s => s === 'completado')) return 'completado';
  for (const k of ['atrasado', 'pendiente', 'futuro']) if (st.includes(k)) return k;
}

// ========================================================
// RENDER
// ========================================================
function render() {
  const groups = {};
  items.forEach(it => occurrences(it).forEach(d => {
    (groups[d.slice(0, 7)] ??= []).push({ it, d });
  }));
  const keys = Object.keys(groups).sort().reverse();

  if (!keys.length) {
    $('#list').innerHTML = '<div class="empty">Sin cobros todavía. Dale a “+ Agregar”.</div>';
    return;
  }

  $('#list').innerHTML = keys.map(k => {
    const rows = groups[k].sort((a, b) => a.d.localeCompare(b.d));
    let owed = 0;

    const cards = rows.map(({ it, d }) => {
      const st = oStatus(it, d);
      it.people.forEach(p => {
        if (pStatus(it, d, p) !== 'completado' && p.name.trim().toLowerCase() !== 'yo') {
          owed += +p.amount;
        }
      });

      return `<div class="card">
        <div class="top">
          <div>
            <div class="title">${esc(it.title)}</div>
            <div class="meta">
              ${it.freq === 'once' ? 'Pago' : 'Toca'}: ${fmt(d, { weekday: 'short', day: 'numeric', month: 'long' })}
              · ${FREQ[it.freq]} · ${money(it.amount)}
              ${it.loan ? ' · Prestado: ' + fmt(it.loan) : ''}
            </div>
          </div>
          <span class="badge ${st}">${st}</span>
        </div>
        <div class="people">${it.people.map(p => {
          const s = pStatus(it, d, p);
          return `<div class="p ${s}" data-t="${it.id}" data-d="${d}" data-p="${p.id}">
            <span class="n"><i class="dot"></i>${esc(p.name)}</span>
            <span>${money(p.amount)} <small class="badge ${s}">${s}</small></span>
          </div>`;
        }).join('')}</div>
        ${it.note ? `<div class="note">${esc(it.note)}</div>` : ''}
        <div class="acts">
          <button data-e="${it.id}">Editar</button>
          <button data-x="${it.id}">Eliminar</button>
        </div>
      </div>`;
    }).join('');

    const label = parse(k + '-01').toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });
    return `<section class="month">
      <div class="mh"><h2>${label}</h2><span>Por cobrar: ${money(owed)}</span></div>
      ${cards}
    </section>`;
  }).join('');
}

$('#list').addEventListener('click', e => {
  const p = e.target.closest('.p');
  const ed = e.target.closest('[data-e]');
  const x = e.target.closest('[data-x]');

  if (p) {
    const it = items.find(i => i.id === p.dataset.t);
    const k = p.dataset.d + '|' + p.dataset.p;
    if (it.paid[k]) delete it.paid[k];
    else it.paid[k] = 1;
    save();
    render();
  } else if (ed) {
    openForm(items.find(i => i.id === ed.dataset.e));
  } else if (x && confirm('¿Eliminar este cobro y todo su historial?')) {
    items = items.filter(i => i.id !== x.dataset.x);
    save();
    render();
  }
});

// ========================================================
// FORMULARIO
// ========================================================
function pRow(p = {}) {
  const r = document.createElement('div');
  r.className = 'prow';
  r.dataset.id = p.id || uid();
  r.innerHTML = `
    <input placeholder="Nombre" value="${esc(p.name || '')}">
    <input type="number" step="0.01" min="0" placeholder="Monto" value="${p.amount ?? ''}">
    <button type="button" title="Quitar">✕</button>
  `;
  r.querySelector('button').onclick = () => { r.remove(); sum(); };
  r.oninput = sum;
  $('#people').append(r);
}

function sum() {
  const t = [...document.querySelectorAll('.prow')].reduce((a, r) => a + (+r.children[1].value || 0), 0);
  $('#sum').textContent = `Suma: ${money(t)} de ${money($('#amount').value)}`;
}

function openForm(it) {
  editing = it || null;
  $('#dt').textContent = it ? 'Editar cobro' : 'Nuevo cobro';
  $('#people').innerHTML = '';
  $('#title').value = it?.title || '';
  $('#freq').value = it?.freq || 'monthly';
  $('#start').value = it?.start || iso(new Date());
  $('#loan').value = it?.loan || '';
  $('#amount').value = it?.amount ?? '';
  $('#note').value = it?.note || '';
  (it?.people || [{}]).forEach(pRow);
  labelFix();
  sum();
  $('#dlg').showModal();
}

function labelFix() {
  $('#startL').textContent = $('#freq').value === 'once'
    ? 'Fecha de pago'
    : 'Fecha de inicio (primer cobro)';
}

$('#freq').onchange = labelFix;
$('#amount').oninput = sum;
$('#add').onclick = () => openForm();
$('#addP').onclick = () => { pRow(); sum(); };
$('#cancel').onclick = () => $('#dlg').close();

$('#split').onclick = () => {
  const rs = [...document.querySelectorAll('.prow')];
  const t = +$('#amount').value || 0;
  if (rs.length) rs.forEach(r => r.children[1].value = (t / rs.length).toFixed(2));
  sum();
};

$('#f').onsubmit = e => {
  const people = [...document.querySelectorAll('.prow')]
    .filter(r => r.children[0].value.trim())
    .map(r => ({
      id: r.dataset.id,
      name: r.children[0].value.trim(),
      amount: +r.children[1].value || 0
    }));

  const data = {
    title: $('#title').value.trim(),
    freq: $('#freq').value,
    start: $('#start').value,
    loan: $('#loan').value,
    amount: +$('#amount').value,
    note: $('#note').value.trim(),
    people
  };

  if (editing) Object.assign(editing, data);
  else items.push({ id: uid(), paid: {}, ...data });

  save();
  render();
};

// ========================================================
// REFRESCO AUTOMÁTICO
// ========================================================
render();
setInterval(render, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });