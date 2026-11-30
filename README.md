# Kolita · rediseño (demo de portafolio)

Rediseño del sitio de [Kolita](https://kolita.co), el carnet digital gratuito para mascotas con placa QR (Medellín, Colombia).
Diseño de marca, UX/UI y desarrollo front-end: **Whitney Porcello**.

Esta es una **versión demo independiente**: no está conectada a la base de datos ni a los pagos de Kolita.
Todo usa datos de ejemplo (Ibiza y Luna), y los enlaces de WhatsApp, correo y pago muestran un aviso en vez de abrirse.

- Entrar a "Mis carnets": cualquier correo y cualquier código de 6 dígitos.
- Carnet público: `perfil.html?id=demo-ibiza` · modo perdido: `perfil.html?id=demo-ibiza&lost=1`

HTML, CSS y JavaScript sin frameworks, igual que el sitio original.
La demo se genera desde la rama `redesign` con `python3 _tools/build.py`.
