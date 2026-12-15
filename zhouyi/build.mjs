// 构建：把模板 + 样式 + 历法库 + 卦爻数据 + 核心计算 + 界面层 合成单文件 index.html
// 用法：node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(here, 'src');
const rd = (p) => fs.readFileSync(p, 'utf8');

const template = rd(path.join(src, 'template.html'));
const css = rd(path.join(src, 'app.css'));
const lunar = rd(path.join(src, 'lunar.js'));
const core = rd(path.join(src, 'core.js'));
const app = rd(path.join(src, 'app.js'));
const hexagrams = rd(path.join(src, 'data', 'hexagrams.json'));
const shiyi = rd(path.join(src, 'data', 'shiyi.json'));
const plain = rd(path.join(src, 'data', 'plain.json'));

const dataBlock = 'window.HEXAGRAMS = ' + hexagrams.trim() + ';\nwindow.SHIYI = ' + shiyi.trim() + ';\nwindow.PLAIN = ' + plain.trim() + ';';

const safe = (s) => s.replace(/<\/script/gi, '<\\/script');

let html = template
  .replace('/*__CSS__*/', () => css)
  .replace('/*__LUNAR__*/', () => safe(lunar))
  .replace('/*__DATA__*/', () => safe(dataBlock))
  .replace('/*__CORE__*/', () => safe(core))
  .replace('/*__APP__*/', () => safe(app));

const out = path.join(here, 'index.html');
fs.writeFileSync(out, html, 'utf8');
console.log('built', out, Buffer.byteLength(html, 'utf8'), 'bytes');
