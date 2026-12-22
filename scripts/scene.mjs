import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { deflateSync, inflateSync } from "node:zlib";

const source = process.argv[2];
if (!source) throw new Error('npm run scene -- "xerite.html"');
const out = new URL("../src/scene/", import.meta.url);
const html = readFileSync(source, "utf8");
const scripts = [...html.matchAll(/<script[^>]*>/g)].map((m) => {
  const start = m.index + m[0].length;
  return html.slice(start, html.indexOf("</script>", start));
});
const [, , data, app] = scripts;

function patch(text, list, name) {
  for (const [from, to] of list) {
    const count = text.split(from).length - 1;
    if (count !== 1) throw new Error(`${name}: ${count} uyğunluq: ${from.slice(0, 90)}`);
    text = text.replace(from, () => to);
  }
  return text;
}

const { VERİ, YERLER, VEKTOR, SEHER, PLAN } = new Function(data + ";return { VERİ, YERLER, VEKTOR, SEHER, PLAN };")();
const work = mkdtempSync(join(tmpdir(), "scene-"));
const IMAGE = "data:image/webp;base64,";

function image(url, quality) {
  const bytes = Buffer.from(url.slice(IMAGE.length), "base64");
  if (!quality) return bytes;
  const [from, to] = [join(work, "in.webp"), join(work, "out.webp")];
  writeFileSync(from, bytes);
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", from, "-c:v", "libwebp", "-quality", String(quality), "-compression_level", "6", to]);
  const smaller = readFileSync(to);
  return smaller.length < bytes.length ? smaller : bytes;
}

const packed = (bytes) => {
  try {
    return bytes[0] === 0x78 && inflateSync(bytes).length > 0;
  } catch {
    return false;
  }
};

function pack(name, tree, quality) {
  const chunks = [];
  let at = 0;
  const add = (kind, bytes) => {
    const ref = { $: kind, at, size: bytes.length };
    chunks.push(bytes);
    at += bytes.length;
    return ref;
  };
  const walk = (value, key) => {
    if (typeof value === "string" && value.startsWith(IMAGE)) return add("image", image(value, quality[key]));
    if (typeof value === "string" && value.length > 60 && /^[A-Za-z0-9+/]+=*$/.test(value)) {
      const bytes = Buffer.from(value, "base64");
      return packed(bytes) ? add("zlib", bytes) : add("raw", bytes);
    }
    if (Array.isArray(value)) return value.map((v) => walk(v, key));
    if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, walk(v, k)]));
    return value;
  };
  const head = deflateSync(Buffer.from(JSON.stringify(walk(tree))), { level: 9 });
  const size = Buffer.alloc(4);
  size.writeUInt32LE(head.length);
  const file = new URL(`packs/${name}.bin`, out);
  writeFileSync(file, Buffer.concat([size, head, ...chunks]));
  console.log(name.padEnd(10), Math.round(statSync(file).size / 1024) + " KB");
}

mkdirSync(new URL("packs/", out), { recursive: true });
const { dunya: _dunya, yerDunya: _yerDunya, dunyaOlcu: _dunyaOlcu, ...country } = VERİ;
pack("olke", { VERİ: country, YERLER, VEKTOR, SEHER }, { olke: 74, normal: 72 });
for (const [name, plan] of Object.entries(PLAN)) pack(name, plan, { zemin: 74 });
rmSync(work, { recursive: true });

let arc = "";
for (let i = 0; i <= 60; i++) {
  const t = i / 60;
  arc += (i ? "L" : "M") + (10 + t * 300).toFixed(1) + " " + (30 - Math.sin(((t * 24 - 6) / 12) * Math.PI) * 20).toFixed(1);
}
const body = html.slice(html.indexOf('<div id="qab">') + 14, html.indexOf('<div id="acilis"')).trim();
const markup = patch(
  body,
  [
    ["<h1>Azərbaycan</h1>", '<strong class="ad">Azərbaycan</strong>'],
    ["<header>", '<div class="ust">'],
    ["</header>", "</div>"],
    ['<path id="yolXett" ', `<path d="${arc}" `],
  ],
  "markup",
).replace(/\s*\n\s*/g, "");

const styles = html.slice(html.indexOf("<style>") + 7, html.indexOf("</style>"));
const css = patch(
  styles
    .replace(/@font-face\{[^}]*\}/g, "")
    .replace(/'(Anybody|Familjen Grotesk)',\s*(system-ui,\s*)?sans-serif/g, '"Onest Variable",sans-serif')
    .replace(/(^|[}{\s,])h1\{/g, "$1.ad{")
    .replace(/(^|[}{\s,])header\{/g, "$1.ust{")
    .replace(/,#acilis(?=\{)/g, "")
    .replace(/#acilis[^{}]*\{[^}]*\}/g, ""),
  [
    [":root{", "&{"],
    ["#qab{position:fixed;inset:0}", ""],
    ["touch-action:none;outline:none}", "outline:none}"],
  ],
  "css",
).replace(/html,body\{[^}]*\}/, 'font:500 15px/1.4 "Onest Variable",sans-serif;color:var(--duz);');
writeFileSync(new URL("engine.css", out), `.scene3d {\n${css.split("\n").map((line) => line.trim()).filter(Boolean).join("\n")}\n}\n`);

const FOG =
  "float ax=kuy4(vD.xz*.09+vec2(uVaxt*.004,0.)), ay=kuy4(vD.xz*.35-vec2(uVaxt*.006,uVaxt*.003)); " +
  "diffuseColor=vec4(mix(vec3(.60,.70,.78),vec3(.90,.94,.96),smoothstep(.15,.8,ax*.65+ay*.45)),solğun); " +
  "diffuseColor.rgb*=1.-uYas*.25;";
let code = app.replace(/\/\*[\s\S]*?\*\//g, "");
code = patch(
  code,
  [
    ["'use strict';\n", ""],
    ["const X = UC;\n", ""],
    ["const EKRAN = document.getElementById('sehne');", "const EKRAN = tap('sehne');"],
    ["innerWidth < 760", "kok.clientWidth < 760"],
    ["const baytlar = m => {", "const baytlar = m => { if (typeof m !== 'string') return m.slice();"],
    ["torDünya = torAç(VERİ.yerDunya, VERİ.dunyaOlcu[0], VERİ.dunyaOlcu[1])", "torDünya = { t: new Float32Array(4), en: 2, boy: 2 }"],
    ["const yüklə = new X.TextureLoader();\n", ""],
    [
      "const şəkil = (m, rəngli) => new Promise((ok, no) => yüklə.load(m, t => { if (rəngli) t.colorSpace = X.SRGBColorSpace; t.anisotropy = telefon ? 4 : 8; ok(t); }, undefined, no));",
      "const şəkil = (m, rəngli) => { const t = new X.Texture(m); t.flipY = false; if (rəngli) t.colorSpace = X.SRGBColorSpace; t.anisotropy = telefon ? 4 : 8; t.needsUpdate = true; if (!başladı) toxuma.push(t); return t; };",
    ],
    ["const [rəng, normal, maska, dünya, dərinlik]", "const [rəng, normal, maska, dərinlik]"],
    ["şəkil(VERİ.dunya, true), ", ""],
    ["map: dünya, ", "map: dərinlik, "],
    ["transformed.y=position.y*mix(.4,1.,uQalx);", "transformed.y=.03;"],
    [app.match(/glsl\('(diffuseColor\.a=solğun; float g1=[^']*)'\)/)[1], FOG],
    [
      "torHəndəsə(torDünya, DÜNYA, telefon ? 2 : 1, false)",
      "new X.PlaneGeometry(DÜNYA.en, DÜNYA.boy).rotateX(-Math.PI / 2).translate(DÜNYA.x0 + DÜNYA.en / 2, 0, DÜNYA.z0 + DÜNYA.boy / 2)",
    ],
    ["const torpaq = new X.Mesh(torHəndəsə(", "await nəfəs(); const torpaq = new X.Mesh(torHəndəsə("],
    ["h = EKRAN.parentElement.clientHeight; çəkən", "h = Math.max(120, EKRAN.parentElement.clientHeight - tap('alt').offsetHeight); EKRAN.style.height = h + 'px'; çəkən"],
    ["24 / f * .9)", "24 / f * (n < 1.6 ? .9 : .76))"],
    ["  divarQur();\n", "  await nəfəs(); divarQur(); await nəfəs();\n"],
    ["for (const o of glb.scene.children) MODEL[o.name] = { g: birləşdir(o) };", "for (const o of glb.scene.children) { MODEL[o.name] = { g: birləşdir(o) }; await nəfəs(); }"],
    ["e.className = 'yazi ' + sinif; e.textContent = ad;", "e.className = 'yazi ' + sinif; e.textContent = dil(ad);"],
    ["$('lovheAd').textContent = y.başlıq; $('lovheMetn').textContent = y.mətn;", "$('lovheAd').textContent = dil(y.başlıq); $('lovheMetn').textContent = dil(y.mətn);"],
    ["b.textContent = ad; b.dataset.a = açar;", "b.textContent = dil(ad); b.dataset.a = açar;"],
    ["b.textContent = ad; b.dataset.b = ad;", "b.textContent = dil(ad); b.dataset.b = ad;"],
    ["v ? 'Dayan' : 'Gəzinti'", "dil(v ? 'Dayan' : 'Gəzinti')"],
    ["ŞƏHƏR[mrk] + ' qurulur…' : 'Ölkəyə qayıdırıq…'", "dil('{ad} qurulur…').replace('{ad}', ŞƏHƏR[mrk]) : dil('Ölkəyə qayıdırıq…')"],
    ["ad + ' rayonu'", "dil('{ad} rayonu').replace('{ad}', ad)"],
    ["'Burada: ' +", "dil('Burada:') + ' ' +"],
    ["`${b[1]} mərtəbə${b[2] ? ' (təxmini, xəritədə yazılmayıb)' : ''}.`", "dil(b[2] ? '{n} mərtəbə (təxmini, xəritədə yazılmayıb).' : '{n} mərtəbə.').replace('{n}', b[1])"],
    ["document.querySelector('h1').textContent = mrk ? ŞƏHƏR[mrk] : 'Azərbaycan';", "kok.querySelector('.ad').textContent = mrk ? ŞƏHƏR[mrk] : dil('Azərbaycan');"],
    ["$('kecidMetn').textContent = 'Mərkəz açılmadı. Səhifəni yeniləyib bir də yoxlayın.';", "$('kecidMetn').textContent = dil('Mərkəz açılmadı. Səhifəni yeniləyib bir də yoxlayın.');"],
    ["mərkəzSök(); MƏRKƏZ = PLAN[ş];", "const açılan = await şəhərAç(ş); mərkəzSök(); MƏRKƏZ = açılan;"],
    ["if (o.name.startsWith('m_')) {", "await nəfəs(); if (o.name.startsWith('m_')) {"],
    ["çəkən.compile(səhnə, kamera); kadr(.016);\n  } catch", "await çəkən.compileAsync(səhnə, kamera); if (!canlı) return; kadr(.016);\n  } catch"],
    [
      "requestAnimationFrame(dövr); const dt = Math.min(.1, (t - son) / 1000 || .016); son = t; if (document.hidden || keçir || window.DAYAN) return; kadr(dt);",
      "növbə = 0; if (!canlı || !görünür) return; növbə = requestAnimationFrame(dövr); const dt = Math.max(0, Math.min(.1, (t - son) / 1000 || .016)); son = t; if (keçir) return; kadr(dt);",
    ],
  ],
  "engine",
)
  .replaceAll("X.unzlibSync(baytlar(VERİ.model))", "baytlar(VERİ.model)")
  .replaceAll("X.unzlibSync(baytlar(MƏRKƏZ.model))", "baytlar(MƏRKƏZ.model)")
  .replaceAll("X.unzlibSync(baytlar(m))", "baytlar(m)")
  .replaceAll("document.getElementById(", "tap(")
  .replaceAll("document.querySelectorAll(", "kok.querySelectorAll(");
code = code.slice(0, code.indexOf("async function başla()"));

const START = `
async function başla() {
  await torpaqQur(); await nəfəs(); await modelləriAç(); await nəfəs(); abidələriQur(); await nəfəs();
  for (let i = 0; i < 9; i++) səp(MODEL['bina' + i], YERLER.bina[i], binaDəst, 1, true);
  await nəfəs();
  səp(MODEL.agac0, YERLER.agac[0], meşəDəst, telefon ? .6 : 1, !telefon); await nəfəs(); səp(MODEL.agac1, YERLER.agac[1], meşəDəst, telefon ? .5 : 1, !telefon); await nəfəs();
  havaQur(); bəstəQur(); ölç(); yazılarıQur(); saatYaz(); başladı = true; await nəfəs();
  if (!canlı) return;
  const b = ölkəBax(); idarə.target.copy(b.m); kamera.position.setFromSpherical(new X.Spherical(b.uz, b.qt, b.az)).add(b.m); kamera.lookAt(b.m); kamera.updateMatrixWorld(); seçimiGöstər();
  göyüHesabla(); səhnə.environment = null;
  const isti = new X.WebGLRenderTarget(8, 8), kölgəMat = new X.MeshDepthMaterial(), kölgəSəhnə = new X.Scene(), kub = new X.BoxGeometry(.01, .01, .01);
  kölgəSəhnə.add(new X.Mesh(kub, kölgəMat), new X.InstancedMesh(kub, kölgəMat, 1));
  mühitçi.compileCubemapShader();
  await Promise.all([çəkən.compileAsync(mühitSəhnə, kamera), çəkən.compileAsync(kölgəSəhnə, kamera)]); if (!canlı) return;
  mühitYenilə(); mühitSaat = hal.saat; mühit.hv = hal.yaş + hal.qar * 2; await nəfəs();
  await çəkən.compileAsync(səhnə, kamera); if (!canlı) return;
  for (const t of toxuma) { çəkən.initTexture(t); await nəfəs(); if (!canlı) return; }
  isti.dispose(); kub.dispose(); kölgəMat.dispose();
  kadr(.016); izləyən.observe(EKRAN.parentElement); davam();
}
function davam() { if (canlı && görünür && başladı && !növbə) { son = performance.now(); növbə = requestAnimationFrame(dövr); } }
EKRAN.style.touchAction = 'pan-y';
const təkər = e => { if (!tam && !e.ctrlKey && !e.metaKey) e.stopPropagation(); };
kok.addEventListener('wheel', təkər, { capture: true, passive: true });
const izləyən = new ResizeObserver(ölç);
const hazır = başla();
return {
  hazır,
  göstər(v) { görünür = v; davam(); },
  böyüt(k) { sonToxunuş = performance.now(); const s = dayaq(kamera.position.clone().sub(idarə.target)); uç(idarə.target.clone(), sıx(s.radius * k, idarə.minDistance, idarə.maxDistance), s.theta, s.phi, .35); },
  genişlət(v) { tam = v; EKRAN.style.touchAction = v ? 'none' : 'pan-y'; },
  bağla() {
    canlı = false; cancelAnimationFrame(növbə); izləyən.disconnect(); idarə.dispose(); kok.removeEventListener('wheel', təkər, { capture: true });
    səhnə.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); for (const m of [o.material].flat()) if (m) { if (m.map) m.map.dispose(); m.dispose(); } });
    for (const t of toxuma) t.dispose(); if (mühit) mühit.dispose(); mühitçi.dispose(); if (bəstə) bəstə.dispose(); çəkən.dispose(); çəkən.forceContextLoss(); kok.replaceChildren();
  }
};`;
code += START;

const names = [...new Set([...code.matchAll(/\bX\.([A-Za-z_0-9]+)/g)].map((m) => m[1]))].sort();
const addons = {
  GLTFLoader: "loaders/GLTFLoader.js",
  MapControls: "controls/MapControls.js",
  EffectComposer: "postprocessing/EffectComposer.js",
  RenderPass: "postprocessing/RenderPass.js",
  UnrealBloomPass: "postprocessing/UnrealBloomPass.js",
  OutputPass: "postprocessing/OutputPass.js",
};
code = code.replace(/\bX\./g, "").replace(/^\s*\n/gm, "");
writeFileSync(
  new URL("engine.js", out),
  `import { ${names.filter((n) => !addons[n]).join(", ")} } from "three";
${Object.entries(addons).map(([n, path]) => `import { ${n} } from "three/addons/${path}";`).join("\n")}

const İSKELET = ${JSON.stringify(markup)};
const nəfəs = () => new Promise(ok => setTimeout(ok));

export function mountScene(kok, { VERİ, YERLER, VEKTOR, SEHER }, şəhərAç, dil) {
kok.innerHTML = İSKELET;
const tap = i => kok.querySelector('#' + i), toxuma = [];
let canlı = true, görünür = true, tam = false, növbə = 0;
const gəzən = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT);
while (gəzən.nextNode()) { const m = gəzən.currentNode.data.trim(); if (m) gəzən.currentNode.data = dil(m); }
for (const e of kok.querySelectorAll('[aria-label],[title]')) for (const a of ['aria-label', 'title']) if (e.hasAttribute(a)) e.setAttribute(a, dil(e.getAttribute(a)));
${code}
}
`,
);
console.log("engine", Math.round(statSync(new URL("engine.js", out)).size / 1024) + " KB");
