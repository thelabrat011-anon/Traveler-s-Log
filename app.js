// =============================================
// 1. DATOS DE LA BITÁCORA
// =============================================
const TOTAL_PAGINAS = 1000;

// Cargar entradas guardadas o empezar vacío
let entradas = [];

try {
    const saved = localStorage.getItem('void_notes_entries');
    if (saved) {
        entradas = JSON.parse(saved);
    }
} catch (e) {
    entradas = [];
}

// Estado de navegación
let paginaActual = 'inicio';
let paginaArchivo = 1;
const ARCHIVO_POR_PAGINA = 30;

// Estado del tema (modo oscuro/claro)
let temaActual = localStorage.getItem('void_notes_theme') || 'dark';

// =============================================
// 2. SEGURIDAD Y SANITIZACIÓN
// =============================================
function sanitizar(texto) {
    const mapa = {
        '&': '&amp;', '<': '&lt;', '>': '&gt;',
        '"': '&quot;', "'": '&#x27;', '/': '&#x2F;'
    };
    return String(texto).replace(/[&<>"'/]/g, char => mapa[char]);
}

function limpiarTexto(texto) {
    return texto.trim().replace(/\s+/g, ' ');
}

// =============================================
// 3. FUNCIONES DE LA BITÁCORA
// =============================================
function guardarEntrada(titulo, contenido, autor = 'Anónimo') {
    if (!titulo.trim() || !contenido.trim()) {
        alert('⚠️ El título y el contenido son obligatorios');
        return false;
    }

    const entrada = {
        id: Date.now(),
        titulo: sanitizar(limpiarTexto(titulo)),
        contenido: sanitizar(contenido.trim()),
        autor: sanitizar(limpiarTexto(autor) || 'Anónimo'),
        fecha: new Date().toISOString(),
        pagina: entradas.length + 1
    };

    entradas.push(entrada);
    
    try {
        localStorage.setItem('void_notes_entries', JSON.stringify(entradas));
    } catch (e) {
        console.error('Error guardando:', e);
    }

    return true;
}

function eliminarEntrada(id) {
    if (!confirm('¿Seguro que quieres eliminar esta entrada?')) return false;
    entradas = entradas.filter(e => e.id !== id);
    localStorage.setItem('void_notes_entries', JSON.stringify(entradas));
    return true;
}

function formatearFecha(fecha) {
    const d = new Date(fecha);
    return d.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// =============================================
// 4. TEMA (MODO OSCURO / CLARO)
// =============================================
function aplicarTema(tema) {
    temaActual = tema;
    document.documentElement.setAttribute('data-theme', tema);
    localStorage.setItem('void_notes_theme', tema);
    
    const btn = document.getElementById('btn-tema');
    if (btn) {
        const icono = btn.querySelector('i');
        if (tema === 'dark') {
            icono.className = 'fas fa-moon';
        } else {
            icono.className = 'fas fa-sun';
        }
    }
}

function alternarTema() {
    const nuevoTema = temaActual === 'dark' ? 'light' : 'dark';
    aplicarTema(nuevoTema);
}

// =============================================
// 5. NAVEGACIÓN SPA
// =============================================
function navigateTo(page) {
    paginaActual = page;
    
    document.querySelectorAll('nav a[data-page]').forEach(link => {
        link.classList.toggle('active', link.dataset.page === page);
    });

    const content = document.getElementById('app-content');
    
    switch(page) {
        case 'inicio':
            renderInicio(content);
            break;
        case 'bitacora':
            renderBitacora(content);
            break;
        case 'escribir':
            renderEscribir(content);
            break;
        case 'archivo':
            renderArchivo(content);
            break;
        default:
            renderInicio(content);
    }
}

// =============================================
// 6. RENDER: INICIO
// =============================================
function renderInicio(container) {
    container.className = 'page-inicio';
    container.innerHTML = `
        <div class="hero-icon">
            <i class="fas fa-feather-alt"></i>
        </div>
        <h1>El Cuaderno del Viajero</h1>
        <p class="subtitulo">
            "Cada página es un suspiro, cada palabra un eco del alma"
        </p>
        <div class="stats">
            <div class="stat-item">
                <div class="stat-number">${TOTAL_PAGINAS}</div>
                <div class="stat-label">Páginas disponibles</div>
            </div>
            <div class="stat-item">
                <div class="stat-number">${entradas.length}</div>
                <div class="stat-label">Historias escritas</div>
            </div>
            <div class="stat-item">
                <div class="stat-number">${TOTAL_PAGINAS - entradas.length}</div>
                <div class="stat-label">Páginas en blanco</div>
            </div>
        </div>
        <div class="frase">
            "El vacío espera ser llenado. ¿Qué historia contarás hoy?"
        </div>
    `;
}

// =============================================
// 7. RENDER: BITÁCORA
// =============================================
function renderBitacora(container) {
    container.className = 'page-bitacora';
    
    const entradasOrdenadas = [...entradas].reverse();

    let html = `
        <h2>📖 Bitácora del Viajero</h2>
        <div id="lista-entradas">
    `;

    if (entradasOrdenadas.length === 0) {
        html += `
            <div class="sin-entradas">
                <i class="fas fa-book-open"></i>
                <p>El cuaderno está en blanco...</p>
                <p style="font-size:0.8rem; opacity:0.6;">Sé el primero en escribir una historia</p>
            </div>
        `;
    } else {
        entradasOrdenadas.forEach(entry => {
            const preview = entry.contenido.length > 400 
                ? entry.contenido.substring(0, 400) + '...' 
                : entry.contenido;

            html += `
                <div class="entrada" data-id="${entry.id}">
                    <div class="meta">
                        <span class="fecha"><i class="far fa-calendar-alt"></i> ${formatearFecha(entry.fecha)}</span>
                        <span class="autor"><i class="far fa-user"></i> ${entry.autor}</span>
                        <span class="pagina">Página ${entry.pagina}</span>
                    </div>
                    <h3>${entry.titulo}</h3>
                    <div class="contenido">
                        <p>${preview}</p>
                    </div>
                    <div class="acciones">
                        <button class="btn-leer" onclick="verEntradaCompleta(${entry.id})">
                            <i class="fas fa-eye"></i> Leer más
                        </button>
                        <button class="btn-eliminar" onclick="eliminarEntrada(${entry.id}); renderBitacora(document.getElementById('app-content'));">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                </div>
            `;
        });
    }

    html += `</div>`;
    container.innerHTML = html;
}

// =============================================
// 8. RENDER: ESCRIBIR
// =============================================
function renderEscribir(container) {
    container.className = 'page-escribir';
    container.innerHTML = `
        <h2>✍️ Escribir en el Cuaderno</h2>
        <div class="form-container">
            <form id="form-entrada" onsubmit="return false;">
                <div class="form-group">
                    <label for="titulo">Título de la entrada</label>
                    <input type="text" id="titulo" placeholder="¿Qué historia vas a contar?" maxlength="100" required />
                    <div class="char-counter" id="contador-titulo">0/100</div>
                </div>
                <div class="form-group">
                    <label for="autor">Firma (opcional)</label>
                    <input type="text" id="autor" placeholder="Deja tu nombre o alias..." maxlength="50" />
                </div>
                <div class="form-group">
                    <label for="contenido">Contenido de la entrada</label>
                    <textarea id="contenido" placeholder="Escribe aquí tu historia, pensamiento o reflexión..." required></textarea>
                    <div class="char-counter" id="contador-contenido">0 caracteres</div>
                </div>
                <button type="submit" class="btn-enviar" id="btn-enviar">
                    <i class="fas fa-feather-alt"></i> Publicar en el cuaderno
                </button>
            </form>
            <div class="info-extra">
                <i class="fas fa-info-circle"></i> 
                Tus palabras quedarán grabadas en este cuaderno digital. 
                <span style="display:block; font-size:0.7rem; margin-top:0.3rem;">
                    ${TOTAL_PAGINAS - entradas.length} páginas disponibles de ${TOTAL_PAGINAS}
                </span>
            </div>
        </div>
    `;

    const tituloInput = document.getElementById('titulo');
    const contenidoInput = document.getElementById('contenido');
    const autorInput = document.getElementById('autor');
    const contadorTitulo = document.getElementById('contador-titulo');
    const contadorContenido = document.getElementById('contador-contenido');

    tituloInput.addEventListener('input', () => {
        contadorTitulo.textContent = `${tituloInput.value.length}/100`;
    });

    contenidoInput.addEventListener('input', () => {
        const len = contenidoInput.value.length;
        contadorContenido.textContent = `${len} caracteres`;
    });

    document.getElementById('form-entrada').addEventListener('submit', (e) => {
        e.preventDefault();
        const titulo = tituloInput.value.trim();
        const contenido = contenidoInput.value.trim();
        const autor = autorInput.value.trim() || 'Anónimo';

        if (!titulo || !contenido) {
            alert('⚠️ El título y el contenido son obligatorios');
            return;
        }

        if (entradas.length >= TOTAL_PAGINAS) {
            alert('⚠️ El cuaderno está completo (1000 páginas)');
            return;
        }

        if (guardarEntrada(titulo, contenido, autor)) {
            tituloInput.value = '';
            contenidoInput.value = '';
            autorInput.value = '';
            contadorTitulo.textContent = '0/100';
            contadorContenido.textContent = '0 caracteres';
            alert('✅ ¡Historia guardada en el cuaderno!');
            navigateTo('bitacora');
        }
    });
}

// =============================================
// 9. RENDER: ARCHIVO
// =============================================
function renderArchivo(container) {
    container.className = 'page-archivo';
    
    const totalPaginas = TOTAL_PAGINAS;
    const totalPaginasMostradas = Math.min(totalPaginas, 1000);
    const inicio = (paginaArchivo - 1) * ARCHIVO_POR_PAGINA;
    const fin = Math.min(inicio + ARCHIVO_POR_PAGINA, totalPaginasMostradas);
    
    const paginasConEntrada = {};
    entradas.forEach(e => {
        paginasConEntrada[e.pagina] = e;
    });

    let html = `
        <h2>📚 Archivo del Cuaderno</h2>
        <p style="text-align:center; color:var(--text-secondary); opacity:0.6; margin-bottom:2rem; font-size:0.9rem;">
            ${totalPaginas} páginas · ${entradas.length} escritas · ${totalPaginas - entradas.length} en blanco
        </p>
        <div class="archivo-grid">
    `;

    for (let i = inicio; i < fin; i++) {
        const numPagina = i + 1;
        const entrada = paginasConEntrada[numPagina];

        html += `
            <div class="pagina ${entrada ? 'llena' : ''}" 
                 onclick="${entrada ? `verEntradaCompleta(${entrada.id})` : `alert('📄 Página ${numPagina} · Esperando ser llenada...')`}"
                 title="${entrada ? entrada.titulo : 'Página en blanco'}">
                <div class="numero">#${String(numPagina).padStart(4, '0')}</div>
                <div class="icono">
                    <i class="fas ${entrada ? 'fa-feather-alt' : 'fa-circle'}"></i>
                </div>
                <div class="titulo-pagina">
                    ${entrada ? entrada.titulo.substring(0, 20) : '⸻ vacío ⸻'}
                </div>
            </div>
        `;
    }

    html += `</div>`;

    const totalPaginasArchivo = Math.ceil(totalPaginasMostradas / ARCHIVO_POR_PAGINA);
    if (totalPaginasArchivo > 1) {
        html += `<div class="paginacion-archivo">`;
        
        if (paginaArchivo > 1) {
            html += `<button onclick="irPaginaArchivo(${paginaArchivo - 1})">‹</button>`;
        }
        
        const mostrarPaginas = 7;
        let inicioPaginacion = Math.max(1, paginaArchivo - Math.floor(mostrarPaginas / 2));
        let finPaginacion = Math.min(totalPaginasArchivo, inicioPaginacion + mostrarPaginas - 1);
        
        if (inicioPaginacion > 1) {
            html += `<button onclick="irPaginaArchivo(1)">1</button>`;
            if (inicioPaginacion > 2) html += `<span style="color:var(--text-secondary); opacity:0.3;">…</span>`;
        }
        
        for (let p = inicioPaginacion; p <= finPaginacion; p++) {
            html += `<button class="${p === paginaArchivo ? 'active' : ''}" onclick="irPaginaArchivo(${p})">${p}</button>`;
        }
        
        if (finPaginacion < totalPaginasArchivo) {
            if (finPaginacion < totalPaginasArchivo - 1) html += `<span style="color:var(--text-secondary); opacity:0.3;">…</span>`;
            html += `<button onclick="irPaginaArchivo(${totalPaginasArchivo})">${totalPaginasArchivo}</button>`;
        }
        
        if (paginaArchivo < totalPaginasArchivo) {
            html += `<button onclick="irPaginaArchivo(${paginaArchivo + 1})">›</button>`;
        }
        
        html += `</div>`;
    }

    container.innerHTML = html;
}

// =============================================
// 10. FUNCIONES DE CONTROL
// =============================================
function irPaginaArchivo(num) {
    paginaArchivo = num;
    renderArchivo(document.getElementById('app-content'));
}

function verEntradaCompleta(id) {
    const entrada = entradas.find(e => e.id === id);
    if (!entrada) return;
    alert(`📖 ${entrada.titulo}\n\n${entrada.contenido}\n\n— ${entrada.autor} · ${formatearFecha(entrada.fecha)}`);
}

// =============================================
// 11. INDICADOR OFFLINE
// =============================================
function crearIndicadorOffline() {
    if (document.getElementById('status-offline')) return;

    const indicator = document.createElement('div');
    indicator.id = 'status-offline';
    document.body.appendChild(indicator);

    function actualizarEstado() {
        if (navigator.onLine) {
            indicator.textContent = '🌐 ONLINE · Conectado';
            indicator.style.background = 'rgba(201, 168, 76, 0.08)';
            indicator.style.border = '1px solid rgba(201, 168, 76, 0.15)';
            indicator.style.color = 'var(--accent-1)';
            indicator.style.opacity = '0.5';
        } else {
            indicator.textContent = '📡 OFFLINE · Sin conexión';
            indicator.style.background = 'rgba(255, 50, 50, 0.08)';
            indicator.style.border = '1px solid rgba(255, 50, 50, 0.15)';
            indicator.style.color = '#ff4444';
            indicator.style.opacity = '1';
        }
    }

    window.addEventListener('online', actualizarEstado);
    window.addEventListener('offline', actualizarEstado);
    actualizarEstado();

    setTimeout(() => {
        if (navigator.onLine) {
            indicator.style.opacity = '0';
        }
    }, 3000);
}

// =============================================
// 12. EFECTOS DE CURSOR
// =============================================
const cursor = document.querySelector('.cursor');
const follower = document.querySelector('.cursor-follower');

if (cursor && follower) {
    document.addEventListener('mousemove', (e) => {
        cursor.style.left = e.clientX - 12 + 'px';
        cursor.style.top = e.clientY - 12 + 'px';
        follower.style.left = e.clientX - 2 + 'px';
        follower.style.top = e.clientY - 2 + 'px';
    });

    if ('ontouchstart' in window) {
        cursor.style.display = 'none';
        follower.style.display = 'none';
    }
}

// =============================================
// 13. RELOJ
// =============================================
function actualizarReloj() {
    const ahora = new Date();
    const fecha = ahora.toLocaleDateString('es-ES', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric'
    });
    const hora = ahora.toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    const el = document.getElementById('fecha-hora');
    if (el) {
        el.textContent = `${fecha} · ${hora}`;
    }
}

setInterval(actualizarReloj, 1000);
actualizarReloj();

// =============================================
// 14. TERMINAL STATUS
// =============================================
function actualizarTerminal() {
    const status = document.getElementById('terminal-status');
    if (status) {
        const estados = [
            'listening for stories...',
            'waiting for words...',
            'ready to write...',
            'the void is patient...',
            'echoes of the future...'
        ];
        status.textContent = estados[Math.floor(Math.random() * estados.length)];
    }
}
setInterval(actualizarTerminal, 5000);
actualizarTerminal();

// =============================================
// 15. EVENTOS
// =============================================
document.addEventListener('DOMContentLoaded', () => {
    // Botón de tema
    const btnTema = document.getElementById('btn-tema');
    if (btnTema) {
        btnTema.addEventListener('click', alternarTema);
    }
    
    // Aplicar tema guardado
    aplicarTema(temaActual);
    
    // Indicador offline
    crearIndicadorOffline();
    
    // Navegación
    document.querySelectorAll('nav a[data-page]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            navigateTo(link.dataset.page);
        });
    });
    
    // Iniciar en INICIO
    navigateTo('inicio');
});

// =============================================
// 16. LOADER
// =============================================
window.addEventListener('load', () => {
    setTimeout(() => {
        document.getElementById('loader').classList.add('hidden');
    }, 2000);
});

console.log('📓 VOID NOTES · Bitácora del Viajero');
console.log(`📖 ${entradas.length} entradas guardadas de ${TOTAL_PAGINAS} páginas`);
console.log('🌓 Tema:', temaActual);
console.log('📡 Modo offline disponible');
console.log('✍️ Escribe tu historia y sé parte del cuaderno');