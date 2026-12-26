// Builds the static site: index.html (inlines base CSS + pixel theme, generator, vanilla metadata, recipe data, vanilla-extra data, app)
// plus a content-hashed atlas file under assets/ that the page loads asynchronously after first paint.
// Optional CLI arg: output path relative to the project root, e.g. `node site-dev/build.mjs index.html`.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const WRAP = path.join(ROOT, 'tools', 'wrapgen');
const OUT_DIR = path.join(ROOT, 'site');

const css = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8');
const pixelCss = fs.readFileSync(path.join(__dirname, 'pixel-theme.css'), 'utf8');
const gen = fs.readFileSync(path.join(__dirname, 'gen.js'), 'utf8');
const vanilla = fs.readFileSync(path.join(__dirname, 'vanilla-data.js'), 'utf8');
const atlasBytes = fs.readFileSync(path.join(__dirname, 'vanilla-atlas.webp'));
const atlasHash = crypto.createHash('sha256').update(atlasBytes).digest('hex').slice(0, 12);
const atlasFileName = 'vanilla-atlas.' + atlasHash + '.webp';
const atlasRel = 'assets/' + atlasFileName;
const vanillaRecipes = fs.readFileSync(path.join(__dirname, 'vanilla-recipes.js'), 'utf8');
const vanillaExtra = fs.readFileSync(path.join(__dirname, 'vanilla-extra.js'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
const wrapper = {
  gradlew: fs.readFileSync(path.join(WRAP, 'gradlew'), 'utf8'),
  gradlewBat: fs.readFileSync(path.join(WRAP, 'gradlew.bat'), 'utf8'),
  jar: fs.readFileSync(path.join(WRAP, 'gradle', 'wrapper', 'gradle-wrapper.jar')).toString('base64'),
};

function safeInline(js) {
  return js.replace(/<\/script/gi, '<\\/script');
}

const FAVICON = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">' +
  '<rect width="16" height="5" fill="#67c93f"/><rect width="16" height="2" fill="#8be25d"/><rect y="4" width="16" height="2" fill="#3f8c27"/>' +
  '<rect y="6" width="16" height="10" fill="#7a5233"/><rect y="6" width="16" height="1" fill="#5b3a22"/>' +
  '<rect x="2" y="8" width="3" height="2" fill="#6b4429"/><rect x="9" y="9" width="4" height="2" fill="#8c6140"/></svg>');

const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Minecraft Mod Creator · Fabric 26.4 模组工程生成器</title>
<meta name="description" content="纯前端 Minecraft Java 26.4 + Fabric 模组工程生成器：可视化配置物品、方块、配方、自定义合成台、生物、仪式、容器、红石、作物、祭坛、Mixin、原版生物 / 配方 / 战利品箱改造与方块自然生成，一键导出含 Gradle Wrapper 的完整模组工程 ZIP。">
<meta name="theme-color" content="#241d16">
<link rel="icon" href="${FAVICON}">
<style>
${css}
</style>
<style id="pixel-theme">
${pixelCss}
</style>
</head>
<body>
<div id="app"></div>
<noscript><p style="padding:24px;color:#e9edf2">Minecraft Mod Creator 需要启用 JavaScript 才能运行。</p></noscript>
<script>window.__WRAPPER__ = ${safeInline(JSON.stringify(wrapper))};</script>
<script>window.VANILLA_ATLAS_URL = ${safeInline(JSON.stringify(atlasRel))};</script>
<script>
${safeInline(gen)}
</script>
<script>
${safeInline(vanilla)}
</script>
<script>
${safeInline(vanillaRecipes)}
</script>
<script>
${safeInline(vanillaExtra)}
</script>
<script>
${safeInline(app)}
</script>
</body>
</html>
`;

const outFile = process.argv[2] ? path.resolve(ROOT, process.argv[2]) : path.join(OUT_DIR, 'index.html');
const assetsDir = path.join(path.dirname(outFile), 'assets');
fs.mkdirSync(assetsDir, { recursive: true });
for (const name of fs.readdirSync(assetsDir)) {
  if (/^vanilla-atlas\.[0-9a-f]+\.(?:webp|png)$/.test(name) && name !== atlasFileName) {
    fs.rmSync(path.join(assetsDir, name), { force: true });
  }
}
fs.writeFileSync(path.join(assetsDir, atlasFileName), atlasBytes);
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, html, 'utf8');
console.log('Built ' + outFile + ' (' + (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1) + ' KB, pixel theme ' + (Buffer.byteLength(pixelCss, 'utf8') / 1024).toFixed(1) + ' KB) + ' + atlasRel + ' (' + (atlasBytes.length / 1024).toFixed(1) + ' KB)');
