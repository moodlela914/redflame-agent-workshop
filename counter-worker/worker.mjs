const allowedOrigins = new Set([
  'https://moodlela914.github.io',
  'http://127.0.0.1:8770',
]);

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    if (!allowedOrigins.has(origin)) return new Response('Forbidden', { status: 403 });
    const headers = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Vary': 'Origin',
      'Cache-Control': 'no-store',
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers });
    try {
      const row = await env.COUNTER.prepare(
        'INSERT INTO visits (id, count) VALUES (1, 1) ON CONFLICT(id) DO UPDATE SET count = count + 1 RETURNING count'
      ).first();
      return Response.json({ count: row.count }, { headers });
    } catch {
      return Response.json({ error: 'Counter unavailable' }, { status: 503, headers });
    }
  },
};
