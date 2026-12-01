/* Configuración compartida por la web pública y el panel de administración.
   Si algún día cambia la URL del Apps Script, se cambia solo acá. */
window.IM_CONFIG = {
  API: 'https://script.google.com/macros/s/AKfycbwC7i7bjUPyQvuUvZbRqFPWAFP_0PT_ivq_mzjg3cP8B-BR6lirQw3xjQv5hH4p9Rml/exec',
  CIERRE: '2026-11-29',            // Cierre de inscripciones (respaldo si la planilla no responde)
  ABIERTA_SIN_FECHA: true,         // true = si la fecha de cierre ya pasó, la web muestra "Preinscripción abierta" (sin fecha). false = muestra "Inscripciones cerradas"
  ADMIN_EMAIL: 'ingenieriametalurgicafrc@gmail.com',
  GOOGLE_CLIENT_ID: '1004217219587-citokrgher8uvt6ieski4bgmsb1o43nr.apps.googleusercontent.com',            // ← ID de cliente OAuth (el mismo que en el script). Es público: no es una clave.
  DIAS_NUEVO_SIN_CONTACTO: 2,      // Un registro nuevo pasa a "vencido" si nadie lo contactó en estos días
  DIAS_SIN_SEGUIMIENTO: 7          // Un aspirante en proceso pasa a "vencido" si pasaron estos días sin contacto
};

/* Llamadas a la planilla: lecturas por GET; todo lo demás por POST (cuerpo JSON en texto plano). */
window.imApi = async function (params, timeoutMs) {
  const cfg = window.IM_CONFIG;
  const isRead = !params || !params.action || params.action === 'count';
  const u = new URL(cfg.API);
  if (isRead) { u.searchParams.set('action', 'count'); u.searchParams.set('_', Date.now()); }
  const ctrl = new AbortController();
  const to = setTimeout(() => ctrl.abort(), timeoutMs || 25000);
  try {
    const opts = { redirect: 'follow', signal: ctrl.signal, cache: 'no-store' };
    if (!isRead) { opts.method = 'POST'; opts.headers = { 'Content-Type': 'text/plain;charset=utf-8' }; opts.body = JSON.stringify(params); }
    const r = await fetch(u.toString(), opts);
    const txt = await r.text();
    try { return JSON.parse(txt); } catch (e) { throw new Error('Respuesta inválida del servidor'); }
  } finally { clearTimeout(to); }
};
