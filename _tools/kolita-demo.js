/* Kolita · versión demo (portafolio de Whitney Porcello)
   Esta copia NO se conecta a la base de datos ni a los pagos de Kolita.
   Todas las llamadas a Supabase y Wompi se responden aquí con datos de ejemplo,
   y los enlaces de WhatsApp / correo muestran un aviso en vez de abrirse. */
(function () {
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/js\/kolita-demo\.js.*$/, '');
  var hoy = new Date();
  function iso(d) { var x = new Date(hoy); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10); }
  var q = new URLSearchParams(location.search);
  var MASCOTAS = [
    { id: 'demo-ibiza', short_code: 'G8TW358', name: 'Ibiza', species: 'perro', breed: 'Criolla', sex: 'hembra',
      birth_date: '2022-05-10', age: null, weight: 12, photo_url: BASE + 'img/ui/canelo.webp',
      vaccines: [{ name: 'Rabia', date: iso(-120) }, { name: 'Pentavalente', date: iso(-120) }],
      last_deworming: iso(-40), allergies: ['Pollo'], vet_name: 'Dra. Camila Vélez', vet_phone: '6040000000',
      vet_city: 'Medellín', owner_name: 'Sofía', owner_email: 'demo@kolita.co', emergency_phone: '3000000000',
      next_vaccine_date: iso(45), next_deworming_date: iso(20), last_vaccine_date: iso(-120),
      last_bath_date: iso(-10), bath_every_days: 30, next_bath_date: iso(20), next_vet_visit: iso(60),
      is_lost: q.get('lost') === '1', show_phone_when_lost: false, scan_alerts: true, owner_id: 'demo-user',
      created_at: iso(-200) },
    { id: 'demo-luna', short_code: 'L4NA921', name: 'Luna', species: 'gato', breed: 'Común europeo', sex: 'hembra',
      birth_date: '2021-09-02', weight: 4, photo_url: BASE + 'img/ui/luna.webp', vaccines: [{ name: 'Triple felina', date: iso(-90) }],
      last_deworming: iso(-30), allergies: [], vet_name: 'Dra. Camila Vélez', vet_phone: '6040000000', vet_city: 'Medellín',
      owner_name: 'Sofía', owner_email: 'demo@kolita.co', emergency_phone: '3000000000', is_lost: false,
      show_phone_when_lost: false, scan_alerts: true, owner_id: 'demo-user', created_at: iso(-150) }
  ];
  var USER = { id: 'demo-user', aud: 'authenticated', role: 'authenticated', email: 'demo@kolita.co',
    app_metadata: { provider: 'email' }, user_metadata: {}, created_at: iso(-200) };
  function sesion() {
    return { access_token: 'demo.' + Date.now(), refresh_token: 'demo-refresh', token_type: 'bearer',
      expires_in: 86400, expires_at: Math.floor(Date.now() / 1000) + 86400, user: USER };
  }
  function json(body, status) {
    return Promise.resolve(new Response(body === undefined ? '' : JSON.stringify(body),
      { status: status || 200, headers: { 'Content-Type': 'application/json' } }));
  }
  var RPC = {
    contar_carnets: 0, generar_short_code: 'DEMO123', existe_carnet_con_correo: true, claim_pets: 0,
    buscar_veterinario: [], buscar_veterinario_por_telefono: [], mis_veterinarios: [],
    autorizar_veterinario: true, quitar_veterinario: true, es_admin_kolita: false
  };
  window.gtag = window.gtag || function () {};
  var real = window.fetch;
  window.fetch = function (input, opt) {
    var u = String(input && input.url || input);
    var metodo = ((opt && opt.method) || (input && input.method) || 'GET').toUpperCase();
    var cuerpo = (opt && typeof opt.body === 'string') ? opt.body : '';
    if (!/supabase\.co|wompi\.co/.test(u)) return real.apply(this, arguments);
    // Autenticación: cualquier correo y cualquier código de 6 dígitos funcionan.
    if (/\/auth\/v1\/otp/.test(u)) return json({});
    if (/\/auth\/v1\/(verify|token)/.test(u)) return json(sesion());
    if (/\/auth\/v1\/user/.test(u)) return json(USER);
    if (/\/auth\/v1\/logout/.test(u)) return json(undefined, 204);
    // Funciones RPC
    var rpc = u.match(/\/rest\/v1\/rpc\/([a-z_]+)/);
    if (rpc) {
      var n = rpc[1];
      var datos = {}; try { datos = JSON.parse(cuerpo || '{}'); } catch (e) {}
      if (n === 'resolve_short_code') {
        var c = String(datos.p_code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        var hit = MASCOTAS.filter(function (x) { return x.short_code === c; })[0];
        return json(hit ? hit.id : (c ? null : MASCOTAS[0].id));
      }
      if (n === 'get_pet_public') {
        return json([MASCOTAS.filter(function (x) { return x.id === datos.p_id; })[0] || MASCOTAS[0]]);
      }
      return json(RPC.hasOwnProperty(n) ? RPC[n] : null);
    }
    // Tablas
    if (/\/rest\/v1\/pets/.test(u)) {
      if (metodo === 'GET') {
        var id = (u.match(/id=eq\.([^&]+)/) || [])[1];
        return json(id ? MASCOTAS.filter(function (x) { return x.id === decodeURIComponent(id); }) : MASCOTAS);
      }
      return json([], 201);
    }
    if (/\/rest\/v1\//.test(u)) return metodo === 'GET' ? json([]) : json([], 201);
    // Fotos
    if (/\/storage\/v1\/object/.test(u)) return json({ Key: 'pet-photos/demo.jpg' });
    // Funciones (pedidos, reportes, adopción, veterinarios): éxito sin pago real.
    if (/\/functions\/v1\//.test(u)) return json({ ok: true, demo: true, pago_url: '' });
    return json({});
  };
  // Enlaces que contactarían a personas reales.
  function aviso(txt) {
    var t = document.getElementById('demo-aviso');
    if (!t) {
      t = document.createElement('div'); t.id = 'demo-aviso';
      t.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:99999;background:#1E2A18;color:#fff;font:700 14px/1.4 "Nunito Sans",sans-serif;padding:12px 18px;border-radius:14px;max-width:min(92vw,420px);text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.25);transition:opacity .3s';
      document.body.appendChild(t);
    }
    t.textContent = txt; t.style.opacity = '1';
    clearTimeout(aviso.t); aviso.t = setTimeout(function () { t.style.opacity = '0'; }, 2800);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/wa\.me|api\.whatsapp|whatsapp\.com|^mailto:|^tel:|^sms:|checkout\.wompi/.test(h)) {
      e.preventDefault(); aviso('Versión demo: aquí no se envían mensajes ni pagos reales.');
    }
  }, true);
  var _open = window.open;
  window.open = function (u) {
    if (/wa\.me|whatsapp|wompi|^mailto:/.test(String(u || ''))) { aviso('Versión demo: aquí no se envían mensajes ni pagos reales.'); return null; }
    return _open.apply(window, arguments);
  };
  // Etiqueta visible de demo.
  function etiqueta() {
    if (document.getElementById('demo-tag')) return;
    var d = document.createElement('div'); d.id = 'demo-tag';
    d.textContent = 'Demo · datos de ejemplo';
    d.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:99998;background:#FF7A33;color:#fff;font:800 11px/1 "Nunito Sans",sans-serif;letter-spacing:.04em;text-transform:uppercase;padding:7px 10px;border-radius:999px;pointer-events:none;opacity:.92';
    document.body.appendChild(d);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', etiqueta); else etiqueta();
})();
