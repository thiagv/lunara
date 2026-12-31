const { EventEmitter } = require('node:events');
const { handle } = require('../../app-handler');

function requestUrl(event) {
  const raw = event.rawUrl || event.path || '/api';
  let pathname = raw.split('?')[0];
  const marker = '/.netlify/functions/api';
  const index = pathname.indexOf(marker);
  if (index >= 0) pathname = '/api' + pathname.slice(index + marker.length);
  else if (!pathname.startsWith('/api/')) pathname = '/api' + (pathname.startsWith('/') ? pathname : '/' + pathname);
  let query = event.rawQuery || '';
  if (!query && raw.includes('?')) query = raw.slice(raw.indexOf('?') + 1);
  if (query.startsWith('?')) query = query.slice(1);
  return query ? pathname + '?' + query : pathname;
}

exports.handler = (event) => new Promise((resolve) => {
  let done = false;
  let statusCode = 200;
  let headers = {};
  let chunks = [];
  let destroyed = false;

  const finish = () => {
    if (done) return;
    done = true;
    resolve({statusCode, headers, body: Buffer.concat(chunks).toString('utf8'), isBase64Encoded: false});
  };
  const req = new EventEmitter();
  req.method = event.httpMethod || 'GET';
  req.url = requestUrl(event);
  req.headers = Object.fromEntries(Object.entries(event.headers || {}).map(([k, v]) => [k.toLowerCase(), v]));
  req.destroy = () => {
    destroyed = true;
    statusCode = 413;
    headers = {'Content-Type': 'application/json', 'Cache-Control': 'no-store'};
    chunks = [Buffer.from(JSON.stringify({error: 'Request too large'}))];
    finish();
  };
  const res = {
    writeHead(code, h) { statusCode = code; headers = {...headers, ...(h || {})}; },
    setHeader(k, v) { headers[k.toLowerCase()] = v; },
    write(chunk) { chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk))); },
    end(chunk) { if (chunk !== undefined && chunk !== null) this.write(chunk); finish(); }
  };
  try {
    handle(req, res);
    const body = event.isBase64Encoded ? Buffer.from(event.body || '', 'base64') : Buffer.from(event.body || '', 'utf8');
    setImmediate(() => {
      if (destroyed || done) return;
      if (body.length) req.emit('data', body);
      req.emit('end');
    });
  } catch (e) {
    if (!done) resolve({statusCode: 500, headers: {'Content-Type': 'application/json'}, body: JSON.stringify({error: e.message}), isBase64Encoded: false});
  }
});
