// Envía el código de recuperación de contraseña usando Brevo.
// La clave de Brevo queda guardada en Netlify (variables de entorno), nunca en el celular.
// Variables necesarias: BREVO_API_KEY, SENDER_EMAIL, ALLOWED_EMAILS. Opcional: SENDER_NAME.

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'Método no permitido.' });
  const { BREVO_API_KEY, SENDER_EMAIL, SENDER_NAME = 'Gestión', ALLOWED_EMAILS = '' } = process.env;
  if (!BREVO_API_KEY || !SENDER_EMAIL || !ALLOWED_EMAILS) return json(500, { error: 'Falta configurar BREVO_API_KEY, SENDER_EMAIL o ALLOWED_EMAILS en Netlify.' });

  let datos;
  try { datos = await req.json(); } catch { return json(400, { error: 'Pedido inválido.' }); }
  const email = String(datos.email || '').trim().toLowerCase();
  const codigo = String(datos.codigo || '');
  const nombre = String(datos.nombre || '').slice(0, 60);
  const prueba = !!datos.prueba;

  // Solo se envía a los emails autorizados, así nadie puede usar tu cuenta de Brevo para mandar spam.
  const permitidos = ALLOWED_EMAILS.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  if (!permitidos.includes(email)) return json(403, { error: 'Ese email no está autorizado en ALLOWED_EMAILS.' });
  if (!/^\d{6}$/.test(codigo)) return json(400, { error: 'Código inválido.' });

  const asunto = prueba ? 'Prueba de envío – Gestión' : `Tu código de recuperación: ${codigo}`;
  const html = prueba
    ? `<p>Hola ${nombre}, este es un email de prueba. La recuperación de contraseña está funcionando.</p>`
    : `<p>Hola ${nombre},</p><p>Tu código para cambiar la contraseña de Gestión es:</p><p style="font-size:28px;font-weight:bold;letter-spacing:4px">${codigo}</p><p>Vence en 15 minutos. Si no lo pediste, ignorá este email.</p>`;

  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ sender: { name: SENDER_NAME, email: SENDER_EMAIL }, to: [{ email, name: nombre || email }], subject: asunto, htmlContent: html }),
  });
  if (!r.ok) {
    const t = await r.text();
    return json(502, { error: 'Brevo rechazó el envío: ' + t.slice(0, 200) });
  }
  return json(200, { ok: true });
};
