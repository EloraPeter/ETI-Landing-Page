module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed.' });
  try {
    const upstream = await fetch('https://cohort.eloratechinstitute.com/api/public/cohorts', {
      signal: AbortSignal.timeout(10000)
    });
    if (!upstream.ok) throw new Error('Cohort service unavailable');
    const body = await upstream.json();
    if (!Array.isArray(body.cohorts)) throw new Error('Unexpected cohort response');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ cohorts: body.cohorts });
  } catch {
    return res.status(503).json({ error: 'Upcoming cohorts are temporarily unavailable.' });
  }
};
