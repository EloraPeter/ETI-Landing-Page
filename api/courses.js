module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed.' });
  try {
    const upstream = await fetch('https://cohort.eloratechinstitute.com/api/public/courses', {
      signal: AbortSignal.timeout(10000)
    });
    if (!upstream.ok) throw new Error('Course service unavailable');
    const body = await upstream.json();
    if (!Array.isArray(body.courses)) throw new Error('Unexpected course response');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ courses: body.courses });
  } catch {
    return res.status(503).json({ error: 'Course catalogue is temporarily unavailable.' });
  }
};
