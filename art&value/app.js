/**
 * ============================================================================
 * Art&Value — Lógica Frontend en JavaScript Vanilla ES6+ (Carpeta raíz)
 * ============================================================================
 * Conecta la interfaz web con los endpoints HTTP/JSON del backend en Python
 * (compatibles tanto con Express local en server.ts como con Vercel en /api).
 * Incluye datos de ejemplo locales como respaldo si se ejecuta sin servidor.
 * ============================================================================
 */

/* --------------------------------------------------------------------------
   1. CONFIGURACIÓN DE ENDPOINTS (Editable según entorno de despliegue)
   -------------------------------------------------------------------------- */
const CONFIGURACION_API = {
  baseUrl: '/api',
  tiempoEsperaMs: 6000,
  endpoints: {
    health: '/health',
    login: '/auth/login',
    register: '/auth/register',
    usuarios: '/usuarios',
    materiales: '/materiales',
    cotizaciones: '/cotizaciones',
    operacionesCalcular: '/operaciones/calcular',
  },
};

const CLAVE_SESION = 'artvalue_sesion_artista';

/* --------------------------------------------------------------------------
   2. DATOS DE EJEMPLO (Respaldo automático sin servidor)
   -------------------------------------------------------------------------- */
const TARIFAS_NIVEL_MXN = {
  Junior: 180,
  'Semi Senior': 290,
  Senior: 450,
};

const TIPOS_CAMBIO_REFERENCIA = {
  USD: 20.15,
  EUR: 21.6,
  GBP: 25.4,
  JPY: 0.13,
  AUD: 13.1,
};

const VISTAS_WORKSPACE = ['panel', 'cotizador', 'materiales', 'operaciones', 'usuarios'];

const DATOS_EJEMPLO = {
  usuarios: [
    {
      nombre: 'Yohan',
      nivelHabitual: 'Senior',
      tarifaBaseMxn: 450,
      formatoPrincipal: 'Digital',
      fechaRegistro: '2026-02-14',
    },
    {
      nombre: 'Koko',
      nivelHabitual: 'Semi Senior',
      tarifaBaseMxn: 280,
      formatoPrincipal: 'Tradicional',
      fechaRegistro: '2026-02-14',
    },
  ],
  materiales: [
    { id: 1, nombre: 'Lapiz', precio: 10, formato: 'Tradicional' },
    { id: 2, nombre: 'Pintura', precio: 50, formato: 'Tradicional' },
    { id: 3, nombre: 'Tipos de hojas', precio: 2, formato: 'Tradicional' },
    { id: 4, nombre: 'Lienzo', precio: 150, formato: 'Tradicional' },
    { id: 5, nombre: 'Barniz', precio: 80, formato: 'Tradicional' },
    { id: 6, nombre: 'Colores', precio: 45, formato: 'Tradicional' },
    { id: 7, nombre: 'Pinceles', precio: 200, formato: 'Tradicional' },
    { id: 1, nombre: 'Plataformas', precio: 950, formato: 'Digital' },
  ],
  cotizaciones: [
    {
      id: 'COT-1042',
      tituloProyecto: 'Retrato acrílico sobre lienzo 60x80',
      artista: 'Koko',
      fechaISO: '2026-11-22',
      nivel: 'Semi Senior',
      precioHoraMxn: 280,
      horas: 14,
      metodoPago: 'Transferencia',
      divisa: 'MXN',
      tipoCambioMxn: 1,
      formato: 'Tradicional',
      materiales: [
        {
          uid: 'seed-1',
          materialId: 4,
          nombre: 'Lienzo',
          precioBase: 150,
          usoPrecioBase: false,
          precioPagado: 210,
          precioUnitarioAplicado: 180,
          cantidad: 1,
          subtotalMxn: 180,
        },
        {
          uid: 'seed-2',
          materialId: 2,
          nombre: 'Pintura',
          precioBase: 50,
          usoPrecioBase: true,
          precioPagado: null,
          precioUnitarioAplicado: 50,
          cantidad: 4,
          subtotalMxn: 200,
        },
        {
          uid: 'seed-3',
          materialId: 5,
          nombre: 'Barniz',
          precioBase: 80,
          usoPrecioBase: true,
          precioPagado: null,
          precioUnitarioAplicado: 80,
          cantidad: 1,
          subtotalMxn: 80,
        },
      ],
      costoMaterialesMxn: 460,
      manoObraMxn: 3920,
      costosExtraMxn: 150,
      totalMxn: 4530,
      precioFinalDivisa: 4530,
    },
    {
      id: 'COT-1041',
      tituloProyecto: 'Ilustración editorial y portada conceptual',
      artista: 'Yohan',
      fechaISO: '2026-11-20',
      nivel: 'Senior',
      precioHoraMxn: 450,
      horas: 18,
      metodoPago: 'Transferencia',
      divisa: 'USD',
      tipoCambioMxn: 20.15,
      formato: 'Digital',
      materiales: [
        {
          uid: 'seed-4',
          materialId: 1,
          nombre: 'Plataformas',
          precioBase: 950,
          usoPrecioBase: true,
          precioPagado: null,
          precioUnitarioAplicado: 950,
          cantidad: 1,
          subtotalMxn: 950,
        },
      ],
      costoMaterialesMxn: 950,
      manoObraMxn: 8100,
      costosExtraMxn: 220,
      totalMxn: 9270,
      precioFinalDivisa: 460.05,
    },
  ],
};

/* --------------------------------------------------------------------------
   3. ESTADO GLOBAL DE LA APLICACIÓN
   -------------------------------------------------------------------------- */
const estadoApp = {
  vistaActual: 'panel',
  modoAcceso: 'login', // 'login' | 'registro'
  modoConexion: 'verificando', // 'servidor' | 'mock' | 'verificando'
  estadoCarga: 'normal', // 'normal' | 'cargando' | 'error'
  usuarioActivo: null,
  usuarios: [],
  materiales: [],
  cotizaciones: [],
  cotizacionExpandidaId: null,
  filtroCotizacionFormato: 'Todos',
  busquedaCotizacion: '',
  filtroMaterialFormato: 'Todos',
  busquedaMaterial: '',
  materialEditandoClave: null,
  borradorCotizacion: {
    formato: 'Tradicional',
    materiales: [],
  },
  filasPonderado: [
    { concepto: 'Boceto y composición', valor: 250, peso: 4 },
    { concepto: 'Color y renderizado', valor: 380, peso: 8 },
    { concepto: 'Acabado final', valor: 320, peso: 2 },
  ],
};

/* --------------------------------------------------------------------------
   4. UTILIDADES DE SEGURIDAD, FORMATO Y NOTIFICACIONES
   -------------------------------------------------------------------------- */
function escaparHtml(texto) {
  return String(texto ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatearMoneda(monto, divisa = 'MXN') {
  const numero = Number(monto) || 0;
  const formateado = numero.toLocaleString('es-MX', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `$${formateado} ${divisa}`;
}

function mostrarNotificacion(mensaje, tipo = 'exito') {
  const contenedor = document.getElementById('contenedor-notificaciones');
  if (!contenedor) return;

  const toast = document.createElement('div');
  toast.className = `toast-estado toast-${tipo}`;
  toast.setAttribute('role', 'status');

  const span = document.createElement('span');
  span.textContent = mensaje;

  const btnCerrar = document.createElement('button');
  btnCerrar.type = 'button';
  btnCerrar.className = 'toast-cerrar';
  btnCerrar.setAttribute('aria-label', 'Cerrar notificación');
  btnCerrar.textContent = '×';
  btnCerrar.addEventListener('click', () => toast.remove());

  toast.append(span, btnCerrar);
  contenedor.appendChild(toast);

  window.setTimeout(() => {
    if (toast.isConnected) toast.remove();
  }, 4200);
}

/* --------------------------------------------------------------------------
   5. CLIENTE HTTP HACIA EL BACKEND (Con respaldo local automático)
   -------------------------------------------------------------------------- */
async function llamarBackend(endpoint, opciones = {}) {
  const controlador = new AbortController();
  const idTiempo = window.setTimeout(
    () => controlador.abort(),
    CONFIGURACION_API.tiempoEsperaMs
  );

  try {
    const respuesta = await fetch(`${CONFIGURACION_API.baseUrl}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(opciones.headers || {}),
      },
      ...opciones,
      signal: controlador.signal,
    });

    const datos = await respuesta.json().catch(() => ({
      ok: false,
      mensaje: 'Respuesta no válida del servidor.',
    }));

    if (!respuesta.ok || datos.ok === false) {
      return {
        ok: false,
        redDisponible: true,
        mensaje: datos.mensaje || `Error HTTP ${respuesta.status}`,
        ...datos,
      };
    }

    return { ...datos, ok: true, redDisponible: true };
  } catch (error) {
    return {
      ok: false,
      redDisponible: false,
      mensaje:
        error?.name === 'AbortError'
          ? 'Tiempo de espera agotado al conectar con el servidor.'
          : 'Operando con datos locales de ejemplo.',
    };
  } finally {
    window.clearTimeout(idTiempo);
  }
}

/* --------------------------------------------------------------------------
   6. GESTIÓN DE SESIÓN Y PANTALLA INICIAL (LOGIN / REGISTRO PRIMERO)
   -------------------------------------------------------------------------- */
function guardarSesionLocal(usuario) {
  if (usuario) {
    sessionStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
  } else {
    sessionStorage.removeItem(CLAVE_SESION);
  }
}

function restaurarSesionLocal() {
  try {
    const crudo = sessionStorage.getItem(CLAVE_SESION);
    if (!crudo) return null;
    const parsed = JSON.parse(crudo);
    return parsed?.nombre ? parsed : null;
  } catch {
    return null;
  }
}

function sincronizarPantallaAutenticacion() {
  const autenticado = Boolean(estadoApp.usuarioActivo);

  const vistaAcceso = document.getElementById('vista-acceso');
  const header = document.getElementById('barra-superior-app');
  const workspace = document.getElementById('workspace-principal');
  const footer = document.getElementById('pie-pagina-app');
  const menuMovil = document.getElementById('menu-movil-panel');

  vistaAcceso.hidden = autenticado;
  header.hidden = !autenticado;
  workspace.hidden = !autenticado;
  footer.hidden = !autenticado;
  if (!autenticado && menuMovil) {
    menuMovil.hidden = true;
  }

  if (autenticado) {
    const u = estadoApp.usuarioActivo;
    document.getElementById('saludo-panel-artista').textContent =
      `Hola, ${u.nombre}. Resumen de proyectos calculados, insumos promedio y conversión de divisas.`;
    document.getElementById('resumen-cuenta-activa').textContent =
      `Sesión activa como ${u.nombre} (${u.nivelHabitual}). Administra cuentas o registra nuevos artistas.`;
    document.getElementById('pie-usuario-activo').textContent =
      `Sesión activa: ${u.nombre}`;

    const inputArtista = document.getElementById('cot-artista');
    if (inputArtista && !inputArtista.value.trim()) {
      inputArtista.value = u.nombre;
    }
  }
}

function cambiarModoAcceso(modo) {
  estadoApp.modoAcceso = modo;
  const esLogin = modo === 'login';

  document.getElementById('tab-acceso-login').classList.toggle('activo', esLogin);
  document.getElementById('tab-acceso-login').setAttribute('aria-selected', String(esLogin));
  document.getElementById('tab-acceso-registro').classList.toggle('activo', !esLogin);
  document.getElementById('tab-acceso-registro').setAttribute('aria-selected', String(!esLogin));

  document.getElementById('form-acceso-login').hidden = !esLogin;
  document.getElementById('form-acceso-registro').hidden = esLogin;
  document.getElementById('acceso-login-feedback').hidden = true;
  document.getElementById('acceso-reg-feedback').hidden = true;
}

function mostrarErrorAcceso(idElemento, mensaje) {
  const el = document.getElementById(idElemento);
  if (!el) return;
  el.textContent = mensaje;
  el.hidden = false;
}

async function iniciarSesion(nombre, contrasena, idFeedback = null) {
  if (!nombre || !contrasena) {
    const msg = 'Ingresa tu usuario y contraseña.';
    if (idFeedback) mostrarErrorAcceso(idFeedback, msg);
    else mostrarNotificacion(msg, 'error');
    return false;
  }

  if (estadoApp.modoConexion === 'verificando') {
    const salud = await llamarBackend(CONFIGURACION_API.endpoints.health, { method: 'GET' });
    estadoApp.modoConexion = salud.ok ? 'servidor' : 'mock';
  }

  if (estadoApp.modoConexion === 'servidor') {
    const res = await llamarBackend(CONFIGURACION_API.endpoints.login, {
      method: 'POST',
      body: JSON.stringify({ nombre, contrasena }),
    });
    if (!res.ok) {
      const msg = res.mensaje || 'Usuario o contraseña incorrectos.';
      if (idFeedback) mostrarErrorAcceso(idFeedback, msg);
      else mostrarNotificacion(msg, 'error');
      return false;
    }
    estadoApp.usuarioActivo = res.usuario;
  } else {
    const valido =
      (nombre === 'Yohan' && contrasena === 'Akira_130728') ||
      (nombre === 'Koko' && contrasena === 'Nala2026') ||
      estadoApp.usuarios.some((u) => u.nombre === nombre && u._claveMock === contrasena);
    if (!valido) {
      const msg = 'Usuario o contraseña incorrectos.';
      if (idFeedback) mostrarErrorAcceso(idFeedback, msg);
      else mostrarNotificacion(msg, 'error');
      return false;
    }
    estadoApp.usuarioActivo =
      estadoApp.usuarios.find((u) => u.nombre === nombre) || {
        nombre,
        nivelHabitual: 'Semi Senior',
        tarifaBaseMxn: 290,
        formatoPrincipal: 'Digital',
        fechaRegistro: new Date().toISOString().slice(0, 10),
      };
  }

  guardarSesionLocal(estadoApp.usuarioActivo);
  aplicarPerfilACotizador(estadoApp.usuarioActivo);
  sincronizarPantallaAutenticacion();
  await cargarDatosWorkspace();
  cambiarVista('panel');
  mostrarNotificacion(`Bienvenido, ${estadoApp.usuarioActivo.nombre}.`, 'exito');
  return true;
}

async function registrarCuenta(nombre, contrasena, idFeedback = null, confirmar = null) {
  if (!nombre || contrasena.length < 4) {
    const msg = 'Ingresa un usuario válido y una contraseña de al menos 4 caracteres.';
    if (idFeedback) mostrarErrorAcceso(idFeedback, msg);
    else mostrarNotificacion(msg, 'error');
    return false;
  }
  if (confirmar !== null && contrasena !== confirmar) {
    const msg = 'Las contraseñas no coinciden.';
    if (idFeedback) mostrarErrorAcceso(idFeedback, msg);
    else mostrarNotificacion(msg, 'error');
    return false;
  }
  if (nombre.includes(',') || contrasena.includes(',')) {
    const msg = 'El usuario y la contraseña no pueden incluir comas.';
    if (idFeedback) mostrarErrorAcceso(idFeedback, msg);
    else mostrarNotificacion(msg, 'error');
    return false;
  }

  if (estadoApp.modoConexion === 'verificando') {
    const salud = await llamarBackend(CONFIGURACION_API.endpoints.health, { method: 'GET' });
    estadoApp.modoConexion = salud.ok ? 'servidor' : 'mock';
  }

  if (estadoApp.modoConexion === 'servidor') {
    const res = await llamarBackend(CONFIGURACION_API.endpoints.register, {
      method: 'POST',
      body: JSON.stringify({ nombre, contrasena }),
    });
    if (!res.ok) {
      const msg = res.mensaje || 'No se pudo registrar la cuenta.';
      if (idFeedback) mostrarErrorAcceso(idFeedback, msg);
      else mostrarNotificacion(msg, 'error');
      return false;
    }
    estadoApp.usuarios.push(res.usuario);
    estadoApp.usuarioActivo = res.usuario;
  } else {
    if (estadoApp.usuarios.some((u) => u.nombre === nombre)) {
      const msg = 'Ese nombre de usuario ya existe.';
      if (idFeedback) mostrarErrorAcceso(idFeedback, msg);
      else mostrarNotificacion(msg, 'error');
      return false;
    }
    const nuevo = {
      nombre,
      nivelHabitual: 'Junior',
      tarifaBaseMxn: 180,
      formatoPrincipal: 'Digital',
      fechaRegistro: new Date().toISOString().slice(0, 10),
      _claveMock: contrasena,
    };
    estadoApp.usuarios.push(nuevo);
    estadoApp.usuarioActivo = nuevo;
  }

  guardarSesionLocal(estadoApp.usuarioActivo);
  aplicarPerfilACotizador(estadoApp.usuarioActivo);
  sincronizarPantallaAutenticacion();
  await cargarDatosWorkspace();
  cambiarVista('panel');
  mostrarNotificacion(`¡Cuenta creada para ${estadoApp.usuarioActivo.nombre}!`, 'exito');
  return true;
}

function cerrarSesion() {
  estadoApp.usuarioActivo = null;
  guardarSesionLocal(null);
  document.getElementById('acceso-login-pass').value = '';
  document.getElementById('acceso-reg-pass').value = '';
  document.getElementById('acceso-reg-pass2').value = '';
  cambiarModoAcceso('login');
  sincronizarPantallaAutenticacion();
  mostrarNotificacion('Sesión cerrada.', 'info');
}

function aplicarPerfilACotizador(perfil) {
  if (!perfil) return;
  document.getElementById('cot-artista').value = perfil.nombre;
  document.getElementById('cot-nivel').value = perfil.nivelHabitual || 'Semi Senior';
  document.getElementById('cot-precio-hora').value = String(
    perfil.tarifaBaseMxn || TARIFAS_NIVEL_MXN['Semi Senior']
  );
  recalcularResumenCotizacion();
}

/* --------------------------------------------------------------------------
   7. CARGA DE DATOS DEL ESPACIO DE TRABAJO
   -------------------------------------------------------------------------- */
async function cargarDatosWorkspace() {
  estadoApp.estadoCarga = 'cargando';
  renderizarPanel();
  renderizarMateriales();
  renderizarUsuarios();

  const [resSalud, resMat, resCot, resUsr] = await Promise.all([
    llamarBackend(CONFIGURACION_API.endpoints.health, { method: 'GET' }),
    llamarBackend(CONFIGURACION_API.endpoints.materiales, { method: 'GET' }),
    llamarBackend(CONFIGURACION_API.endpoints.cotizaciones, { method: 'GET' }),
    llamarBackend(CONFIGURACION_API.endpoints.usuarios, { method: 'GET' }),
  ]);

  if (resSalud.ok && resMat.ok && resCot.ok && resUsr.ok) {
    estadoApp.modoConexion = 'servidor';
    estadoApp.materiales = resMat.materiales || [];
    estadoApp.cotizaciones = resCot.cotizaciones || [];
    estadoApp.usuarios = resUsr.usuarios || [];
  } else {
    estadoApp.modoConexion = 'mock';
    if (estadoApp.materiales.length === 0) {
      estadoApp.materiales = structuredClone(DATOS_EJEMPLO.materiales);
    }
    if (estadoApp.cotizaciones.length === 0) {
      estadoApp.cotizaciones = structuredClone(DATOS_EJEMPLO.cotizaciones);
    }
    if (estadoApp.usuarios.length === 0) {
      estadoApp.usuarios = structuredClone(DATOS_EJEMPLO.usuarios);
    }
  }

  estadoApp.estadoCarga = 'normal';
  actualizarKPIs();
  actualizarSelectorMaterialesCotizador();
  renderizarPanel();
  renderizarMateriales();
  renderizarUsuarios();
  recalcularResumenCotizacion();
}

function actualizarKPIs() {
  const totalCot = estadoApp.cotizaciones.length;
  const sumaMxn = estadoApp.cotizaciones.reduce((acc, c) => acc + (Number(c.totalMxn) || 0), 0);
  const promedio = totalCot > 0 ? sumaMxn / totalCot : 0;

  document.getElementById('kpi-total-cotizaciones').textContent = String(totalCot);
  document.getElementById('kpi-promedio-mxn').textContent = formatearMoneda(promedio, 'MXN');
  document.getElementById('kpi-total-materiales').textContent = String(estadoApp.materiales.length);
  document.getElementById('kpi-total-usuarios').textContent = String(estadoApp.usuarios.length);
}

/* --------------------------------------------------------------------------
   8. NAVEGACIÓN ENTRE VISTAS
   -------------------------------------------------------------------------- */
function cambiarVista(nombreVista) {
  if (!VISTAS_WORKSPACE.includes(nombreVista)) return;
  estadoApp.vistaActual = nombreVista;

  document.querySelectorAll('.vista-seccion').forEach((sec) => {
    sec.hidden = sec.id !== `vista-${nombreVista}`;
  });

  document.querySelectorAll('[data-vista]').forEach((btn) => {
    btn.classList.toggle('activo', btn.dataset.vista === nombreVista);
  });

  const menuMovil = document.getElementById('menu-movil-panel');
  const btnMenuMovil = document.getElementById('btn-menu-movil');
  if (menuMovil && btnMenuMovil) {
    menuMovil.hidden = true;
    btnMenuMovil.setAttribute('aria-expanded', 'false');
  }
}

/* --------------------------------------------------------------------------
   9. ESTADOS COMPARTIDOS (Cargando / Error / Vacío)
   -------------------------------------------------------------------------- */
function htmlEstadoCargando(filas = 4) {
  const bloques = Array.from({ length: filas }, () => '<div class="esqueleto-fila"></div>').join('');
  return `<div class="estado-cargando" aria-busy="true" aria-label="Cargando registros">${bloques}</div>`;
}

function htmlEstadoError(titulo, descripcion, idBotonReintentar) {
  return `
    <div class="estado-error" role="alert">
      <h3 class="estado-titulo">${escaparHtml(titulo)}</h3>
      <p class="estado-descripcion">${escaparHtml(descripcion)}</p>
      <button type="button" class="btn-secundario" id="${idBotonReintentar}">
        Reintentar sincronización
      </button>
    </div>
  `;
}

function htmlEstadoVacio(titulo, descripcion, textoBoton, idBotonAccion) {
  return `
    <div class="estado-vacio">
      <h3 class="estado-titulo">${escaparHtml(titulo)}</h3>
      <p class="estado-descripcion">${escaparHtml(descripcion)}</p>
      <button type="button" class="btn-neon" id="${idBotonAccion}">
        ${escaparHtml(textoBoton)}
      </button>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   10. VISTA 1: PANEL PRINCIPAL E HISTORIAL
   -------------------------------------------------------------------------- */
function renderizarPanel() {
  const contenedor = document.getElementById('panel-contenedor-cotizaciones');
  if (!contenedor) return;

  if (estadoApp.estadoCarga === 'cargando') {
    contenedor.innerHTML = htmlEstadoCargando(4);
    return;
  }

  if (estadoApp.estadoCarga === 'error') {
    contenedor.innerHTML = htmlEstadoError(
      'No se pudo cargar el historial de cotizaciones',
      'Ocurrió un problema al consultar el servicio. Intenta sincronizar nuevamente.',
      'btn-reintentar-panel'
    );
    document.getElementById('btn-reintentar-panel')?.addEventListener('click', cargarDatosWorkspace);
    return;
  }

  const texto = estadoApp.busquedaCotizacion.trim().toLowerCase();
  const formato = estadoApp.filtroCotizacionFormato;
  const lista = estadoApp.cotizaciones.filter((c) => {
    const pasaFormato = formato === 'Todos' || c.formato === formato;
    const pasaTexto =
      !texto ||
      c.tituloProyecto.toLowerCase().includes(texto) ||
      c.artista.toLowerCase().includes(texto) ||
      c.id.toLowerCase().includes(texto);
    return pasaFormato && pasaTexto;
  });

  if (lista.length === 0) {
    contenedor.innerHTML = htmlEstadoVacio(
      'Sin cotizaciones para mostrar',
      'Crea una nueva cotización en el cotizador o ajusta los filtros de búsqueda.',
      'Ir al cotizador',
      'btn-vacio-ir-cotizador'
    );
    document.getElementById('btn-vacio-ir-cotizador')?.addEventListener('click', () => {
      cambiarVista('cotizador');
    });
    return;
  }

  const filasHtml = lista
    .map((cot) => {
      const expandida = estadoApp.cotizacionExpandidaId === cot.id;
      const detalleMateriales = (cot.materiales || [])
        .map(
          (m) => `
          <li>
            <span>
              ${escaparHtml(m.nombre)} (${m.cantidad} u · ${
                m.usoPrecioBase
                  ? 'precio base'
                  : `promedio (${formatearMoneda(m.precioPagado, 'MXN')} + ${formatearMoneda(m.precioBase, 'MXN')}) / 2`
              })
            </span>
            <strong class="cifrado">${formatearMoneda(m.subtotalMxn, 'MXN')}</strong>
          </li>`
        )
        .join('');

      return `
        <tr>
          <td>
            <div class="celda-titulo-principal">${escaparHtml(cot.tituloProyecto)}</div>
            <div class="metadata-linea">
              <span class="cifrado">${escaparHtml(cot.id)}</span>
              <span aria-hidden="true">·</span>
              <span>${escaparHtml(cot.artista)}</span>
              <span aria-hidden="true">·</span>
              <span>${escaparHtml(cot.nivel)}</span>
              <span aria-hidden="true">·</span>
              <span>${escaparHtml(cot.fechaISO)}</span>
            </div>
          </td>
          <td>${escaparHtml(cot.formato)}</td>
          <td class="col-derecha cifrado">${cot.horas} h</td>
          <td class="col-derecha cifrado">${formatearMoneda(cot.totalMxn, 'MXN')}</td>
          <td class="col-derecha cifrado texto-neon">${formatearMoneda(cot.precioFinalDivisa, cot.divisa)}</td>
          <td class="col-derecha">
            <div class="acciones-fila">
              <button
                type="button"
                class="btn-secundario btn-compacto"
                data-expandir-cot="${escaparHtml(cot.id)}"
              >
                ${expandida ? 'Ocultar' : 'Detalle'}
              </button>
              <button
                type="button"
                class="btn-peligro-sutil"
                data-eliminar-cot="${escaparHtml(cot.id)}"
              >
                Eliminar
              </button>
            </div>
          </td>
        </tr>
        ${
          expandida
            ? `
          <tr class="fila-detalle-expandida">
            <td colspan="6">
              <div class="desglose-detalle-grid">
                <div>
                  <strong>Desglose de materiales (${escaparHtml(cot.formato)})</strong>
                  <ul class="lista-materiales-detalle">
                    ${detalleMateriales || '<li><span>Sin materiales registrados</span><strong class="cifrado">$0.00 MXN</strong></li>'}
                  </ul>
                </div>
                <div>
                  <strong>Resumen de cálculo</strong>
                  <ul class="lista-materiales-detalle">
                    <li><span>Método de pago</span><strong>${escaparHtml(cot.metodoPago)}</strong></li>
                    <li><span>Materiales MXN</span><strong class="cifrado">${formatearMoneda(cot.costoMaterialesMxn, 'MXN')}</strong></li>
                    <li><span>Mano de obra</span><strong class="cifrado">${formatearMoneda(cot.manoObraMxn, 'MXN')}</strong></li>
                    <li><span>Costos extra</span><strong class="cifrado">${formatearMoneda(cot.costosExtraMxn, 'MXN')}</strong></li>
                  </ul>
                </div>
              </div>
            </td>
          </tr>`
            : ''
        }
      `;
    })
    .join('');

  contenedor.innerHTML = `
    <div class="tabla-envoltorio">
      <table class="tabla-datos">
        <thead>
          <tr>
            <th>Proyecto y artista</th>
            <th>Formato</th>
            <th class="col-derecha">Horas</th>
            <th class="col-derecha">Total MXN</th>
            <th class="col-derecha">Sugerido final</th>
            <th class="col-derecha">Acciones</th>
          </tr>
        </thead>
        <tbody>${filasHtml}</tbody>
      </table>
    </div>
  `;

  contenedor.querySelectorAll('[data-expandir-cot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.expandirCot;
      estadoApp.cotizacionExpandidaId = estadoApp.cotizacionExpandidaId === id ? null : id;
      renderizarPanel();
    });
  });

  contenedor.querySelectorAll('[data-eliminar-cot]').forEach((btn) => {
    btn.addEventListener('click', () => eliminarCotizacion(btn.dataset.eliminarCot));
  });
}

async function eliminarCotizacion(id) {
  if (estadoApp.modoConexion === 'servidor') {
    const res = await llamarBackend(`${CONFIGURACION_API.endpoints.cotizaciones}/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      mostrarNotificacion(res.mensaje || 'No se pudo eliminar la cotización.', 'error');
      return;
    }
  }
  estadoApp.cotizaciones = estadoApp.cotizaciones.filter((c) => c.id !== id);
  if (estadoApp.cotizacionExpandidaId === id) {
    estadoApp.cotizacionExpandidaId = null;
  }
  actualizarKPIs();
  renderizarPanel();
  mostrarNotificacion(`Cotización ${id} eliminada.`, 'exito');
}

/* --------------------------------------------------------------------------
   11. VISTA 2: COTIZADOR DEL ARTISTA
   -------------------------------------------------------------------------- */
function actualizarSelectorMaterialesCotizador() {
  const select = document.getElementById('sel-material-catalogo');
  if (!select) return;

  const formato = estadoApp.borradorCotizacion.formato;
  const filtrados = estadoApp.materiales.filter((m) => m.formato === formato);

  if (filtrados.length === 0) {
    select.innerHTML = '<option value="">Sin materiales en este formato</option>';
    document.getElementById('mat-precio-base-ref').textContent = 'Base: $0.00 MXN';
    return;
  }

  select.innerHTML = filtrados
    .map(
      (m) =>
        `<option value="${m.id}">${escaparHtml(m.nombre)} — ${formatearMoneda(m.precio, 'MXN')}</option>`
    )
    .join('');

  actualizarReferenciaPrecioBase();
}

function actualizarReferenciaPrecioBase() {
  const select = document.getElementById('sel-material-catalogo');
  const ref = document.getElementById('mat-precio-base-ref');
  const matId = Number(select?.value);
  const encontrado = estadoApp.materiales.find(
    (m) => m.formato === estadoApp.borradorCotizacion.formato && m.id === matId
  );
  ref.textContent = encontrado
    ? `Base: ${formatearMoneda(encontrado.precio, 'MXN')}`
    : 'Base: $0.00 MXN';
}

function renderizarListaMaterialesBorrador() {
  const contenedor = document.getElementById('cot-lista-materiales');
  if (!contenedor) return;

  const lista = estadoApp.borradorCotizacion.materiales;
  if (lista.length === 0) {
    contenedor.innerHTML = `
      <p class="ayuda-campo" style="margin: 0;">
        Aún no agregas materiales a esta cotización. Selecciona uno arriba o registra un material personalizado.
      </p>
    `;
    recalcularResumenCotizacion();
    return;
  }

  contenedor.innerHTML = lista
    .map(
      (item) => `
      <div class="item-material-cot">
        <div>
          <div class="celda-titulo-principal">${escaparHtml(item.nombre)}</div>
          <div class="metadata-linea">
            <span class="cifrado">Cantidad: ${item.cantidad}</span>
            <span aria-hidden="true">·</span>
            <span class="cifrado">Unitario aplicado: ${formatearMoneda(item.precioUnitarioAplicado, 'MXN')}</span>
            <span aria-hidden="true">·</span>
            <span>${
              item.esPersonalizado
                ? 'Material personalizado'
                : item.usoPrecioBase
                  ? 'Precio base del catálogo'
                  : `Promedio (${formatearMoneda(item.precioPagado, 'MXN')} + ${formatearMoneda(item.precioBase, 'MXN')}) / 2`
            }</span>
          </div>
        </div>
        <div class="acciones-fila">
          <strong class="cifrado">${formatearMoneda(item.subtotalMxn, 'MXN')}</strong>
          <button type="button" class="btn-peligro-sutil" data-quitar-mat-cot="${escaparHtml(item.uid)}">
            Quitar
          </button>
        </div>
      </div>
    `
    )
    .join('');

  contenedor.querySelectorAll('[data-quitar-mat-cot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const uid = btn.dataset.quitarMatCot;
      estadoApp.borradorCotizacion.materiales = estadoApp.borradorCotizacion.materiales.filter(
        (m) => m.uid !== uid
      );
      renderizarListaMaterialesBorrador();
    });
  });

  recalcularResumenCotizacion();
}

function agregarMaterialCatalogoABorrador() {
  const select = document.getElementById('sel-material-catalogo');
  const matId = Number(select.value);
  const formato = estadoApp.borradorCotizacion.formato;
  const material = estadoApp.materiales.find((m) => m.formato === formato && m.id === matId);

  if (!material) {
    mostrarNotificacion('Selecciona un material válido del catálogo.', 'error');
    return;
  }

  const cantidad = Number(document.getElementById('mat-cantidad').value);
  if (!Number.isFinite(cantidad) || cantidad <= 0) {
    mostrarNotificacion('La cantidad utilizada debe ser mayor a cero.', 'error');
    return;
  }

  const usoBase = document.getElementById('mat-uso-base').checked;
  let precioPagado = null;
  let precioUnitario = Number(material.precio);

  if (!usoBase) {
    precioPagado = Number(document.getElementById('mat-precio-pagado').value);
    if (!Number.isFinite(precioPagado) || precioPagado < 0) {
      mostrarNotificacion('Ingresa un precio pagado válido.', 'error');
      return;
    }
    precioUnitario = (precioPagado + Number(material.precio)) / 2;
  }

  const subtotalMxn = precioUnitario * cantidad;
  estadoApp.borradorCotizacion.materiales.push({
    uid: `mat-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    materialId: material.id,
    nombre: material.nombre,
    precioBase: Number(material.precio),
    usoPrecioBase: usoBase,
    precioPagado,
    precioUnitarioAplicado: Number(precioUnitario.toFixed(2)),
    cantidad,
    subtotalMxn: Number(subtotalMxn.toFixed(2)),
    esPersonalizado: false,
  });

  renderizarListaMaterialesBorrador();
  mostrarNotificacion(`${material.nombre} agregado a la cotización.`, 'exito');
}

function agregarMaterialPersonalizadoABorrador() {
  const personalizados = estadoApp.borradorCotizacion.materiales.filter((m) => m.esPersonalizado);
  if (personalizados.length >= 20) {
    mostrarNotificacion('Alcanzaste el máximo de 20 materiales personalizados.', 'error');
    return;
  }

  const nombre = document.getElementById('custom-mat-nombre').value.trim();
  const precio = Number(document.getElementById('custom-mat-precio').value);
  const cantidad = Number(document.getElementById('custom-mat-cantidad').value);

  if (!nombre || !Number.isFinite(precio) || precio < 0 || !Number.isFinite(cantidad) || cantidad <= 0) {
    mostrarNotificacion('Completa nombre, precio y cantidad válida para el material personalizado.', 'error');
    return;
  }

  const subtotalMxn = precio * cantidad;
  estadoApp.borradorCotizacion.materiales.push({
    uid: `custom-${Date.now()}`,
    materialId: estadoApp.borradorCotizacion.materiales.length + 100,
    nombre,
    precioBase: precio,
    usoPrecioBase: true,
    precioPagado: null,
    precioUnitarioAplicado: precio,
    cantidad,
    subtotalMxn: Number(subtotalMxn.toFixed(2)),
    esPersonalizado: true,
  });

  document.getElementById('custom-mat-nombre').value = '';
  document.getElementById('custom-mat-precio').value = '';
  document.getElementById('custom-mat-cantidad').value = '1';

  renderizarListaMaterialesBorrador();
  mostrarNotificacion(`Material "${nombre}" añadido.`, 'exito');
}

function recalcularResumenCotizacion() {
  const horas = Math.max(0, Number(document.getElementById('cot-horas').value) || 0);
  const tarifa = Math.max(0, Number(document.getElementById('cot-precio-hora').value) || 0);
  const extras = Math.max(0, Number(document.getElementById('cot-extras').value) || 0);
  const divisa = document.getElementById('cot-divisa').value;
  const cambio = Math.max(0.01, Number(document.getElementById('cot-tipo-cambio').value) || 1);

  const costoMateriales = estadoApp.borradorCotizacion.materiales.reduce(
    (acc, m) => acc + (Number(m.subtotalMxn) || 0),
    0
  );
  const manoObra = horas * tarifa;
  const totalMxn = costoMateriales + manoObra + extras;
  const precioFinal = divisa === 'MXN' ? totalMxn : totalMxn / cambio;

  document.getElementById('res-formato').textContent = estadoApp.borradorCotizacion.formato;
  document.getElementById('res-horas-texto').textContent = String(horas);
  document.getElementById('res-materiales').textContent = formatearMoneda(costoMateriales, 'MXN');
  document.getElementById('res-mano-obra').textContent = formatearMoneda(manoObra, 'MXN');
  document.getElementById('res-extras').textContent = formatearMoneda(extras, 'MXN');
  document.getElementById('res-total-mxn').textContent = formatearMoneda(totalMxn, 'MXN');
  document.getElementById('res-divisa-nombre').textContent = divisa;
  document.getElementById('res-precio-final').textContent = formatearMoneda(precioFinal, divisa);
}

async function guardarCotizacion(evento) {
  evento.preventDefault();

  const tituloProyecto = document.getElementById('cot-titulo').value.trim();
  const artista =
    document.getElementById('cot-artista').value.trim() ||
    estadoApp.usuarioActivo?.nombre ||
    'Artista';
  const nivel = document.getElementById('cot-nivel').value;
  const precioHoraMxn = Number(document.getElementById('cot-precio-hora').value);
  const horas = Number(document.getElementById('cot-horas').value);
  const metodoPago = document.getElementById('cot-metodo-pago').value;
  const divisa = document.getElementById('cot-divisa').value;
  const tipoCambioMxn = divisa === 'MXN' ? 1 : Number(document.getElementById('cot-tipo-cambio').value);
  const costosExtraMxn = Math.max(0, Number(document.getElementById('cot-extras').value) || 0);

  if (!tituloProyecto || !Number.isFinite(horas) || horas <= 0 || !Number.isFinite(precioHoraMxn) || precioHoraMxn <= 0) {
    mostrarNotificacion('Completa el título del proyecto, horas dedicadas y precio por hora.', 'error');
    return;
  }
  if (divisa !== 'MXN' && (!Number.isFinite(tipoCambioMxn) || tipoCambioMxn <= 0)) {
    mostrarNotificacion('El tipo de cambio debe ser mayor a cero.', 'error');
    return;
  }

  const payload = {
    tituloProyecto,
    artista,
    nivel,
    precioHoraMxn,
    horas,
    metodoPago,
    divisa,
    tipoCambioMxn,
    costosExtraMxn,
    formato: estadoApp.borradorCotizacion.formato,
    materiales: estadoApp.borradorCotizacion.materiales,
  };

  const btnGuardar = document.getElementById('btn-guardar-cotizacion');
  btnGuardar.disabled = true;
  btnGuardar.textContent = 'Calculando y guardando...';

  try {
    if (estadoApp.modoConexion === 'servidor') {
      const res = await llamarBackend(CONFIGURACION_API.endpoints.cotizaciones, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        mostrarNotificacion(res.mensaje || 'Error al guardar la cotización.', 'error');
        return;
      }
      estadoApp.cotizaciones.unshift(res.cotizacion);
      mostrarNotificacion(`Cotización ${res.cotizacion.id} guardada correctamente.`, 'exito');
    } else {
      const costoMaterialesMxn = payload.materiales.reduce((a, m) => a + m.subtotalMxn, 0);
      const manoObraMxn = horas * precioHoraMxn;
      const totalMxn = costoMaterialesMxn + manoObraMxn + costosExtraMxn;
      const precioFinalDivisa = divisa === 'MXN' ? totalMxn : totalMxn / tipoCambioMxn;
      const nueva = {
        id: `COT-${1043 + estadoApp.cotizaciones.length}`,
        ...payload,
        fechaISO: new Date().toISOString().slice(0, 10),
        costoMaterialesMxn: Number(costoMaterialesMxn.toFixed(2)),
        manoObraMxn: Number(manoObraMxn.toFixed(2)),
        totalMxn: Number(totalMxn.toFixed(2)),
        precioFinalDivisa: Number(precioFinalDivisa.toFixed(2)),
      };
      estadoApp.cotizaciones.unshift(nueva);
      mostrarNotificacion(`Cotización ${nueva.id} guardada correctamente.`, 'exito');
    }

    actualizarKPIs();
    renderizarPanel();
    reiniciarFormularioCotizador(false);
    cambiarVista('panel');
  } finally {
    btnGuardar.disabled = false;
    btnGuardar.textContent = 'Calcular y guardar cotización';
  }
}

function reiniciarFormularioCotizador(notificar = true) {
  document.getElementById('cot-titulo').value = '';
  document.getElementById('cot-artista').value = estadoApp.usuarioActivo?.nombre || '';
  document.getElementById('cot-nivel').value = estadoApp.usuarioActivo?.nivelHabitual || 'Semi Senior';
  document.getElementById('cot-precio-hora').value = String(
    estadoApp.usuarioActivo?.tarifaBaseMxn || TARIFAS_NIVEL_MXN['Semi Senior']
  );
  document.getElementById('cot-horas').value = '12';
  document.getElementById('cot-extras').value = '0';
  document.getElementById('cot-divisa').value = 'MXN';
  document.getElementById('grupo-tipo-cambio').hidden = true;
  estadoApp.borradorCotizacion.materiales = [];
  renderizarListaMaterialesBorrador();
  if (notificar) {
    mostrarNotificacion('Formulario de cotización reiniciado.', 'info');
  }
}

/* --------------------------------------------------------------------------
   12. VISTA 3: CATÁLOGO DE MATERIALES
   -------------------------------------------------------------------------- */
function renderizarMateriales() {
  const contenedor = document.getElementById('contenedor-tabla-materiales');
  if (!contenedor) return;

  if (estadoApp.estadoCarga === 'cargando') {
    contenedor.innerHTML = htmlEstadoCargando(5);
    return;
  }

  if (estadoApp.estadoCarga === 'error') {
    contenedor.innerHTML = htmlEstadoError(
      'No se pudo cargar el catálogo de materiales',
      'Ocurrió un problema al consultar el catálogo. Intenta nuevamente.',
      'btn-reintentar-materiales'
    );
    document.getElementById('btn-reintentar-materiales')?.addEventListener('click', cargarDatosWorkspace);
    return;
  }

  const texto = estadoApp.busquedaMaterial.trim().toLowerCase();
  const formato = estadoApp.filtroMaterialFormato;
  const lista = estadoApp.materiales.filter((m) => {
    const pasaFormato = formato === 'Todos' || m.formato === formato;
    const pasaTexto =
      !texto ||
      m.nombre.toLowerCase().includes(texto) ||
      m.formato.toLowerCase().includes(texto);
    return pasaFormato && pasaTexto;
  });

  if (lista.length === 0) {
    contenedor.innerHTML = htmlEstadoVacio(
      'Catálogo sin resultados',
      'Registra un nuevo material físico o digital en el formulario izquierdo o limpia la búsqueda.',
      'Limpiar filtros',
      'btn-vacio-materiales'
    );
    document.getElementById('btn-vacio-materiales')?.addEventListener('click', () => {
      estadoApp.busquedaMaterial = '';
      estadoApp.filtroMaterialFormato = 'Todos';
      document.getElementById('buscar-material').value = '';
      document.querySelectorAll('[data-filtro-material]').forEach((b) => {
        b.classList.toggle('activo', b.dataset.filtroMaterial === 'Todos');
      });
      renderizarMateriales();
    });
    return;
  }

  const filasHtml = lista
    .map((mat) => {
      const clave = `${mat.formato}-${mat.id}`;
      const editando = estadoApp.materialEditandoClave === clave;

      return `
        <tr>
          <td class="cifrado">#${mat.id}</td>
          <td>
            <div class="celda-titulo-principal">${escaparHtml(mat.nombre)}</div>
            <div class="metadata-linea">
              <span>${escaparHtml(mat.formato === 'Tradicional' ? 'Físico / Tradicional' : 'Digital')}</span>
            </div>
          </td>
          <td class="col-derecha">
            ${
              editando
                ? `<input type="number" class="input-precio-inline" id="input-edit-${escaparHtml(clave)}" value="${mat.precio}" min="0" step="0.5" aria-label="Nuevo precio para ${escaparHtml(mat.nombre)}" />`
                : `<strong class="cifrado">${formatearMoneda(mat.precio, 'MXN')}</strong>`
            }
          </td>
          <td class="col-derecha">
            <div class="acciones-fila">
              ${
                editando
                  ? `
                    <button type="button" class="btn-neon btn-compacto" data-guardar-mat="${escaparHtml(clave)}" data-id="${mat.id}" data-formato="${escaparHtml(mat.formato)}">Guardar</button>
                    <button type="button" class="btn-secundario btn-compacto" data-cancelar-edit-mat="1">Cancelar</button>
                  `
                  : `
                    <button type="button" class="btn-secundario btn-compacto" data-editar-mat="${escaparHtml(clave)}">Editar precio</button>
                    <button type="button" class="btn-peligro-sutil" data-eliminar-mat-id="${mat.id}" data-formato="${escaparHtml(mat.formato)}">Eliminar</button>
                  `
              }
            </div>
          </td>
        </tr>
      `;
    })
    .join('');

  contenedor.innerHTML = `
    <div class="tabla-envoltorio">
      <table class="tabla-datos">
        <thead>
          <tr>
            <th>ID</th>
            <th>Material y categoría</th>
            <th class="col-derecha">Precio base</th>
            <th class="col-derecha">Acciones</th>
          </tr>
        </thead>
        <tbody>${filasHtml}</tbody>
      </table>
    </div>
  `;

  contenedor.querySelectorAll('[data-editar-mat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      estadoApp.materialEditandoClave = btn.dataset.editarMat;
      renderizarMateriales();
    });
  });

  contenedor.querySelectorAll('[data-cancelar-edit-mat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      estadoApp.materialEditandoClave = null;
      renderizarMateriales();
    });
  });

  contenedor.querySelectorAll('[data-guardar-mat]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const clave = btn.dataset.guardarMat;
      const input = document.getElementById(`input-edit-${clave}`);
      const nuevoPrecio = Number(input?.value);
      if (!Number.isFinite(nuevoPrecio) || nuevoPrecio < 0) {
        mostrarNotificacion('Ingresa un precio válido mayor o igual a cero.', 'error');
        return;
      }
      await actualizarPrecioMaterial(Number(btn.dataset.id), btn.dataset.formato, nuevoPrecio);
    });
  });

  contenedor.querySelectorAll('[data-eliminar-mat-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      eliminarMaterialCatalogo(Number(btn.dataset.eliminarMatId), btn.dataset.formato);
    });
  });
}

async function crearNuevoMaterial(evento) {
  evento.preventDefault();
  const nombre = document.getElementById('nuevo-mat-nombre').value.trim();
  const formato = document.getElementById('nuevo-mat-formato').value;
  const precio = Number(document.getElementById('nuevo-mat-precio').value);

  if (!nombre || !Number.isFinite(precio) || precio < 0) {
    mostrarNotificacion('Ingresa un nombre válido y un precio mayor o igual a cero.', 'error');
    return;
  }

  if (estadoApp.modoConexion === 'servidor') {
    const res = await llamarBackend(CONFIGURACION_API.endpoints.materiales, {
      method: 'POST',
      body: JSON.stringify({ nombre, formato, precio }),
    });
    if (!res.ok) {
      mostrarNotificacion(res.mensaje || 'Error al agregar material.', 'error');
      return;
    }
    estadoApp.materiales.push(res.material);
    mostrarNotificacion(res.mensaje || 'Material guardado en catálogo.', 'exito');
  } else {
    const delMismoFormato = estadoApp.materiales.filter((m) => m.formato === formato);
    const nuevoId = delMismoFormato.reduce((max, m) => Math.max(max, m.id), 0) + 1;
    estadoApp.materiales.push({ id: nuevoId, nombre, precio, formato });
    mostrarNotificacion(`Material "${nombre}" registrado con ID ${nuevoId}.`, 'exito');
  }

  document.getElementById('nuevo-mat-nombre').value = '';
  document.getElementById('nuevo-mat-precio').value = '';
  actualizarKPIs();
  actualizarSelectorMaterialesCotizador();
  renderizarMateriales();
}

async function actualizarPrecioMaterial(id, formato, precio) {
  if (estadoApp.modoConexion === 'servidor') {
    const res = await llamarBackend(`${CONFIGURACION_API.endpoints.materiales}/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ formato, precio }),
    });
    if (!res.ok) {
      mostrarNotificacion(res.mensaje || 'No se pudo actualizar el precio.', 'error');
      return;
    }
    estadoApp.materiales = res.materiales || estadoApp.materiales;
  } else {
    const item = estadoApp.materiales.find((m) => m.id === id && m.formato === formato);
    if (item) item.precio = precio;
  }

  estadoApp.materialEditandoClave = null;
  actualizarSelectorMaterialesCotizador();
  renderizarMateriales();
  mostrarNotificacion('Precio del material actualizado.', 'exito');
}

async function eliminarMaterialCatalogo(id, formato) {
  if (estadoApp.modoConexion === 'servidor') {
    const res = await llamarBackend(
      `${CONFIGURACION_API.endpoints.materiales}/${id}?formato=${encodeURIComponent(formato)}`,
      { method: 'DELETE' }
    );
    if (!res.ok) {
      mostrarNotificacion(res.mensaje || 'No se pudo eliminar el material.', 'error');
      return;
    }
    estadoApp.materiales = res.materiales || estadoApp.materiales;
  } else {
    estadoApp.materiales = estadoApp.materiales.filter(
      (m) => !(m.id === id && m.formato === formato)
    );
  }

  actualizarKPIs();
  actualizarSelectorMaterialesCotizador();
  renderizarMateriales();
  mostrarNotificacion('Material eliminado del catálogo.', 'exito');
}

function actualizarSimuladorPromedioMaterial() {
  const base = Number(document.getElementById('sim-precio-base').value) || 0;
  const pagado = Number(document.getElementById('sim-precio-pagado').value) || 0;
  const promedio = (base + pagado) / 2;
  document.getElementById('sim-resultado-promedio').textContent = formatearMoneda(promedio, 'MXN');
}

/* --------------------------------------------------------------------------
   13. VISTA 4: OPERACIONES MATEMÁTICAS
   -------------------------------------------------------------------------- */
function renderizarFilasPonderado() {
  const contenedor = document.getElementById('lista-filas-ponderado');
  if (!contenedor) return;

  contenedor.innerHTML = estadoApp.filasPonderado
    .map(
      (fila, idx) => `
      <div class="fila-ponderado">
        <div class="campo-grupo">
          <label for="pond-concepto-${idx}" class="etiqueta-campo">Concepto</label>
          <input type="text" id="pond-concepto-${idx}" class="campo-entrada" data-pond-idx="${idx}" data-pond-campo="concepto" value="${escaparHtml(fila.concepto)}" />
        </div>
        <div class="campo-grupo">
          <label for="pond-valor-${idx}" class="etiqueta-campo">Valor (MXN)</label>
          <input type="number" id="pond-valor-${idx}" class="campo-entrada cifrado" data-pond-idx="${idx}" data-pond-campo="valor" value="${fila.valor}" step="1" />
        </div>
        <div class="campo-grupo">
          <label for="pond-peso-${idx}" class="etiqueta-campo">Peso (horas / uds)</label>
          <input type="number" id="pond-peso-${idx}" class="campo-entrada cifrado" data-pond-idx="${idx}" data-pond-campo="peso" value="${fila.peso}" min="0" step="0.5" />
        </div>
        <button type="button" class="btn-peligro-sutil" data-quitar-pond="${idx}" ${estadoApp.filasPonderado.length <= 1 ? 'disabled' : ''}>
          Quitar
        </button>
      </div>
    `
    )
    .join('');

  contenedor.querySelectorAll('[data-pond-idx]').forEach((input) => {
    input.addEventListener('input', () => {
      const idx = Number(input.dataset.pondIdx);
      const campo = input.dataset.pondCampo;
      estadoApp.filasPonderado[idx][campo] =
        campo === 'concepto' ? input.value : Number(input.value) || 0;
    });
  });

  contenedor.querySelectorAll('[data-quitar-pond]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.quitarPond);
      if (estadoApp.filasPonderado.length <= 1) return;
      estadoApp.filasPonderado.splice(idx, 1);
      renderizarFilasPonderado();
    });
  });
}

async function ejecutarOperacion(tipo, payload, callbackResultado) {
  if (estadoApp.modoConexion === 'servidor') {
    const res = await llamarBackend(CONFIGURACION_API.endpoints.operacionesCalcular, {
      method: 'POST',
      body: JSON.stringify({ tipo, ...payload }),
    });
    if (res.ok && typeof res.resultado === 'number') {
      callbackResultado(res.resultado);
      return;
    }
    if (res.redDisponible && !res.ok) {
      mostrarNotificacion(res.mensaje || 'Error en operación.', 'error');
      return;
    }
  }

  if (tipo === 'mano_obra') {
    callbackResultado(payload.horas * payload.precioHora);
  } else if (tipo === 'convertir') {
    callbackResultado(payload.cambio > 0 ? payload.total / payload.cambio : 0);
  } else if (tipo === 'promedio_ponderado') {
    let sumaVal = 0;
    let sumaPesos = 0;
    for (let i = 0; i < payload.valores.length; i += 1) {
      sumaVal += payload.valores[i] * payload.pesos[i];
      sumaPesos += payload.pesos[i];
    }
    callbackResultado(sumaPesos !== 0 ? sumaVal / sumaPesos : 0);
  }
}

/* --------------------------------------------------------------------------
   14. VISTA 5: CUENTA Y ARTISTAS
   -------------------------------------------------------------------------- */
function renderizarUsuarios() {
  const contenedor = document.getElementById('contenedor-tabla-usuarios');
  if (!contenedor) return;

  if (estadoApp.estadoCarga === 'cargando') {
    contenedor.innerHTML = htmlEstadoCargando(3);
    return;
  }

  if (estadoApp.estadoCarga === 'error') {
    contenedor.innerHTML = htmlEstadoError(
      'No se pudo cargar la lista de artistas',
      'Intenta sincronizar nuevamente para mostrar los perfiles registrados.',
      'btn-reintentar-usuarios'
    );
    document.getElementById('btn-reintentar-usuarios')?.addEventListener('click', cargarDatosWorkspace);
    return;
  }

  if (estadoApp.usuarios.length === 0) {
    contenedor.innerHTML = htmlEstadoVacio(
      'Sin artistas registrados',
      'Registra una nueva cuenta de artista en el formulario superior.',
      'Actualizar lista',
      'btn-vacio-usuarios'
    );
    document.getElementById('btn-vacio-usuarios')?.addEventListener('click', cargarDatosWorkspace);
    return;
  }

  const filasHtml = estadoApp.usuarios
    .map((u) => {
      const esActivo = estadoApp.usuarioActivo?.nombre === u.nombre;
      return `
        <tr>
          <td>
            <div class="celda-titulo-principal">${escaparHtml(u.nombre)}</div>
            <div class="metadata-linea">
              <span>${esActivo ? 'Sesión activa' : 'Cuenta registrada'}</span>
              <span aria-hidden="true">·</span>
              <span>Registro: ${escaparHtml(u.fechaRegistro)}</span>
            </div>
          </td>
          <td>${escaparHtml(u.nivelHabitual)}</td>
          <td>${escaparHtml(u.formatoPrincipal)}</td>
          <td class="col-derecha cifrado">${formatearMoneda(u.tarifaBaseMxn, 'MXN')}/h</td>
        </tr>
      `;
    })
    .join('');

  contenedor.innerHTML = `
    <div class="tabla-envoltorio">
      <table class="tabla-datos">
        <thead>
          <tr>
            <th>Artista</th>
            <th>Nivel habitual</th>
            <th>Formato principal</th>
            <th class="col-derecha">Tarifa sugerida</th>
          </tr>
        </thead>
        <tbody>${filasHtml}</tbody>
      </table>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   15. INICIALIZACIÓN DE EVENTOS DEL DOM
   -------------------------------------------------------------------------- */
function registrarEventos() {
  // Tabs y formularios de la primera vista (Login / Registro)
  document.querySelectorAll('[data-modo-acceso]').forEach((btn) => {
    btn.addEventListener('click', () => cambiarModoAcceso(btn.dataset.modoAcceso));
  });

  document.getElementById('form-acceso-login')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nombre = document.getElementById('acceso-login-nombre').value.trim();
    const contrasena = document.getElementById('acceso-login-pass').value;
    await iniciarSesion(nombre, contrasena, 'acceso-login-feedback');
  });

  document.getElementById('btn-acceso-demo')?.addEventListener('click', async () => {
    document.getElementById('acceso-login-nombre').value = 'Yohan';
    document.getElementById('acceso-login-pass').value = 'Akira_130728';
    await iniciarSesion('Yohan', 'Akira_130728', 'acceso-login-feedback');
  });

  document.getElementById('form-acceso-registro')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nombre = document.getElementById('acceso-reg-nombre').value.trim();
    const pass1 = document.getElementById('acceso-reg-pass').value;
    const pass2 = document.getElementById('acceso-reg-pass2').value;
    await registrarCuenta(nombre, pass1, 'acceso-reg-feedback', pass2);
  });

  // Navegación del espacio de trabajo
  document.querySelectorAll('[data-vista]').forEach((btn) => {
    btn.addEventListener('click', () => cambiarVista(btn.dataset.vista));
  });
  document.querySelector('[data-ir-vista]')?.addEventListener('click', (e) => {
    e.preventDefault();
    cambiarVista('panel');
  });

  const btnMenuMovil = document.getElementById('btn-menu-movil');
  const menuMovil = document.getElementById('menu-movil-panel');
  btnMenuMovil?.addEventListener('click', () => {
    const abierto = !menuMovil.hidden;
    menuMovil.hidden = abierto;
    btnMenuMovil.setAttribute('aria-expanded', String(!abierto));
  });

  document.getElementById('btn-header-nueva-cotizacion')?.addEventListener('click', () => {
    cambiarVista('cotizador');
  });

  // Panel principal
  document.getElementById('btn-recargar-panel')?.addEventListener('click', cargarDatosWorkspace);
  document.getElementById('buscar-cotizacion')?.addEventListener('input', (e) => {
    estadoApp.busquedaCotizacion = e.target.value;
    renderizarPanel();
  });
  document.querySelectorAll('[data-filtro-cotizacion]').forEach((btn) => {
    btn.addEventListener('click', () => {
      estadoApp.filtroCotizacionFormato = btn.dataset.filtroCotizacion;
      document.querySelectorAll('[data-filtro-cotizacion]').forEach((b) => {
        b.classList.toggle('activo', b === btn);
      });
      renderizarPanel();
    });
  });

  // Cotizador
  document.getElementById('cot-nivel')?.addEventListener('change', (e) => {
    const tarifa = TARIFAS_NIVEL_MXN[e.target.value] || 290;
    document.getElementById('cot-precio-hora').value = String(tarifa);
    recalcularResumenCotizacion();
  });

  document.getElementById('cot-divisa')?.addEventListener('change', (e) => {
    const divisa = e.target.value;
    const grupoCambio = document.getElementById('grupo-tipo-cambio');
    const spanDivisa = document.getElementById('span-divisa-cambio');
    if (divisa === 'MXN') {
      grupoCambio.hidden = true;
    } else {
      grupoCambio.hidden = false;
      spanDivisa.textContent = divisa;
      document.getElementById('cot-tipo-cambio').value = String(
        TIPOS_CAMBIO_REFERENCIA[divisa] || 20.0
      );
    }
    recalcularResumenCotizacion();
  });

  ['cot-precio-hora', 'cot-horas', 'cot-extras', 'cot-tipo-cambio'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', recalcularResumenCotizacion);
  });

  document.querySelectorAll('[data-formato-cot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nuevoFormato = btn.dataset.formatoCot;
      if (estadoApp.borradorCotizacion.formato === nuevoFormato) return;
      estadoApp.borradorCotizacion.formato = nuevoFormato;
      estadoApp.borradorCotizacion.materiales = [];
      document.querySelectorAll('[data-formato-cot]').forEach((b) => {
        b.classList.toggle('activo', b === btn);
      });
      actualizarSelectorMaterialesCotizador();
      renderizarListaMaterialesBorrador();
    });
  });

  document.getElementById('sel-material-catalogo')?.addEventListener('change', actualizarReferenciaPrecioBase);
  document.getElementById('mat-uso-base')?.addEventListener('change', (e) => {
    document.getElementById('grupo-precio-pagado').hidden = e.target.checked;
  });

  document.getElementById('btn-agregar-material-cot')?.addEventListener('click', agregarMaterialCatalogoABorrador);
  document.getElementById('btn-agregar-personalizado')?.addEventListener('click', agregarMaterialPersonalizadoABorrador);
  document.getElementById('btn-limpiar-cotizacion')?.addEventListener('click', () => reiniciarFormularioCotizador(true));
  document.getElementById('form-cotizacion')?.addEventListener('submit', guardarCotizacion);

  // Materiales
  document.getElementById('form-nuevo-material')?.addEventListener('submit', crearNuevoMaterial);
  document.getElementById('btn-recargar-materiales')?.addEventListener('click', cargarDatosWorkspace);
  document.getElementById('buscar-material')?.addEventListener('input', (e) => {
    estadoApp.busquedaMaterial = e.target.value;
    renderizarMateriales();
  });
  document.querySelectorAll('[data-filtro-material]').forEach((btn) => {
    btn.addEventListener('click', () => {
      estadoApp.filtroMaterialFormato = btn.dataset.filtroMaterial;
      document.querySelectorAll('[data-filtro-material]').forEach((b) => {
        b.classList.toggle('activo', b === btn);
      });
      renderizarMateriales();
    });
  });
  document.getElementById('sim-precio-base')?.addEventListener('input', actualizarSimuladorPromedioMaterial);
  document.getElementById('sim-precio-pagado')?.addEventListener('input', actualizarSimuladorPromedioMaterial);

  // Operaciones
  document.getElementById('form-op-mano-obra')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const horas = Number(document.getElementById('op-horas').value) || 0;
    const precioHora = Number(document.getElementById('op-tarifa').value) || 0;
    ejecutarOperacion('mano_obra', { horas, precioHora }, (res) => {
      document.getElementById('out-op-mano-obra').textContent = formatearMoneda(res, 'MXN');
      mostrarNotificacion('Cálculo de mano de obra actualizado.', 'exito');
    });
  });

  document.getElementById('op-divisa-destino')?.addEventListener('change', (e) => {
    const divisa = e.target.value;
    document.getElementById('op-cambio').value = String(TIPOS_CAMBIO_REFERENCIA[divisa] || 20.15);
  });

  document.getElementById('form-op-convertir')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const total = Number(document.getElementById('op-total-mxn').value) || 0;
    const cambio = Number(document.getElementById('op-cambio').value) || 0;
    const divisa = document.getElementById('op-divisa-destino').value;
    if (cambio <= 0) {
      mostrarNotificacion('El tipo de cambio debe ser mayor a cero.', 'error');
      return;
    }
    ejecutarOperacion('convertir', { total, cambio }, (res) => {
      document.getElementById('out-op-convertir').textContent = formatearMoneda(res, divisa);
      mostrarNotificacion(`Conversión a ${divisa} calculada.`, 'exito');
    });
  });

  document.getElementById('btn-agregar-fila-ponderado')?.addEventListener('click', () => {
    estadoApp.filasPonderado.push({ concepto: 'Nuevo concepto', valor: 200, peso: 1 });
    renderizarFilasPonderado();
  });

  document.getElementById('form-op-ponderado')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const valores = estadoApp.filasPonderado.map((f) => Number(f.valor) || 0);
    const pesos = estadoApp.filasPonderado.map((f) => Number(f.peso) || 0);
    const sumaPesos = pesos.reduce((a, b) => a + b, 0);
    if (sumaPesos <= 0) {
      mostrarNotificacion('La suma de los pesos debe ser mayor a cero.', 'error');
      return;
    }
    ejecutarOperacion('promedio_ponderado', { valores, pesos }, (res) => {
      document.getElementById('out-op-ponderado').textContent = formatearMoneda(res, 'MXN');
      mostrarNotificacion('Promedio ponderado calculado.', 'exito');
    });
  });

  // Cuenta y cambio de usuario dentro del espacio de trabajo
  document.getElementById('form-login')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nombre = document.getElementById('login-nombre').value.trim();
    const pass = document.getElementById('login-pass').value;
    const ok = await iniciarSesion(nombre, pass);
    if (ok) document.getElementById('login-pass').value = '';
  });

  document.getElementById('btn-demo-yohan')?.addEventListener('click', () => {
    document.getElementById('login-nombre').value = 'Yohan';
    document.getElementById('login-pass').value = 'Akira_130728';
  });

  document.getElementById('form-registro')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nombre = document.getElementById('reg-nombre').value.trim();
    const pass = document.getElementById('reg-pass').value;
    const ok = await registrarCuenta(nombre, pass);
    if (ok) {
      document.getElementById('reg-nombre').value = '';
      document.getElementById('reg-pass').value = '';
    }
  });

  document.getElementById('btn-recargar-usuarios')?.addEventListener('click', cargarDatosWorkspace);
  document.getElementById('btn-cerrar-sesion')?.addEventListener('click', cerrarSesion);
}

/* --------------------------------------------------------------------------
   16. ARRANQUE DE LA APLICACIÓN
   -------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', async () => {
  registrarEventos();
  renderizarListaMaterialesBorrador();
  renderizarFilasPonderado();
  actualizarSimuladorPromedioMaterial();

  const sesionGuardada = restaurarSesionLocal();
  if (sesionGuardada) {
    estadoApp.usuarioActivo = sesionGuardada;
    aplicarPerfilACotizador(sesionGuardada);
    sincronizarPantallaAutenticacion();
    await cargarDatosWorkspace();
  } else {
    sincronizarPantallaAutenticacion();
    cambiarModoAcceso('login');
  }
});
