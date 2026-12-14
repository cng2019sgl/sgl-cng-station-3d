import * as esbuild from 'esbuild';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const isServe = process.argv.includes('--serve');
const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');

function prepareDistStatic() {
  fs.mkdirSync(distDir, { recursive: true });
  const html = fs
    .readFileSync(path.join(rootDir, 'index.html'), 'utf8')
    .replace(
      '<script type="module" src="/src/main.js"></script>',
      '<link rel="stylesheet" href="./main.css" />\n    <script type="module" src="./main.js"></script>'
    );
  fs.writeFileSync(path.join(distDir, 'index.html'), html);

  const srcAssets = path.join(rootDir, 'public', 'assets');
  const destAssets = path.join(distDir, 'assets');
  if (fs.existsSync(srcAssets)) {
    fs.cpSync(srcAssets, destAssets, { recursive: true });
  }
}

prepareDistStatic();

const buildOptions = {
  entryPoints: [path.join(rootDir, 'src', 'main.js')],
  bundle: true,
  outdir: distDir,
  format: 'esm',
  minify: !isServe,
  sourcemap: isServe,
  loader: { '.css': 'css' },
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.map': 'application/json',
};

if (isServe) {
  const ctx = await esbuild.context(buildOptions);
  await ctx.watch();

  const startPort = Number(process.env.PORT) || 5190;
  const server = http.createServer((req, res) => {
    const reqUrl = (req.url || '/').split('?')[0];
    const relPath = reqUrl === '/' ? 'index.html' : reqUrl.replace(/^\/+/, '');
    const filePath = path.resolve(distDir, relPath);
    if (!filePath.startsWith(distDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });

  function listenOnFreePort(port) {
    server.once('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        listenOnFreePort(port + 1);
      } else {
        throw err;
      }
    });
    server.listen(port, () => {
      console.log(`3D SGL CNG Station server running at http://localhost:${port}`);
    });
  }

  listenOnFreePort(startPort);
} else {
  await esbuild.build(buildOptions);
  console.log('Built production bundle to dist/');
}
