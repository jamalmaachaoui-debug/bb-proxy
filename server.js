`package.json` ist drin. Jetzt **"Add file"** → **"Create new file"**

Name: `server.js`

Inhalt:

```javascript
const http = require('http');
const https = require('https');

const PORT = process.env.PORT || 3000;

function proxyRequest(targetUrl, bodyStr, res) {
  const url = new URL(targetUrl);
  const options = {
    hostname: url.hostname,
    path: url.pathname + url.search,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Content-Length': Buffer.byteLength(bodyStr),
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    }
  };
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': '*',
    'Content-Type': 'application/json'
  };
  const req = https.request(options, (bbRes) => {
    let data = '';
    bbRes.on('data', chunk => data += chunk);
    bbRes.on('end', () => {
      res.writeHead(bbRes.statusCode, corsHeaders);
      res.end(data);
    });
  });
  req.on('error', (e) => {
    res.writeHead(500, corsHeaders);
    res.end(JSON.stringify({ error: e.message }));
  });
  req.write(bodyStr);
  req.end();
}

const server = http.createServer((req, res) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': '*',
    'Content-Type': 'application/json'
  };
  if (req.method === 'OPTIONS') { res.writeHead(204, corsHeaders); res.end(); return; }
  if (req.method === 'GET' && req.url === '/') { res.writeHead(200, corsHeaders); res.end(JSON.stringify({ status: 'BB Proxy OK' })); return; }
  const urlObj = new URL(req.url, 'http://localhost');
  const target = urlObj.searchParams.get('target');
  if (!target) { res.writeHead(400, corsHeaders); res.end(JSON.stringify({ error: 'Missing ?target=' })); return; }
  let body = '';
  req.on('data', chunk => body += chunk);
  req.on('end', () => { proxyRequest(target, body || '{}', res); });
});

server.listen(PORT, () => console.log(`BB Proxy running on port ${PORT}`));
```

Dann **"Commit changes"** klicken.
