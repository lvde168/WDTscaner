import { mkdir, readFile, rm, writeFile, copyFile } from 'node:fs/promises';
import path from 'node:path';
import { build } from 'esbuild';

const rootDir = process.cwd();
const entry = path.join(rootDir, 'client/src/compat-entry.tsx');
const publicDir = path.join(rootDir, 'public');

async function buildCompatApp(outdir, basePath) {
  await rm(outdir, { recursive: true, force: true });
  await mkdir(path.join(outdir, 'assets'), { recursive: true });

  const result = await build({
    entryPoints: [entry],
    outdir: path.join(outdir, 'assets'),
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: ['es2015'],
    jsx: 'automatic',
    minify: true,
    splitting: false,
    metafile: true,
    entryNames: 'app-compat',
    assetNames: 'asset-[name]-[hash]',
    loader: {
      '.svg': 'file',
      '.png': 'file',
      '.jpg': 'file',
      '.jpeg': 'file',
      '.webp': 'file',
    },
    alias: {
      '@client': path.join(rootDir, 'client/src'),
      '@shared': path.join(rootDir, 'shared'),
      '@server': path.join(rootDir, 'server/src'),
    },
    define: {
      'process.env.NODE_ENV': JSON.stringify('production'),
      'import.meta.env.BASE_URL': JSON.stringify(basePath),
    },
    logLevel: 'info',
  });

  const outputs = Object.keys(result.metafile.outputs);
  const scriptOutput = outputs.find((file) => file.endsWith('.js') && file.includes('app-compat'));
  const cssOutput = outputs.find((file) => file.endsWith('.css'));

  if (!scriptOutput || !cssOutput) {
    throw new Error(`Compat build outputs missing for ${basePath}`);
  }

  const scriptName = path.basename(scriptOutput);
  const cssName = path.basename(cssOutput);
  const titleSuffix = basePath === '/' ? 'Compatibility Mode' : 'Compatibility Mode PDA';

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="theme-color" content="#0c56c4" />
    <title>Warehouse PDA Scanner ${titleSuffix}</title>
    <link rel="icon" type="image/svg+xml" href="./favicon.svg" />
    <link rel="icon" type="image/png" sizes="192x192" href="./icon-192.png" />
    <link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png" />
    <link rel="manifest" href="./manifest.webmanifest?v=20260415-icon" />
    <link rel="stylesheet" href="./assets/${cssName}" />
  </head>
  <body>
    <div id="root"></div>
    <script src="./assets/${scriptName}"></script>
  </body>
</html>
`;

  await writeFile(path.join(outdir, 'index.html'), html, 'utf8');

  const manifestRaw = await readFile(path.join(publicDir, 'manifest.webmanifest'), 'utf8');
  const manifest = JSON.parse(manifestRaw);
  manifest.id = './';
  manifest.scope = './';
  manifest.start_url = './';

  await writeFile(path.join(outdir, 'manifest.webmanifest'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  const publicFiles = [
    'favicon.svg',
    'icons.svg',
    'icon-192.png',
    'icon-512.png',
    'maskable-icon-512.png',
    'apple-touch-icon.png',
  ];

  await Promise.all(publicFiles.map((file) => copyFile(path.join(publicDir, file), path.join(outdir, file))));
}

await buildCompatApp(path.join(rootDir, 'dist-compat'), '/');
await buildCompatApp(path.join(rootDir, 'dist-compat-pda'), '/pda/');
