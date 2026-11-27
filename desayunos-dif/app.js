// ========================================================
// LOGICA DE FECHAS
// ========================================================
function getNextMonday() {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const daysUntilMonday = (dayOfWeek === 0) ? 1 : 8 - dayOfWeek;
  const monday = new Date(today);
  monday.setDate(today.getDate() + daysUntilMonday);
  return monday;
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDateDisplay(date) {
  const months = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO',
                  'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];
  const day = date.getDate();
  const month = months[date.getMonth()];
  return `${day} DE ${month}`;
}

function initDates() {
  const monday = getNextMonday();
  const friday = new Date(monday);
  friday.setDate(monday.getDate() + 4);

  document.getElementById('in-fecha-inicio').value = formatDate(monday);
  document.getElementById('in-fecha-fin').value = formatDate(friday);
  actualizarFechas();
}

function actualizarFechas() {
  const inicio = document.getElementById('in-fecha-inicio').value;
  const fin = document.getElementById('in-fecha-fin').value;

  if (inicio && fin) {
    const dateInicio = new Date(inicio + 'T00:00:00');
    const dateFin = new Date(fin + 'T00:00:00');
    const fechaInicioStr = formatDateDisplay(dateInicio);
    const fechaFinStr = formatDateDisplay(dateFin);
    document.getElementById('out-semana').innerHTML = `${fechaInicioStr}<br>AL ${fechaFinStr}`;
  }
  actualizar();
}

// ========================================================
// LOGICA DE DIAS ACTIVOS
// ========================================================
const diasActivos = {
  lunes: true,
  martes: true,
  miercoles: true,
  jueves: true,
  viernes: true
};

function toggleDia(dia) {
  const checkbox = document.querySelector(`input[value="${dia}"]`);
  diasActivos[dia] = checkbox.checked;

  const label = checkbox.closest('.day-checkbox');
  if (checkbox.checked) {
    label.classList.add(`active-${dia}`);
  } else {
    label.classList.remove(`active-${dia}`);
  }

  const row = document.getElementById(`row-${dia}`);
  if (row) {
    if (checkbox.checked) {
      row.classList.remove('day-hidden');
    } else {
      row.classList.add('day-hidden');
    }
  }

  actualizar();
}

// ========================================================
// ACTUALIZAR CONTENIDO
// ========================================================
function actualizar() {
  // Días
  document.getElementById('out-lunes').innerText = document.getElementById('in-lunes').value;
  document.getElementById('out-martes').innerText = document.getElementById('in-martes').value;
  document.getElementById('out-miercoles').innerText = document.getElementById('in-miercoles').value;
  document.getElementById('out-jueves').innerText = document.getElementById('in-jueves').value;
  document.getElementById('out-viernes').innerText = document.getElementById('in-viernes').value;

  // Cuota
  const cuota = document.getElementById('in-cuota').value;
  document.getElementById('out-cuota').innerText = cuota.startsWith('$') ? cuota : '$' + cuota;
}

// ========================================================
// DESCARGA DE IMAGEN
// ========================================================
function descargarImagen() {
  const elemento = document.getElementById('menu-card');
  html2canvas(elemento, { scale: 2, backgroundColor: '#ffffff' }).then(canvas => {
    const enlace = document.createElement('a');
    enlace.download = 'desayunos_escolares.png';
    enlace.href = canvas.toDataURL('image/png');
    enlace.click();
  });
}

// ========================================================
// INICIALIZAR
// ========================================================
initDates();
actualizar();