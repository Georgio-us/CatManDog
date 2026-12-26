import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = resolve(root, '.storefront-build');
const template = await readFile(resolve(root, 'index.html'), 'utf8');
const entryScript = /(<script type="module" src=")\/app\.js(?:\?[^"]*)?("><\/script>)/u;
if (!entryScript.test(template)) throw new Error('Storefront entry script is missing from index.html');

const result = await build({
  absWorkingDir: root,
  entryPoints: ['app.js'],
  bundle: true,
  splitting: true,
  chunkNames: '[name]-[hash]',
  format: 'esm',
  charset: 'utf8',
  minify: true,
  entryNames: '[name]-[hash]',
  outdir: resolve(output, 'assets'),
  write: false,
  plugins: [{
    name: 'collapse-storefront-import-versions',
    setup(builder) {
      builder.onResolve({ filter: /^\.\.?\/.*\.js\?v=[\w.-]+$/ }, ({ path, resolveDir }) => {
        const filename = path.split('?')[0];
        // The main app mutates its catalog snapshot after hydrating from the API.
        // Keep existing independent data.js instances until those callers share a snapshot explicitly.
        if (basename(filename) === 'data.js') return;
        return { path: resolve(resolveDir, filename) };
      });
    }
  }]
});

const files = result.outputFiles;
const entry = files.find(file => basename(file.path).startsWith('app-'));
const english = files.find(file => basename(file.path).startsWith('english-'));
if (!entry || !english) throw new Error('Missing storefront entry or English dictionary');
await mkdir(resolve(output, 'assets'), { recursive: true });
for (const file of files) {
  await writeFile(file.path, file.contents);
  console.log(`Storefront: ${basename(file.path)} (${file.contents.length} bytes)`);
}
const html = template.replace(entryScript,
  (_match, open, close) => `${open}/storefront-build/${basename(entry.path)}${close}`);
await writeFile(resolve(output, 'index.html'), html.replace('</head>',
  `<!--preload-en:/storefront-build/${basename(english.path)}--></head>`));
