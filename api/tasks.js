// Brain Dump · servidor (Vercel Function)
// Guarda y lee todos los datos de la herramienta en tu base de datos Upstash Redis.
// Las claves de acceso NO van aquí: Vercel las añade solas al conectar Upstash en la pestaña Storage
// (KV_REST_API_URL / KV_REST_API_TOKEN o UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN).
const { Redis } = require('@upstash/redis');

const redis = Redis.fromEnv();
const KEY = 'brain-dump:data';

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const data = await redis.get(KEY);
      return res.status(200).json(data || {});
    }
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!body || !Array.isArray(body.tasks)) {
        return res.status(400).json({ error: 'Faltan las tareas' });
      }
      await redis.set(KEY, body);
      return res.status(200).json({ ok: true });
    }
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Método no permitido' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Error con la base de datos: ' + e.message });
  }
};
