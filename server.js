const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = __dirname;

app.use(express.static(ROOT_DIR, {
  extensions: ['html'],
  redirect: false,
}));

// Serve directory index.html files (e.g. /blog -> /blog/index.html) without redirects
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return next();
  }
  const relPath = decodeURIComponent(req.path).replace(/^\/+/, '');
  const indexPath = path.resolve(ROOT_DIR, relPath, 'index.html');
  if (indexPath.startsWith(ROOT_DIR + path.sep) && fs.existsSync(indexPath) && fs.statSync(indexPath).isFile()) {
    return res.sendFile(indexPath);
  }
  return next();
});

app.use((req, res) => {
  res.status(404).sendFile(path.join(ROOT_DIR, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Bitumen Calculator server listening on http://0.0.0.0:${PORT}`);
});
