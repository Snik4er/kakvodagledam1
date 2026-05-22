const https = require('https');

function httpsGet(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch (e) { reject(new Error('Invalid JSON from OMDB')); }
      });
    }).on('error', reject);
  });
}

exports.handler = async (event) => {
  try {
    const qs     = event.queryStringParameters || {};
    const params = new URLSearchParams();

    for (const [k, v] of Object.entries(qs)) {
      params.set(k, v);
    }
    params.set('apikey', process.env.OMDB_API_KEY);

    const url  = `https://www.omdbapi.com/?${params.toString()}`;
    const data = await httpsGet(url);

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify(data),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: err.message }),
    };
  }
};
