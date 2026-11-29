import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, resolve, extname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(root, 'context/correcciones-documento-tp.md');
const outputDir = resolve(root, '.preview');
const output = resolve(outputDir, 'revision-tp.html');
const require = createRequire(import.meta.url);
const katexFromRenderer = createRequire(require.resolve('rehype-katex'));
const katexDir = dirname(katexFromRenderer.resolve('katex'));
const processor = await createMarkdownProcessor({
  syntaxHighlight: false,
  smartypants: false,
  remarkPlugins: [remarkMath],
  rehypePlugins: [[rehypeKatex, { throwOnError: true, strict: 'error' }]],
});

const katexCss = readFileSync(resolve(katexDir, 'katex.min.css'), 'utf8').replace(
  /src:url\(([^)]+\.woff2)\) format\("woff2"\)[^;}]+/g,
  (_, font) => `src:url("data:font/woff2;base64,${readFileSync(resolve(katexDir, font)).toString('base64')}") format("woff2")`,
);
if (/url\((?!["']?data:)/.test(katexCss)) throw new Error('Quedaron fuentes externas sin incluir.');

async function render() {
  const markdown = readFileSync(source, 'utf8').split('## Antecedentes de la revisión')[0].trim();
  let { code } = await processor.render(markdown);
  const images = [...code.matchAll(/<img\b[^>]*\bsrc="([^"]+)"[^>]*>/g)];
  for (const match of images) {
    const original = resolve(dirname(source), match[1]);
    const vector = original.replace(/\.png$/i, '.svg');
    const image = existsSync(vector) ? vector : original;
    if (!relative(root, image) || relative(root, image).startsWith('..')) throw new Error('Imagen fuera del proyecto.');
    const mime = extname(image) === '.svg' ? 'image/svg+xml' : 'image/png';
    const url = `data:${mime};base64,${readFileSync(image).toString('base64')}`;
    code = code.replace(match[0], match[0].replace(match[1], url).replace('<img ', '<img class="diagram" tabindex="0" role="button" title="Ampliar diagrama" '));
  }
  if (code.includes('katex-error')) throw new Error('Error al representar una fórmula.');
  const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Estabilizador de tensión para cuatro Xerox WorkCentre 7655 · Revisión</title>
<link rel="icon" href="data:,">
<style>${katexCss}
:root{font-family:Arial,Helvetica,sans-serif;color:#1e293b;background:#eef2f6;font-size:17px;line-height:1.7;color-scheme:light}
*{box-sizing:border-box}body{margin:0}.toolbar{position:sticky;top:0;z-index:10;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px max(20px,calc((100vw - 1180px)/2));background:#fffffff5;border-bottom:1px solid #dce3eb;backdrop-filter:blur(8px)}
.toolbar strong{font-size:14px;white-space:nowrap}.buttons{display:flex;gap:8px}button,.download{border:1px solid #cbd5e1;border-radius:7px;padding:8px 12px;background:white;color:#1e3a5f;font:600 13px Arial;text-decoration:none;cursor:pointer}
button:hover,.download:hover{background:#eff6ff}main{max-width:1180px;margin:28px auto 64px;padding:42px 54px;background:white;border:1px solid #dce3eb;border-radius:12px;box-shadow:0 4px 20px #0f172a06}
h1{font-size:29px;line-height:1.25;margin:0 0 20px;color:#0f172a}h2{font-size:24px;line-height:1.4;margin:42px 0 18px;padding-top:16px;border-top:1px solid #e2e8f0}h3{font-size:21px;line-height:1.4;margin:32px 0 16px;scroll-margin-top:85px}
p{margin:15px 0}li{margin:7px 0}a{color:#1d4ed8;overflow-wrap:anywhere}code{padding:2px 5px;background:#f1f5f9;border-radius:4px;font-size:.88em}strong{color:#0f172a}
table{width:100%;border-collapse:collapse;margin:24px 0;font-size:.94em}th,td{padding:11px 13px;border:1px solid #dbe3ec;text-align:left;vertical-align:top}th{background:#f1f5f9}tr:nth-child(even){background:#fafbfd}
.diagram{display:block;width:100%;height:auto;margin:28px auto 12px;cursor:zoom-in;border:1px solid #edf1f5;border-radius:6px}.diagram:focus-visible{outline:3px solid #2563eb}.katex{font-size:1.03em}.katex-display{margin:25px 0;padding:14px 8px;overflow-x:auto;overflow-y:hidden;background:#fbfcfe;border:1px solid #edf1f5;border-radius:6px}.katex-display>.katex{text-align:left;min-width:max-content;padding:3px}
.note{max-width:1180px;margin:18px auto -9px;padding:0 5px;font-size:13px;color:#526174}.footer{margin-top:38px;font-size:13px;color:#64748b;border-top:1px solid #e2e8f0;padding-top:16px}
dialog{width:calc(100vw - 36px);max-width:none;height:calc(100vh - 36px);max-height:none;margin:auto;padding:16px;border:1px solid #cbd5e1;border-radius:10px;background:white}dialog::backdrop{background:#0f172a99}.dialog-bar{display:flex;justify-content:space-between;align-items:center;height:40px}.diagram-scroll{height:calc(100% - 52px);overflow:auto;margin-top:12px}.diagram-scroll img{display:block;width:1800px;max-width:none;height:auto;margin:12px auto}.diagram-scroll.fit img{width:100%}
@media(max-width:700px){:root{font-size:16px}.toolbar{padding:10px 12px;align-items:flex-start}.toolbar strong{font-size:12px;padding-top:7px}.buttons{flex-wrap:wrap;justify-content:flex-end}button,.download{padding:7px 9px;font-size:12px}main{margin:16px 10px 32px;padding:24px 18px}.note{padding:0 16px}h1{font-size:24px}h2{font-size:22px}h3{font-size:19px}table{display:block;overflow-x:auto}th,td{min-width:130px}.katex-display{padding:10px 5px}}
@media print{@page{size:A4 landscape;margin:15mm}.toolbar,.note,.footer,dialog{display:none!important}:root{font-size:11pt;background:white}main{max-width:none;border:0;border-radius:0;box-shadow:none;margin:0;padding:0}h2,h3{break-after:avoid}p,li{orphans:3;widows:3}.diagram,table,.katex-display{break-inside:avoid}.katex-display{background:white;border:0;overflow:visible;padding:8px 0}a{color:inherit;text-decoration:none}}
</style></head><body>
<div class="toolbar"><strong>Vista de lectura · Revisión del TP</strong><div class="buttons"><a class="download" href="revision-tp.html" download="revision-tp.html">Guardar HTML</a><button type="button" id="print">Imprimir / PDF</button></div></div>
<p class="note">Fórmulas y diagramas incluidos en este archivo. Hacé clic en un diagrama para ampliarlo.</p>
<main>${code}<p class="footer">Vista generada desde el Markdown del repositorio. Las observaciones anteriores quedan disponibles en el archivo fuente.</p></main>
<dialog id="diagram-dialog"><div class="dialog-bar"><strong id="diagram-title">Diagrama</strong><div class="buttons"><button id="fit" type="button">Ajustar al ancho</button><button id="close" type="button">Cerrar</button></div></div><div class="diagram-scroll"><img id="large-diagram" alt=""></div></dialog>
<script>
const dialog=document.querySelector('#diagram-dialog'),large=document.querySelector('#large-diagram'),scroller=document.querySelector('.diagram-scroll');
function showDiagram(img){large.src=img.src;large.alt=img.alt;document.querySelector('#diagram-title').textContent=img.alt;scroller.classList.remove('fit');document.querySelector('#fit').textContent='Ajustar al ancho';dialog.showModal();scroller.scrollTo(0,0)}
document.querySelectorAll('.diagram').forEach(img=>{img.addEventListener('click',()=>showDiagram(img));img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showDiagram(img)}})});
document.querySelector('#close').onclick=()=>dialog.close();document.querySelector('#fit').onclick=e=>{const fit=scroller.classList.toggle('fit');e.target.textContent=fit?'Tamaño original':'Ajustar al ancho'};document.querySelector('#print').onclick=()=>window.print();
function fitMath(){document.querySelectorAll('.katex-display>.katex').forEach(el=>{el.style.fontSize='';if(innerWidth<700)return;const available=el.parentElement.clientWidth-22,natural=el.scrollWidth;if(natural>available)el.style.fontSize=Math.max(.72,available/natural)*1.03+'em'})}
document.fonts.ready.then(fitMath);addEventListener('resize',fitMath);
</script></body></html>`;
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(output, html);
  return html;
}

const html=await render();
console.log(`Vista creada: ${output} (${Math.round(Buffer.byteLength(html)/1024)} KB).`);
if (process.argv.includes('--serve')) {
  const port=4371;
  createServer(async(req,res)=>{
    if(!['/','/revision-tp.html'].includes(req.url?.split('?')[0])){res.writeHead(404);res.end('No encontrado');return}
    try{const content=await render();res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(content)}catch(error){console.error(error);res.writeHead(500);res.end('No se pudo generar la vista.')}
  }).listen(port,'127.0.0.1',()=>console.log(`Vista local: http://localhost:${port}/revision-tp.html`));
}
