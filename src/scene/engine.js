import { ACESFilmicToneMapping, AdditiveBlending, BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, DataTexture, DirectionalLight, DoubleSide, Float32BufferAttribute, Group, HalfFloatType, HemisphereLight, InstancedMesh, Line, LineBasicMaterial, LineSegments, Matrix3, Matrix4, Mesh, MeshBasicMaterial, MeshDepthMaterial, MeshStandardMaterial, PCFShadowMap, PMREMGenerator, PerspectiveCamera, PlaneGeometry, Points, PointsMaterial, Quaternion, Raycaster, SRGBColorSpace, Scene, ShaderMaterial, SphereGeometry, Spherical, Texture, Vector2, Vector3, Vector4, WebGLRenderTarget, WebGLRenderer } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MapControls } from "three/addons/controls/MapControls.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const İSKELET = "<canvas id=\"sehne\" tabindex=\"0\" aria-label=\"Azərbaycanın 3D xəritəsi. Bir barmaqla sürüşdürün, iki barmaqla böyüdün və fırladın.\"></canvas><div id=\"yazilar\"></div><div class=\"ust\"><div><strong class=\"ad\">Azərbaycan</strong><a id=\"menbe\" href=\"https://www.openstreetmap.org/copyright\" target=\"_blank\" rel=\"noopener\" hidden>© OpenStreetMap iştirakçıları</a></div><button id=\"gez\" aria-pressed=\"false\"><svg viewBox=\"0 0 16 16\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M3 1.5v13l11-6.5z\"/></svg><span>Gəzinti</span></button></div><div id=\"alt\"><section id=\"lovhe\" hidden aria-live=\"polite\"><h2 id=\"lovheAd\"></h2><p id=\"lovheMetn\"></p><button id=\"kec\" hidden>Real küçələrə keç</button><button id=\"bagla\" aria-label=\"Bağla\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 16 16\" stroke=\"currentColor\" stroke-width=\"2.2\" aria-hidden=\"true\"><path d=\"M2 2l12 12M14 2L2 14\"/></svg></button></section><div id=\"siyahi\" hidden></div><nav id=\"yerler\" aria-label=\"Yerlər\"></nav><div id=\"vaxtSira\"><output id=\"saat\" for=\"vaxt\">16:42</output><div id=\"sema\"><svg viewBox=\"0 0 320 60\" preserveAspectRatio=\"none\" aria-hidden=\"true\"><defs><linearGradient id=\"gd\"><stop offset=\"0\" stop-color=\"#1b3553\"/><stop offset=\".22\" stop-color=\"#4b4f74\"/><stop offset=\".27\" stop-color=\"#e88f5e\"/><stop offset=\".36\" stop-color=\"#8fc3dd\"/><stop offset=\".5\" stop-color=\"#a9dcee\"/><stop offset=\".64\" stop-color=\"#8fc3dd\"/><stop offset=\".74\" stop-color=\"#e8794f\"/><stop offset=\".80\" stop-color=\"#4b4f74\"/><stop offset=\"1\" stop-color=\"#1b3553\"/></linearGradient></defs><path d=\"M10.0 50.0L15.0 49.9L20.0 49.6L25.0 49.0L30.0 48.3L35.0 47.3L40.0 46.2L45.0 44.9L50.0 43.4L55.0 41.8L60.0 40.0L65.0 38.1L70.0 36.2L75.0 34.2L80.0 32.1L85.0 30.0L90.0 27.9L95.0 25.8L100.0 23.8L105.0 21.9L110.0 20.0L115.0 18.2L120.0 16.6L125.0 15.1L130.0 13.8L135.0 12.7L140.0 11.7L145.0 11.0L150.0 10.4L155.0 10.1L160.0 10.0L165.0 10.1L170.0 10.4L175.0 11.0L180.0 11.7L185.0 12.7L190.0 13.8L195.0 15.1L200.0 16.6L205.0 18.2L210.0 20.0L215.0 21.9L220.0 23.8L225.0 25.8L230.0 27.9L235.0 30.0L240.0 32.1L245.0 34.2L250.0 36.2L255.0 38.1L260.0 40.0L265.0 41.8L270.0 43.4L275.0 44.9L280.0 46.2L285.0 47.3L290.0 48.3L295.0 49.0L300.0 49.6L305.0 49.9L310.0 50.0\" fill=\"none\" stroke=\"url(#gd)\" stroke-width=\"4\" vector-effect=\"non-scaling-stroke\" stroke-linecap=\"round\"/><path d=\"M10 30H310\" stroke=\"#2c5a64\" stroke-width=\"1\" vector-effect=\"non-scaling-stroke\"/></svg><svg id=\"gunes\" viewBox=\"-11 -11 22 22\" aria-hidden=\"true\"><g id=\"gunDisk\"><circle r=\"8.5\" fill=\"#ffc845\"/></g><g id=\"ayDisk\"><circle r=\"8\" fill=\"#e6eef5\"/><circle r=\"6.8\" cx=\"3.8\" cy=\"-1.8\" fill=\"#0d2b33\"/></g></svg><input id=\"vaxt\" type=\"range\" min=\"0\" max=\"24\" step=\"0.05\" value=\"16.7\" aria-label=\"Günün vaxtı\"></div><button class=\"duyme\" id=\"axin\" aria-pressed=\"false\" aria-label=\"Vaxt özü axsın\" title=\"Vaxt özü axsın\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 12a8 8 0 1 1-2.6-5.9M20 3v4h-4M12 8v4.4l2.8 1.8\"/></svg></button><div id=\"hava\" role=\"group\" aria-label=\"Hava\"><button class=\"duyme\" data-hava=\"aciq\" aria-pressed=\"true\" aria-label=\"Açıq hava\" title=\"Açıq hava\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4\"/></svg></button><button class=\"duyme\" data-hava=\"yagis\" aria-pressed=\"false\" aria-label=\"Yağış\" title=\"Yağış\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 14a4 4 0 0 1 .5-8 5 5 0 0 1 9.4 1.4A3.4 3.4 0 0 1 17 14zM8 17.5 7 20M12.5 17.5l-1 2.500M17 17.500 16 20\"/></svg></button><button class=\"duyme\" data-hava=\"qar\" aria-pressed=\"false\" aria-label=\"Qar\" title=\"Qar\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"><path d=\"M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500\"/></svg></button></div></div></div><div id=\"kecid\" role=\"status\"><span id=\"kecidMetn\"></span></div>";
const nəfəs = () => new Promise(ok => setTimeout(ok));

export function mountScene(kok, { VERİ, YERLER, VEKTOR, SEHER }, şəhərAç, dil) {
kok.innerHTML = İSKELET;
const tap = i => kok.querySelector('#' + i), toxuma = [];
let canlı = true, görünür = true, tam = false, növbə = 0;
const gəzən = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT);
while (gəzən.nextNode()) { const m = gəzən.currentNode.data.trim(); if (m) gəzən.currentNode.data = dil(m); }
for (const e of kok.querySelectorAll('[aria-label],[title]')) for (const a of ['aria-label', 'title']) if (e.hasAttribute(a)) e.setAttribute(a, dil(e.getAttribute(a)));
const ŞƏHƏR = { baki: 'Bakı', gence: 'Gəncə', sumqayit: 'Sumqayıt', naxcivan: 'Naxçıvan', seki: 'Şəki', susa: 'Şuşa' };
const EKRAN = tap('sehne');
const telefon = matchMedia('(pointer:coarse)').matches || kok.clientWidth < 760;
const sakit = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sıx = (x, a, b) => Math.min(b, Math.max(a, x));
const keç = (a, b, t) => a + (b - a) * t;
const yumşaq = (a, b, x) => { const t = sıx((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const baytlar = m => { if (typeof m !== 'string') return m.slice(); const s = atob(m), n = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) n[i] = s.charCodeAt(i); return n; };
const yer = (uz, en) => [(uz - 47.7) * 8.503, -(en - 40.2) * 11.09];
const ÖLKƏ = { x0: -25.509, z0: -19.4075, en: 51.443, boy: 40.146 };
const DÜNYA = { x0: -68.8743, z0: -93.1560, en: 137.7486, boy: 151.9330 };
function torAç(m, en, boy) {
  const b = baytlar(m), n = en * boy, t = new Float32Array(n);
  for (let j = 0, i = 0; j < boy; j++) { let q = 0; for (let k = 0; k < en; k++, i++) { q = (q + b[i] * 256 + b[n + i]) & 65535; t[i] = q / 10000 - 1; } }
  return { t, en, boy };
}
const torÖlkə = torAç(VERİ.yerOlke, 1040, 812), torDünya = { t: new Float32Array(4), en: 2, boy: 2 };
function oxu(tor, ç, x, z) {
  const a = sıx((x - ç.x0) / ç.en * tor.en - .5, 0, tor.en - 1.001), b = sıx((z - ç.z0) / ç.boy * tor.boy - .5, 0, tor.boy - 1.001);
  const i = a | 0, j = b | 0, f = a - i, g = b - j, k = j * tor.en + i, t = tor.t;
  return (t[k] * (1 - f) + t[k + 1] * f) * (1 - g) + (t[k + tor.en] * (1 - f) + t[k + tor.en + 1] * f) * g;
}
const hündürlük = (x, z) => { if (hal.mrk) return oxu(torMrk, MRK, x, z); const h = oxu(torÖlkə, ÖLKƏ, x, z); return h > .02 ? h : Math.max(0, oxu(torDünya, DÜNYA, x, z)); };
const çəkən = new WebGLRenderer({ canvas: EKRAN, antialias: true, powerPreference: 'high-performance' });
let sıxlıq = Math.min(devicePixelRatio || 1, telefon ? 2 : 1.75);
çəkən.setPixelRatio(sıxlıq);
çəkən.toneMapping = ACESFilmicToneMapping;
çəkən.shadowMap.enabled = true; çəkən.shadowMap.type = PCFShadowMap; çəkən.shadowMap.autoUpdate = false;
const səhnə = new Scene(), kamera = new PerspectiveCamera(38, 1, .1, 400);
const günəş = new DirectionalLight(0xffffff, 3), səma = new HemisphereLight(0xbfd8ff, 0x8a7a60, 1);
günəş.castShadow = true; günəş.shadow.mapSize.set(2048, 2048); günəş.shadow.bias = -.0006; günəş.shadow.normalBias = .02;
səhnə.add(günəş, günəş.target, səma);
const D = {
  vaxt: { value: 0 }, gecə: { value: 0 }, qar: { value: 0 }, yaş: { value: 0 }, qalx: { value: 1 }, boy: { value: 1 }, bulud: { value: .5 },
  hava: { value: new Color(0xcfe0ea) }, zenit: { value: new Color(0x5d94c4) }, günYön: { value: new Vector3(0, 1, 0) }, günRəng: { value: new Color(1, 1, 1) }, saat: { value: 12 }, sis: { value: 0 }, nüvə: { value: new Vector4(-12.3, -7, 23.2, 14.6) }, böyük: { value: new Vector4(-26, -19, 46, 39) }, sisM: { value: new Vector2(-1, .5) }, fonTip: { value: 0 }
};
const KÜY = `
float qarış(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float küy(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(qarış(i),qarış(i+vec2(1,0)),f.x),mix(qarış(i+vec2(0,1)),qarış(i+vec2(1,1)),f.x),f.y);}
float küy4(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*küy(p);p=p*2.03+17.;a*=.5;}return s;}
float buludKölgə(vec2 p,float t,float ç){return smoothstep(1.02-ç*.62,1.18-ç*.62,küy4(p*.16+vec2(t*.012,t*.004))+.22);}
`.replace(/[ışüəöçğ]/g, h => ({ ı: 'i', ş: 's', ü: 'u', ə: 'e', ö: 'o', ç: 'c', ğ: 'g' })[h]);
const glsl = s => s.replace(/[ışüəöçğÜƏÖÇŞĞİ]/g, h => ({ ı: 'i', ş: 's', ü: 'u', ə: 'e', ö: 'o', ç: 'c', ğ: 'g', Ü: 'U', Ə: 'E', Ö: 'O', Ç: 'C', Ş: 'S', Ğ: 'G', İ: 'I' })[h]);
const ortaq = () => ({ uVaxt: D.vaxt, uGece: D.gecə, uQar: D.qar, uYas: D.yaş, uQalx: D.qalx, uBoy: D.boy, uBulud: D.bulud, uSaat: D.saat, uHava: D.hava, uSis: D.sis, uNuve: D.nüvə, uBoyuk: D.böyük, uSisM: D.sisM, uFon: D.fonTip });
const ortaqBəyan = 'uniform float uVaxt,uGece,uQar,uYas,uQalx,uBoy,uBulud,uSaat,uSis,uFon;uniform vec3 uHava;uniform vec4 uNuve,uBoyuk;uniform vec2 uSisM;\n';
const SİS = 'vec3 sisle(vec3 c,vec3 p){float r=length((p.xz-uSisM)*vec2(.92,1.12));float f=max(smoothstep(11.5,18.5,r),1.-exp(-distance(p,cameraPosition)*.0035));return mix(c,uHava,f*uSis);}\n';
const şəkil = (m, rəngli) => { const t = new Texture(m); t.flipY = false; if (rəngli) t.colorSpace = SRGBColorSpace; t.anisotropy = telefon ? 4 : 8; t.needsUpdate = true; if (!başladı) toxuma.push(t); return t; };
const səmaMat = new ShaderMaterial({
  side: BackSide, depthWrite: false, depthTest: false, uniforms: { uHava: D.hava, uZenit: D.zenit, uYon: D.günYön, uRenq: D.günRəng, uGece: D.gecə, uTon: { value: 1 } },
  vertexShader: 'varying vec3 vY;void main(){vY=position;gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);gl_Position.z=gl_Position.w*.9999;}',
  fragmentShader: `varying vec3 vY;uniform vec3 uHava,uZenit,uYon,uRenq;uniform float uGece;${KÜY}
  void main(){vec3 d=normalize(vY);float h=max(d.y,0.);vec3 c=mix(uHava,uZenit,pow(smoothstep(0.,.75,h),.6));float s=max(dot(d,uYon),0.);
  c+=uRenq*(pow(s,900.)*14.+pow(s,24.)*.22+pow(s,5.)*.07)*(1.-uGece*.7);
  vec2 q=d.xz/(d.y+.35)*70.;float u=qaris(floor(q));c+=step(.988,u)*smoothstep(.45,.0,length(fract(q)-.5))*uGece*smoothstep(.03,.3,h)*.9;
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`
});
const səmaKürə = new Mesh(new SphereGeometry(10, 32, 24), səmaMat); səmaKürə.renderOrder = -10; səmaKürə.frustumCulled = false; səhnə.add(səmaKürə);
const mühitSəhnə = new Scene(); mühitSəhnə.add(new Mesh(səmaKürə.geometry, səmaMat));
const mühitçi = new PMREMGenerator(çəkən); let mühit = null, mühitSaat = -9;
function mühitYenilə() { const y = mühitçi.fromScene(mühitSəhnə, .02, .1, 50); səhnə.environment = y.texture; if (mühit) mühit.dispose(); mühit = y; }
let torpaqMat, dünyaMat, sərhədXətt;
function torHəndəsə(tor, ç, addım, yalnızDolu) {
  const n = Math.ceil(tor.en / addım), m = Math.ceil(tor.boy / addım), p = new Float32Array(n * m * 3), uv = new Float32Array(n * m * 2), nr = new Float32Array(n * m * 3), ü = [];
  const dx = ç.en / tor.en, dz = ç.boy / tor.boy, h = (i, j) => { const v = tor.t[sıx(j, 0, tor.boy - 1) * tor.en + sıx(i, 0, tor.en - 1)]; return yalnızDolu ? Math.max(v, .05) : v; };
  for (let j = 0, k = 0; j < m; j++) for (let i = 0; i < n; i++, k++) {
    const a = Math.min(i * addım, tor.en - 1), b = Math.min(j * addım, tor.boy - 1);
    p[k * 3] = ç.x0 + (a + .5) * dx; p[k * 3 + 1] = h(a, b); p[k * 3 + 2] = ç.z0 + (b + .5) * dz;
    uv[k * 2] = (a + .5) / tor.en; uv[k * 2 + 1] = 1 - (b + .5) / tor.boy;
    const gx = (h(a + addım, b) - h(a - addım, b)) / (2 * addım * dx), gz = (h(a, b + addım) - h(a, b - addım)) / (2 * addım * dz), l = Math.hypot(gx, 1, gz);
    nr[k * 3] = -gx / l; nr[k * 3 + 1] = 1 / l; nr[k * 3 + 2] = -gz / l;
    if (i < n - 1 && j < m - 1) {
      if (yalnızDolu) { const e = Math.min(a + addım, tor.en - 1), f = Math.min(b + addım, tor.boy - 1); if (tor.t[b * tor.en + a] <= 0 && tor.t[b * tor.en + e] <= 0 && tor.t[f * tor.en + a] <= 0 && tor.t[f * tor.en + e] <= 0) continue; }
      ü.push(k, k + n, k + 1, k + 1, k + n, k + n + 1);
    }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('uv', new BufferAttribute(uv, 2)); g.setAttribute('normal', new BufferAttribute(nr, 3)); g.setIndex(ü); return g;
}
async function torpaqQur() {
  const [rəng, normal, maska, dərinlik] = await Promise.all([şəkil(VERİ.olke, true), şəkil(VERİ.normal), şəkil(VERİ.maska), şəkil(VERİ.derinlik)]);
  torpaqMat = new MeshStandardMaterial({ map: rəng, roughness: .95, envMapIntensity: .55, alphaToCoverage: true });
  torpaqMat.onBeforeCompile = s => {
    Object.assign(s.uniforms, ortaq(), { uNormalX: { value: normal }, uMaska: { value: maska } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vD;uniform float uQalx;').replace('#include <begin_vertex>', 'vec3 transformed=position;vD=position;transformed.y=mix(.05,position.y,uQalx);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vD;uniform sampler2D uNormalX,uMaska;float qSu,qKobud;vec3 qIsiq;\n' + ortaqBəyan + KÜY)
      .replace('#include <map_fragment>', glsl(`
        vec3 ms=texture2D(uMaska,vMapUv).rgb; float kənar=(ms.r-.5)*.48; float kw=max(fwidth(kənar),1e-4); if(kənar<-kw) discard;
        #include <map_fragment>
        float uzaq=length(vViewPosition), yaxın=1.-smoothstep(4.,22.,uzaq);
        float d1=kuy4(vD.xz*9.), d2=kuy(vD.xz*85.), d3=kuy(vD.xz*260.);
        diffuseColor.rgb*=1.+(d1-.47)*.42*(.35+.65*yaxın)+((d2-.5)*.26+(d3-.5)*.22)*yaxın;
        qSu=smoothstep(.45,.75,ms.g); qKobud=.96; qIsiq=vec3(0.);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.095,.125)*(.8+.5*kuy(vD.xz*14.+uVaxt*.25)),qSu*.85);
        qKobud=mix(qKobud,.13,qSu);
        float qarX=uQar*smoothstep(.12,.55,d1*.55+vD.y*.33+.25)*(1.-qSu); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.90,.95),qarX*.84);
        diffuseColor.rgb*=1.-uYas*.32*(1.-qSu); qKobud=mix(qKobud,.42,uYas*.6);
        diffuseColor.rgb*=1.-.42*buludKolge(vD.xz,uVaxt,uBulud)*(1.-uGece*.6);
        float ağ=1.-smoothstep(max(.022,kw*.8),max(.045,kw*1.7),kənar); diffuseColor.a=clamp(kənar/kw+.5,0.,1.); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.90,.82),ağ*.75);
        float titrə=1.;
        qIsiq+=vec3(1.,.55,.20)*pow(ms.b,1.3)*uGece*mix(1.25,.34+.5*kuy(vD.xz*24.),yaxın)*titrə; qIsiq+=vec3(.30,.75,.72)*ağ*uGece*.5;`))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=qKobud;')
      .replace('#include <normal_fragment_maps>', glsl(`vec3 nT=texture2D(uNormalX,vMapUv).xyz*2.-1.; vec3 nW=normalize(vec3(nT.x*1.15,nT.z,nT.y*1.15));
        float e=.012; float k0=kuy4(vD.xz*22.); vec2 gd=vec2(kuy4((vD.xz+vec2(e,0.))*22.)-k0,kuy4((vD.xz+vec2(0.,e))*22.)-k0)/e;
        nW=normalize(nW-vec3(gd.x,0.,gd.y)*.030*yaxın*(1.-qSu)+vec3(kuy(vD.xz*30.+uVaxt)-.5,0.,kuy(vD.zx*30.-uVaxt)-.5)*.22*qSu); normal=normalize((viewMatrix*vec4(nW,0.)).xyz);`))
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=qIsiq;');
  };
  await nəfəs(); const torpaq = new Mesh(torHəndəsə(torÖlkə, ÖLKƏ, telefon ? 2 : 1, true), torpaqMat); torpaq.receiveShadow = torpaq.castShadow = true; səhnə.add(torpaq);
  await nəfəs(); divarQur(); await nəfəs();
  const kənarSolğun = glsl('float kx=min(min(vD.x-(-68.77),68.77-vD.x),min(vD.z-(-93.06),58.68-vD.z)); float solğun=smoothstep(.5,20.,kx+(kuy4(vD.xz*.2)-.5)*6.);');
  dünyaMat = new MeshStandardMaterial({ map: dərinlik, roughness: 1, transparent: true, envMapIntensity: .4 });
  dünyaMat.onBeforeCompile = s => {
    Object.assign(s.uniforms, ortaq(), { uDerin: { value: dərinlik } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vD;uniform float uQalx;').replace('#include <begin_vertex>', 'vec3 transformed=position;vD=position;transformed.y=.03;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vD;uniform sampler2D uDerin;\n' + ortaqBəyan + KÜY)
      .replace('#include <map_fragment>', 'vec3 dq=texture2D(uDerin,vMapUv).rgb; if(dq.r>.05||dq.g>.5) discard;\n#include <map_fragment>\n' + kənarSolğun + glsl('float ax=kuy4(vD.xz*.09+vec2(uVaxt*.004,0.)), ay=kuy4(vD.xz*.35-vec2(uVaxt*.006,uVaxt*.003)); diffuseColor=vec4(mix(vec3(.60,.70,.78),vec3(.90,.94,.96),smoothstep(.15,.8,ax*.65+ay*.45)),solğun); diffuseColor.rgb*=1.-uYas*.25;'));
  };
  const qonşu = new Mesh(new PlaneGeometry(DÜNYA.en, DÜNYA.boy).rotateX(-Math.PI / 2).translate(DÜNYA.x0 + DÜNYA.en / 2, 0, DÜNYA.z0 + DÜNYA.boy / 2), dünyaMat); qonşu.receiveShadow = true; qonşu.renderOrder = 1; səhnə.add(qonşu);
  səhnə.add(dənizQur(DÜNYA, dərinlik, false, kənarSolğun));
}
function dənizQur(ç, dərinlik, mrk, kənarSolğun) {
  const dəniz = new Mesh(new PlaneGeometry(ç.en, ç.boy).rotateX(-Math.PI / 2), new ShaderMaterial({
    transparent: true, uniforms: { ...ortaq(), uDerin: { value: dərinlik }, uZenit: D.zenit, uYon: D.günYön, uRenq: D.günRəng },
    vertexShader: 'varying vec3 vD;varying vec2 vU;void main(){vU=uv;vec4 p=modelMatrix*vec4(position,1.);vD=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: glsl(`varying vec3 vD;varying vec2 vU;uniform sampler2D uDerin;uniform vec3 uZenit,uYon,uRenq;${ortaqBəyan}${KÜY}${mrk ? SİS : ''}
    void main(){ ${mrk ? 'float solğun=1.;' : kənarSolğun}
      ${mrk ? 'vec2 du=vec2((vD.x-uBoyuk.x)/uBoyuk.z,1.-(vD.z-uBoyuk.y)/uBoyuk.w); float d=texture2D(uDerin,clamp(du,.002,.998)).r;' : 'float d=texture2D(uDerin,vU).r;'} d*=d; float m=d*6.; vec3 g=cameraPosition-vD; float uz=length(g); g/=uz;
      float dl=${mrk ? '.15' : '.26'}*exp(-uz*.03)*mix(.35,1.,g.y); float s1=exp(-uz*.035), s2=exp(-uz*.13); vec2 p=vD.xz${mrk ? '*2.6' : ''}; float t=uVaxt; float e=.03;
      #define DAL(q) (kuy4((q)*1.5+vec2(t*.10,t*.06))*.55+kuy4((q)*5.5-vec2(t*.22,-t*.16))*.24*s1+kuy((q)*26.+vec2(t*.9,t*.5))*.05*s2)
      float h=DAL(p); vec2 gr=vec2(DAL(p+vec2(e,0.))-h,DAL(p+vec2(0.,e))-h)/e; vec3 n=normalize(vec3(-gr.x*dl,1.,-gr.y*dl));
      vec3 dayaz=vec3(.13,.47,.47), orta=vec3(.03,.21,.30), dərin=vec3(.010,.075,.150);
      vec3 c=mix(mix(dayaz,orta,smoothstep(.0,.9,m)),dərin,smoothstep(.7,5.,m)); c*=.75+h*.55;
      float gün=mix(1.,.10,uGece)*mix(1.,.62,uYas); c*=gün*(.55+.75*clamp(uYon.y*1.6,0.,1.));
      c*=1.-.35*buludKolge(p,t,uBulud);
      float f=.02+.98*pow(1.-max(dot(n,g),0.),5.); vec3 r=reflect(-g,n); vec3 göy=mix(uHava,uZenit,smoothstep(0.,.6,max(r.y,0.)));
      c=mix(c,göy*.85,clamp(f,0.,.75)); vec3 y=normalize(uYon+g); c+=uRenq*pow(max(dot(n,y),0.),260.)*2.6*(1.-uYas*.8)*(1.-.6*buludKolge(p,t,uBulud));
      float köp=smoothstep(.55,.95,sin((m*26.-t*.9)+kuy(p*7.)*4.)*.5+.5)*(1.-smoothstep(.03,.16,m))*smoothstep(.0,.02,m); köp=max(köp*.6,(1.-smoothstep(.0,.022,m))*.7);
      köp+=smoothstep(.64,.78,h+uYas*.10)*.10*s2; c=mix(c,vec3(.93,.97,.98)*gün,clamp(köp,0.,.85));
      ${mrk ? 'c=sisle(c,vD);' : ''} gl_FragColor=vec4(c,solğun);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`)
  })); dəniz.position.set(ç.x0 + ç.en / 2, 0, ç.z0 + ç.boy / 2); dəniz.renderOrder = 2; return dəniz;
}
function divarQur() {
  const p = [], r = [], ü = [], üst = new Color(0xb29468), alt = new Color(0x4f3b2c), q = new Color();
  for (const hal of VEKTOR.halqa) for (let i = 0; i < hal.length - 1; i++) {
    const [ax, az] = hal[i], [bx, bz] = hal[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / .08));
    for (let k = 0; k < n; k++) {
      const c = [[keç(ax, bx, k / n), keç(az, bz, k / n)], [keç(ax, bx, (k + 1) / n), keç(az, bz, (k + 1) / n)]], b = p.length / 3;
      for (const [x, z] of c) {
        const h = Math.max(.05, oxu(torÖlkə, ÖLKƏ, x, z)) - .003, a = Math.min(h - .05, oxu(torDünya, DÜNYA, x, z) - .12);
        p.push(x, h, z, x, a, z); q.copy(üst); r.push(q.r, q.g, q.b); q.copy(alt); r.push(q.r, q.g, q.b);
      }
      ü.push(b, b + 1, b + 2, b + 2, b + 1, b + 3);
    }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('color', new Float32BufferAttribute(r, 3)); g.setIndex(ü);
  const g2 = g.toNonIndexed(); g2.computeVertexNormals();
  const m = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 1, envMapIntensity: .5 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, ortaq()); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vD;uniform float uQalx;').replace('#include <begin_vertex>', 'vec3 transformed=position;vD=position;transformed.y=mix(min(position.y,.05),position.y,uQalx);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vD;\n' + KÜY).replace('#include <color_fragment>', '#include <color_fragment>\nfloat qt=vD.y*34.+kuy(vD.xz*3.)*3.;diffuseColor.rgb*=.78+.34*kuy(vec2(qt,floor(qt)))+.12*kuy(vD.xz*60.);');
  };
  const d = new Mesh(g2, m); d.castShadow = d.receiveShadow = true; səhnə.add(d);
}
const NÖV = { fasad_panel: 1, fasad_das: 2, fasad_suse: 3, fasad_yeni: 4, fasad_ev: 5, fasad_kerpic: 2, suse_alov: 6, das: 7, kerpic: 8, aghdas: 9, ag: 10, kiremit: 11, damir_dam: 12, sebeke: 13, naxis: 14, metal: 15, stad: 16, oturacaq: 17, cemen: 18, iyne: 18, yarpaq: 18, kopuk: 19, dam: 20, beton: 20, asfalt: 20, neft: 21, tund: 21, qirmizi: 21, sari: 21, deri: 21, cehrayi: 21, palciq: 20, yamac: 18, taxta: 24, insan_ust: 21, xalca: 23, fasad_sari: 5, firuze: 22, qranit: 9 };
const binaMat = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, envMapIntensity: 1 });
binaMat.onBeforeCompile = s => {
  Object.assign(s.uniforms, ortaq());
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float tip;flat varying float vT;flat varying float vTox;varying vec2 vU;varying vec3 vD;uniform float uBoy,uVaxt;')
    .replace('#include <begin_vertex>', glsl(`vec3 transformed=position;vT=tip;vU=uv;vTox=.37;
      #ifdef USE_INSTANCING
      vTox=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453); float b=clamp(uBoy*1.7-vTox*.7,0.,1.); b=1.-pow(1.-b,3.); transformed.y*=b;
      if(tip>17.5&&tip<18.5){vec2 w=instanceMatrix[3].xz;transformed.x+=sin(uVaxt*1.6+w.x*3.+w.y)*.03*position.y;}
      vD=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
      #else
      vD=(modelMatrix*vec4(transformed,1.)).xyz; if(uv.x>1000.) vTox=fract(sin(floor(uv.x/64.)*91.7)*4375.5);
      #endif`));
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nflat varying float vT;flat varying float vTox;varying vec2 vU;varying vec3 vD;float qKobud,qMetal;vec3 qIsiq;\n' + ortaqBəyan + KÜY + SİS + glsl(`
    float düz(vec2 f,vec2 a,vec2 b,vec2 w){vec2 q=smoothstep(a-w,a+w,f)*(1.-smoothstep(b-w,b+w,f));return q.x*q.y;}
    vec3 alovRəng(float x){return mix(mix(vec3(.55,.02,.0),vec3(1.,.28,.02),smoothstep(.1,.5,x)),vec3(1.,.82,.25),smoothstep(.6,1.2,x));}`))
    .replace('#include <color_fragment>', glsl(`#include <color_fragment>
      int n=int(vT+.5); vec2 u=vU, f=fract(u), c=floor(u), w=max(fwidth(u),vec2(1e-4)); float bul=smoothstep(.30,.85,max(w.x,w.y)); w=min(w*.7,vec2(.45));
      qKobud=.82; qMetal=0.; qIsiq=vec3(0.); vec3 r=diffuseColor.rgb;
      float yanan=uGece*mix(.44,.16,smoothstep(23.,24.,uSaat)+step(uSaat,5.));
      float z=qaris(c+floor(vTox*917.)); float yan=step(1.-yanan,z);
      if(n>=1&&n<=5){
        r*=mix(.80,1.12,vTox); r*=mix(vec3(1.),mix(vec3(1.04,.96,.88),vec3(.93,.98,1.03),fract(vTox*7.)),.8);
        vec2 a=n==1?vec2(.20,.28):n==2?vec2(.27,.18):n==3?vec2(.05,.09):n==4?vec2(.17,.16):vec2(.30,.26), b=n==1?vec2(.80,.80):n==2?vec2(.73,.86):n==3?vec2(.95,.93):n==4?vec2(.83,.88):vec2(.70,.78);
        float p=duz(f,a,b,w); float ort=(b.x-a.x)*(b.y-a.y); p=mix(p,ort,bul); float zz=mix(z,.5,bul);
        vec3 şüşə=n==3?mix(vec3(.045,.10,.13),vec3(.09,.17,.20),zz):mix(vec3(.05,.07,.09),vec3(.13,.16,.18),zz);
        float haşiyə=n==3?0.:mix(duz(f,a-.055,b+.055,w)-p,0.,bul); 
        r*=n==1?1.-.10*(1.-smoothstep(0.,.05,f.y))-.08*(1.-smoothstep(0.,.03,f.x)):1.; r*=.94+.10*kuy(u*.9+vTox*40.)-.10*smoothstep(2.,0.,u.y);
        r=mix(r,r*1.18,haşiyə); r=mix(r,şüşə,p); qKobud=mix(.86,.08,p); qMetal=n==3?p*.35:0.;
        float işq=mix(yan,yanan*.55,bul); vec3 iq=mix(vec3(1.,.66,.30),mix(vec3(1.,.80,.52),vec3(.72,.86,1.),step(.75,fract(z*13.))),fract(z*7.)); iq=mix(iq,vec3(1.,.72,.40),bul);
        qIsiq=iq*p*işq*(n==3?.62:.95)*(.55+.45*fract(z*31.));
      } else if(n==6){
        float p=duz(f,vec2(.04,.10),vec2(.96,.95),w); p=mix(p,.8,bul); r=mix(vec3(.16,.20,.22),mix(vec3(.02,.055,.08),vec3(.04,.09,.12),z),p); qKobud=mix(.4,.05,p); qMetal=.55;
        vec2 l=c+.5; float ht=l.y/43.; float rj=mod(uVaxt,30.); vec3 led;
        float al=kuy4(vec2(l.x*.24+sin(l.y*.2+uVaxt)*.5,l.y*.15-uVaxt*1.5)); float od=clamp(al*1.75-ht*.80-.10,0.,1.); led=alovReng(od)*smoothstep(.12,.45,od);
        if(rj>20.){ float dal=ht+.035*sin(l.x*.5+uVaxt*2.); led=dal>.66?vec3(.0,.42,.85):dal>.33?vec3(.95,.03,.06):vec3(.0,.62,.20); led*=.75; }
        float nöq=mix(duz(f,vec2(.15,.2),vec2(.85,.8),w),.45,bul); qIsiq=led*nöq*uGece*1.15;
      } else if(n==7||n==8||n==9){
        vec2 k=u; k.x+=.5*mod(floor(k.y),2.); vec2 kf=fract(k), kc=floor(k); float d=duz(kf,vec2(.035,.06),vec2(.965,.94),w); d=mix(d,.88,bul); float t=mix(qaris(kc),.5,bul);
        float ləkə=kuy4(vD.xz*30.+vD.y*41.); r*=(n==9?.92:.74)+(n==9?.12:.46)*t; r*=mix(n==9?.85:.52,1.,d); r*=.80+.42*ləkə; qKobud=.95;
      } else if(n==10){ float p=duz(f,vec2(.012,.02),vec2(.988,.98),w); r*=mix(.84,1.,mix(p,.97,bul)); qKobud=.34; qIsiq=vec3(.62,.74,1.)*uGece*.11;
      } else if(n==11){ float p=.5+.5*cos(u.x*18.); float q=fract(u.y*7.); r*=.72+.26*mix(p,.5,smoothstep(.02,.07,w.x))+.22*mix(q,.5,smoothstep(.05,.14,w.y)); r*=mix(.80,1.16,vTox); qKobud=.85;
      } else if(n==12){ r*=.82+.24*smoothstep(.0,.12,abs(fract(u.x*2.5)-.5)); r*=mix(vec3(1.),vec3(1.5,.75,.6),step(.72,vTox)); qKobud=.42; qMetal=.35;
      } else if(n==13){ vec2 g=vU*2.6; vec2 gc=floor(g), gf=fract(g)-.5; float dl=min(abs(abs(gf.x)+abs(gf.y)-.42),min(abs(gf.x),abs(gf.y))+.06); float t=qaris(gc+step(0.,gf)*.5);
        vec3 şb=t<.25?vec3(.75,.05,.05):t<.5?vec3(.03,.22,.62):t<.72?vec3(.95,.62,.05):t<.88?vec3(.04,.45,.20):vec3(.75,.85,.88); float tx=smoothstep(.03,.07,dl); r=mix(vec3(.13,.06,.03),şb*.55,tx); qKobud=.18; qIsiq=şb*tx*uGece*1.3+şb*tx*.05;
      } else if(n==14){ vec2 g=vU*1.6; vec2 q=abs(fract(g)-.5); float a1=abs(q.x+q.y-.5), a2=abs(max(q.x,q.y)-.34), a3=abs(length(q)-.22); float k=1.-smoothstep(.03,.075,min(a1,min(a2,a3))); vec2 kr=fract(vU*vec2(4.,9.)); r=mix(vec3(.46,.25,.15)*(.7+.35*step(.12,kr.y)*step(.06,kr.x)),vec3(.03,.36,.37),mix(k,.42,smoothstep(.12,.35,fwidth(g.x)))); qKobud=.55;
      } else if(n==15){ qKobud=.28; qMetal=.85; 
      } else if(n==16){ vec2 g=vU*vec2(2.,1.5); vec2 q=fract(vec2(g.x+g.y*.5,g.y)); float k=step(q.x,q.y); r*=.80+.25*k; qKobud=.4; float dl=.5+.5*sin(vU.x*.18+uVaxt*.8+vU.y*.7); qIsiq=mix(vec3(.05,.35,1.),vec3(1.,.08,.25),dl)*uGece*(.35+.55*k)*.8;
      } else if(n==17){ r*=.65+.5*step(.4,fract(vU.y))*(.7+.3*qaris(floor(vU*vec2(4.,1.)))); qIsiq=vec3(.5,.6,.7)*uGece*.12;
      } else if(n==18){ r*=.62+.75*kuy(vD.xz*70.+vD.y*60.); r*=mix(vec3(.85,.95,.8),vec3(1.25,1.1,.75),vTox); qKobud=.95;
      } else if(n==19){ r=vec3(.55,.75,.80)+.5*kuy4(vec2(vU.x*5.+vD.x*40.,vU.y*3.+vD.y*30.+uVaxt*4.)); qKobud=.4;
      } else if(n==20){ r*=.75+.45*kuy4(vD.xz*36.); qKobud=.9;
      } else if(n==21){ qKobud=.45; } else if(n==24){ float t=fract(vU.x*3.); r*=(.72+.5*qaris(floor(vU*3.)))*mix(.6,1.,smoothstep(.0,.08,t)); qKobud=.8;
      } else if(n==23){ vec2 g=vec2(vU.y*2.5,vU.x); vec2 q=abs(fract(g)-.5); float hş=smoothstep(.43,.44,max(abs(vU.x-4.)/4.*.5,abs(fract(vU.y/3.2)-.5))); float md=abs(q.x)+abs(q.y); vec3 xl=mix(vec3(.36,.03,.035),vec3(.02,.05,.17),step(md,.40)); xl=mix(xl,vec3(.72,.56,.32),step(md,.29)); xl=mix(xl,vec3(.40,.03,.04),step(md,.22)); xl=mix(xl,vec3(.70,.60,.42),step(md,.09)); xl=mix(xl,vec3(.75,.58,.30),step(.47,max(q.x,q.y))); vec2 xq=abs(fract(g*5.)-.5); xl=mix(xl,xl*1.7+.04,step(xq.x+xq.y,.2)*.7); r=mix(xl,vec3(.03,.06,.20)+vec3(.55,.42,.2)*step(.25,abs(fract(vU.x*4.+vU.y*4.)-.5)),hş); qKobud=.7; qIsiq=r*uGece*.35; } else if(n==22){ qKobud=.25; r*=.85+.3*kuy(vU*3.); }
      vec3 nd=normalize(cross(dFdx(vD),dFdy(vD))); float yuxarı=smoothstep(.45,.8,abs(nd.y));
      if(n!=6&&n!=3) r=mix(r,vec3(.88,.91,.95),uQar*yuxarı*.92); r*=1.-uYas*.22; qKobud*=1.-uYas*.35;
      r*=1.-.32*buludKolge(vD.xz,uVaxt,uBulud)*(1.-uGece*.6);
      diffuseColor.rgb=r;`))
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=qKobud;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=qMetal;')
    .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=qIsiq;').replace('#include <opaque_fragment>', 'outgoingLight=sisle(outgoingLight,vD);\n#include <opaque_fragment>');
};
const MODEL = {};
function birləşdir(düyün) {
  const p = [], n = [], u = [], r = [], t = [], ü = []; düyün.updateWorldMatrix(true, true);
  const v = new Vector3(), sürüş = düyün.userData.sürüş;
  const topla = o => {
    if (o.isMesh) {
      const g = o.geometry, m = o.matrixWorld.clone(); if (sürüş) m.premultiply(sürüş);
      const nm = new Matrix3().getNormalMatrix(m), b = p.length / 3, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, c = o.material.color, tip = NÖV[o.material.name] || 0;
      for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); n.push(v.x, v.y, v.z); u.push(U ? U.getX(i) : 0, U ? 1 - U.getY(i) : 0); r.push(c.r, c.g, c.b); t.push(tip); }
      if (g.index) for (let i = 0; i < g.index.count; i++) ü.push(b + g.index.getX(i)); else for (let i = 0; i < P.count; i++) ü.push(b + i);
    }
    for (const a of o.children) if (!a.userData.ayrı) topla(a);
  };
  topla(düyün);
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('normal', new Float32BufferAttribute(n, 3)); g.setAttribute('uv', new Float32BufferAttribute(u, 2)); g.setAttribute('color', new Float32BufferAttribute(r, 3)); g.setAttribute('tip', new Float32BufferAttribute(t, 1)); g.setIndex(ü); g.computeBoundingSphere(); return g;
}
async function modelləriAç() {
  const glb = await new Promise((ok, no) => new GLTFLoader().parse(baytlar(VERİ.model).buffer, '', ok, no));
  const HİSSƏ = ['carx_teker', 'bayraq_parca', 'pompa_bas', 'pompa_carx', 'kulek_per'];
  glb.scene.updateMatrixWorld(true); const ad = {};
  glb.scene.traverse(o => { if (o.name) ad[o.name] = ad[o.name] || o; });
  for (const h of HİSSƏ) ad[h].userData.ayrı = true;
  for (const o of glb.scene.children) { MODEL[o.name] = { g: birləşdir(o) }; await nəfəs(); }
  for (const h of HİSSƏ) {
    const mərkəz = { carx_teker: [0, 28 * .0098, 0], bayraq_parca: [0, 0, 0], pompa_bas: [0, 6.1 * .021, 0], pompa_carx: [3.7 * .021, 3 * .021, 0], kulek_per: [0, 88.7 * .0065, 4 * .0065] }[h];
    ad[h].userData.sürüş = new Matrix4().makeTranslation(-mərkəz[0], -mərkəz[1], -mərkəz[2]); MODEL[h] = { g: birləşdir(ad[h]), mərkəz };
  }
}
const ağ = (g, ata) => { const m = new Mesh(g, binaMat); m.castShadow = m.receiveShadow = true; if (ata) ata.add(m); return m; };
const binaDəst = new Group(), meşəDəst = new Group(); səhnə.add(binaDəst, meşəDəst);
function səp(model, m, dəst, pay, kölgə) {
  const a = new Float32Array(baytlar(m).buffer), hücrə = {}, M = new Matrix4(), q = new Quaternion(), ox = new Vector3(0, 1, 0), P = new Vector3(), S = new Vector3();
  for (let i = 0; i < a.length; i += 5) { if (pay < 1 && (i / 5) % 10 >= pay * 10) continue; const k = Math.floor(a[i] / 7) + '_' + Math.floor(a[i + 2] / 7); (hücrə[k] = hücrə[k] || []).push(i); }
  for (const l of Object.values(hücrə)) {
    const t = new InstancedMesh(model.g, binaMat, l.length);
    l.forEach((i, k) => { q.setFromAxisAngle(ox, -a[i + 3]); t.setMatrixAt(k, M.compose(P.set(a[i], a[i + 1], a[i + 2]), q, S.setScalar(a[i + 4]))); });
    t.castShadow = kölgə; t.receiveShadow = true; t.computeBoundingSphere(); dəst.add(t);
  }
}
const YERLƏR = [
  { açar: 'olke', ad: 'Ölkə', gör: { m: [0, 0], uz: 0 } },
  { açar: 'baki', ad: 'Bakı', uz: 49.872, en: 40.382, gör: { uz: 5.2, az: .5, qt: .98 }, başlıq: 'Bakı', mətn: 'Paytaxt Abşeron yarımadasında, Xəzərin sahilindədir. Binalara toxunun, hər biri öz adını deyəcək.' },
  { açar: 'alov', ad: 'Alov Qüllələri', uz: 49.8165, en: 40.3535, y: .42, u: 2.7, don: .5, əsas: 1, gör: { uz: 1.9, az: .75, qt: 1.22, h: .32 }, başlıq: 'Alov Qüllələri', mətn: 'Üç alov dili formasında üç qüllə; ən hündürü təxminən 182 metrdir. Gecə fasad işıq ekranına çevrilir – vaxtı axşama çəkin.' },
  { açar: 'qala', ad: 'Qız Qalası', uz: 49.8455, en: 40.3745, y: .43, don: 2.2, gör: { uz: 1.0, az: 1.75, qt: 1.02, h: .06 }, başlıq: 'Qız Qalası və İçərişəhər', mətn: 'Bakının qədim nüvəsi: qala divarları, dar küçələr və sahildəki qüllə. 2000-ci ildən UNESCO-nun Ümumdünya İrsi siyahısındadır.' },
  { açar: 'heyder', ad: 'Heydər Əliyev Mərkəzi', uz: 49.892, en: 40.4085, y: .55, don: .35, gör: { uz: 1.5, az: .3, qt: 1.12, h: .1 }, başlıq: 'Heydər Əliyev Mərkəzi', mətn: 'Zaha Hadid layihələndirib, 2012-ci ildə açılıb. Bir düz xətti belə görünməyən bina.' },
  { açar: 'bayraq', ad: 'Bayraq Meydanı', uz: 49.8455, en: 40.3265, y: .72, don: .3, gör: { uz: 1.5, az: 1.0, qt: 1.25, h: .42 }, başlıq: 'Dövlət Bayrağı Meydanı', mətn: 'Bayraq dirəyinin hündürlüyü 191 metrdir.', mənbə: 1 },
  { açar: 'teleq', ad: 'Teleqüllə', uz: 49.798, en: 40.327, y: .72, gör: { uz: 2.2, az: .9, qt: 1.25, h: .45 }, başlıq: 'Bakı Teleqülləsi', mətn: 'Ölkənin ən hündür tikilisi: 310 metr.' },
  { açar: 'aypara', ad: 'Aypara', uz: 49.904, en: 40.3835, y: .22, don: -.25, gör: { uz: 1.0, az: .2, qt: 1.2, h: .1 }, başlıq: 'Aypara binası', mətn: 'Bakı buxtasının sahilində, ucları yerə baxan aypara.' },
  { açar: 'socar', ad: 'SOCAR Tower', uz: 49.848, en: 40.4035, y: .5, gör: { uz: 1.3, az: .4, qt: 1.2, h: .22 }, başlıq: 'SOCAR Tower', mətn: 'Küləklə burulan alova bənzəyən 209 metrlik göydələn.' },
  { açar: 'stadion', ad: 'Olimpiya Stadionu', uz: 49.935, en: 40.447, y: .56, don: .4, gör: { uz: 1.3, az: .4, qt: .95 }, başlıq: 'Bakı Olimpiya Stadionu', mətn: '2015-ci ildə açılıb. Fasadı gecə rəng dəyişir.' },
  { açar: 'atesgah', ad: 'Atəşgah', uz: 50.012, en: 40.408, y: 1, don: .4, gör: { uz: .95, az: .5, qt: 1.0 }, başlıq: 'Suraxanı Atəşgahı', mətn: 'Təbii qaz alovunun üstündə qurulmuş məbəd. İndiki tikililər XVII–XVIII əsrlərə aiddir.' },
  { açar: 'yanardag', ad: 'Yanardağ', uz: 49.891, en: 40.497, gör: { uz: 1.0, az: .1, qt: 1.15 }, başlıq: 'Yanardağ', mətn: 'Yamacdan çıxan təbii qaz gecə-gündüz yanır.' },
  { açar: 'hava', ad: 'Hava limanı', uz: 50.06, en: 40.468, y: .55, don: .2, gör: { uz: 1.6, az: .6, qt: 1.0 }, başlıq: 'Heydər Əliyev Beynəlxalq Hava Limanı', mətn: 'Təyyarə buradan qalxır, ölkənin üstündə dövrə vurub qayıdır.' },
  { açar: 'platforma', ad: 'Neft Daşları', uz: 50.83, en: 40.2, y: .34, u: 3.2, dəniz: 1, don: .5, əsas: 1, gör: { uz: 2.1, az: .6, qt: 1.2, h: .12 }, başlıq: 'Neft Daşları', mətn: 'Dənizin ortasında neftçilər şəhəri. İlk nefti 1949-cu ildə verib.' },
  { açar: 'seki', ad: 'Şəki', uz: 47.19, en: 41.208, y: .52, u: 3.6, don: 0, əsas: 1, gör: { uz: 1.15, az: .15, qt: 1.12, h: .05 }, başlıq: 'Şəki Xan Sarayı', mətn: 'XVIII əsr. Pəncərələri şəbəkədir: rəngli şüşə taxta hissələrə mismarsız, yapışqansız yığılıb.' },
  { açar: 'nizami', ad: 'Gəncə', uz: 46.455, en: 40.672, y: .52, u: 3.6, əsas: 1, gör: { uz: 1.5, az: .7, qt: 1.15, h: .12 }, başlıq: 'Nizami məqbərəsi, Gəncə', mətn: '«Xəmsə» müəllifi Nizami Gəncəvinin qranit məqbərəsi. İndiki bina 1991-ci ildə tikilib.' },
  { açar: 'susa', ad: 'Şuşa', uz: 46.752, en: 39.752, y: .42, u: 2.7, don: -.4, əsas: 1, gör: { uz: 1.35, az: .35, qt: 1.0, h: .05 }, başlıq: 'Şuşa', mətn: 'Yuxarı Gövhər Ağa məscidi və qala divarları. Şəhər dik qayaların üstündədir.' },
  { açar: 'momine', ad: 'Naxçıvan', uz: 45.415, en: 39.209, y: .62, u: 3.6, əsas: 1, gör: { uz: 1.5, az: .5, qt: 1.18, h: .16 }, başlıq: 'Möminə Xatun türbəsi, Naxçıvan', mətn: 'Memar Əcəmi Naxçıvani, 1186-cı il. On üzlü qüllənin hər üzündə ayrı naxış var.' },
  { açar: 'bend', ad: 'Mingəçevir', uz: 47.021, en: 40.779, y: .55, u: 3, don: .45, əsas: 1, gör: { uz: 1.25, az: .75, qt: 1.05, h: .02 }, başlıq: 'Mingəçevir SES', mətn: 'Kür çayının üstündəki bənd ölkənin ən böyük su anbarını yaradıb.' },
  { açar: 'qebele', ad: 'Qəbələ', uz: 47.875, en: 41.01, gör: { uz: 3.1, az: .55, qt: 1.05, h: .5 }, başlıq: 'Tufandağ, Qəbələ', mətn: 'Kanat yolu meşədən Böyük Qafqazın yamaclarına qalxır.' },
  { açar: 'quba', ad: 'Quba', uz: 48.512, en: 41.358, y: .6, u: 4.2, əsas: 1, gör: { uz: 1.05, az: .3, qt: 1.1, h: .06 }, başlıq: 'Quba Cümə məscidi', mətn: 'Səkkizbucaqlı qırmızı kərpic bina və iri günbəz.' },
  { açar: 'lenkeran', ad: 'Lənkəran', uz: 48.838, en: 38.752, y: .6, u: 4.2, əsas: 1, gör: { uz: 1.05, az: .8, qt: 1.1, h: .08 }, başlıq: 'Dairəvi qala, Lənkəran', mətn: 'Pilləli kərpic qüllə. Arxada Talış dağlarının rütubətli meşələri başlayır.' },
  { açar: 'xudaferin', ad: 'Xudafərin', uz: 46.955, en: 39.1625, y: .42, u: 3.2, don: 2.06, qalx: .004, əsas: 1, gör: { uz: .85, az: 1.15, qt: .92 }, başlıq: 'Xudafərin körpüsü', mətn: 'Araz üzərində on bir tağlı daş körpü, orta əsrlər.' },
  { açar: 's_gence', ad: 'Gəncə', uz: 46.36, en: 40.69, gör: { uz: 3.4, az: .4, qt: .98 }, başlıq: 'Gəncə', mətn: 'Ölkənin ən böyük şəhərlərindən biri, Nizami Gəncəvinin vətəni. Cümə məscidi və məqbərə buradadır.' },
  { açar: 's_sumqayit', ad: 'Sumqayıt', uz: 49.655, en: 40.585, gör: { uz: 2.7, az: .8, qt: 1.0 }, başlıq: 'Sumqayıt', mətn: 'Xəzər sahilində sənaye şəhəri. Simvolu sahildəki «Göyərçin» abidəsidir.' },
  { açar: 's_naxcivan', ad: 'Naxçıvan', uz: 45.41, en: 39.205, gör: { uz: 2.6, az: .3, qt: 1.0 }, başlıq: 'Naxçıvan', mətn: 'Naxçıvan Muxtar Respublikasının paytaxtı, Möminə Xatun türbəsinin şəhəri.' },
  { açar: 's_xankendi', ad: 'Xankəndi', uz: 46.755, en: 39.83, gör: { uz: 2.0, az: .4, qt: .95 }, başlıq: 'Xankəndi', mətn: 'Qarabağın mərkəzində, Şuşanın ətəyində şəhər.' },
  { açar: 's_mingecevir', ad: 'Mingəçevir', uz: 47.055, en: 40.757, gör: { uz: 2.6, az: .6, qt: .98 }, başlıq: 'Mingəçevir', mətn: 'Kür sahilində enerji şəhəri. Su elektrik stansiyası və su anbarı yanındadır.' },
  { açar: 's_sirvan', ad: 'Şirvan', uz: 48.93, en: 39.93, gör: { uz: 2.2, az: .5, qt: .98 }, başlıq: 'Şirvan', mətn: 'Kür sahilində neft və energetika şəhəri.' },
  { açar: 's_yevlax', ad: 'Yevlax', uz: 47.15, en: 40.615, gör: { uz: 2.0, az: .4, qt: .98 }, başlıq: 'Yevlax', mətn: 'Qərb, şimal və cənub yollarının kəsişdiyi şəhər.' },
  { açar: 's_susa', ad: 'Şuşa', uz: 46.752, en: 39.752, gör: { uz: 1.6, az: .35, qt: 1.0, h: .05 }, başlıq: 'Şuşa', mətn: 'Dağ üstündə qala-şəhər, Azərbaycan musiqisinin beşiyi sayılır.' },
  { açar: 's_seki', ad: 'Şəki', uz: 47.175, en: 41.195, gör: { uz: 2.3, az: .3, qt: 1.0 }, başlıq: 'Şəki', mətn: 'Böyük Qafqazın ətəyində sənətkarlar şəhəri. Tarixi mərkəzi UNESCO siyahısındadır.' },
  { açar: 's_lenkeran', ad: 'Lənkəran', uz: 48.835, en: 38.75, gör: { uz: 2.2, az: .9, qt: 1.0 }, başlıq: 'Lənkəran', mətn: 'Cənubda, Xəzərlə Talış dağları arasında; çay və sitrus bölgəsinin mərkəzi.' },
  { açar: 's_quba', ad: 'Quba', uz: 48.51, en: 41.356, gör: { uz: 2.0, az: .3, qt: .98 }, başlıq: 'Quba', mətn: 'Alma bağları ilə tanınan şimal şəhəri.' },
  { açar: 's_qebele', ad: 'Qəbələ', uz: 47.845, en: 40.972, gör: { uz: 2.0, az: .4, qt: 1.05, h: .05 }, başlıq: 'Qəbələ', mətn: 'Dağ turizmi mərkəzi: Tufandağ, Nohur gölü və əyləncə parkı yanındadır.' },
  { açar: 'gencemescid', ad: 'Gəncə Cümə məscidi', uz: 46.352, en: 40.678, y: .62, don: .1, gör: { uz: 1.0, az: .45, qt: 1.1, h: .06 }, başlıq: 'Cümə məscidi, Gəncə', mətn: 'XVII əsrin əvvəlində, Şah Abbasın dövründə qırmızı kərpicdən tikilib.' },
  { açar: 'goyercin', ad: 'Göyərçin abidəsi', uz: 49.677, en: 40.593, y: .62, don: .6, gör: { uz: 1.0, az: .9, qt: 1.18, h: .08 }, başlıq: '«Göyərçin», Sumqayıt', mətn: 'Sahil parkında sülh göyərçini abidəsi, Sumqayıtın rəmzi.' },
  { açar: 'elince', ad: 'Əlincə qalası', uz: 45.70, en: 39.205, y: .85, gör: { uz: 1.5, az: 2.0, qt: 1.12, h: .12 }, başlıq: 'Əlincə qalası', mətn: 'Sıldırım dağın üstündə qala. Əmir Teymurun qoşununa illərlə müqavimət göstərib.' },
  { açar: 'qarabaglar', ad: 'Qarabağlar türbəsi', uz: 45.19, en: 39.43, y: .62, don: .3, gör: { uz: 1.0, az: .5, qt: 1.15, h: .1 }, başlıq: 'Qarabağlar türbəsi', mətn: 'Firuzəyi qülləvari türbə və qoşa minarəli baştağ. Orta əsrlər Naxçıvan memarlığı.' },
  { açar: 'agdam', ad: 'Ağdam', uz: 46.932, en: 39.995, y: .62, gör: { uz: 1.05, az: .4, qt: 1.1, h: .07 }, başlıq: 'Ağdam Cümə məscidi', mətn: 'XIX əsrdə memar Kərbəlayı Səfixan Qarabaği tikib. Şəhər indi yenidən qurulur.' },
  { açar: 'qobustan', ad: 'Qobustan', uz: 49.375, en: 40.11, y: .75, gör: { uz: .95, az: .25, qt: 1.15, h: .04 }, başlıq: 'Qobustan qayaüstü rəsmləri', mətn: 'Daş dövründən qalan minlərlə rəsm: ovçular, heyvanlar, qayıqlar. 2007-ci ildən UNESCO siyahısındadır.' },
  { açar: 'samaxi', ad: 'Şamaxı', uz: 48.638, en: 40.628, y: .62, u: 3.4, don: .1, əsas: 1, gör: { uz: 1.15, az: .4, qt: 1.08, h: .08 }, başlıq: 'Şamaxı Cümə məscidi', mətn: 'Qafqazın ən qədim məscidlərindən biri, təməli VIII əsrə aid edilir. Dəfələrlə bərpa olunub.' },
  { açar: 'diribaba', ad: 'Diri Baba', uz: 48.945, en: 40.535, y: .62, don: .2, gör: { uz: 1.0, az: .5, qt: 1.15, h: .08 }, başlıq: 'Diri Baba türbəsi', mətn: 'Qobustan rayonunda, qayaya söykənən ikimərtəbəli türbə. XV əsrin əvvəli.' },
  { açar: 'xinaliq', ad: 'Xınalıq', uz: 48.127, en: 41.178, y: .72, gör: { uz: 1.3, az: .5, qt: 1.0, h: .06 }, başlıq: 'Xınalıq kəndi', mətn: 'Dəniz səviyyəsindən 2000 metrdən yuxarıda, bir evin damı o birinin həyətidir.' },
  { açar: 'zaqatala', ad: 'Zaqatala', uz: 46.645, en: 41.636, y: .75, u: 3.4, əsas: 1, gör: { uz: 1.2, az: .3, qt: 1.0 }, başlıq: 'Zaqatala qalası', mətn: 'XIX əsrin daş qalası, şəhərin üstündəki yamacda.' },
  { açar: 'berde', ad: 'Bərdə', uz: 47.128, en: 40.377, y: .72, gör: { uz: .95, az: .35, qt: 1.15, h: .08 }, başlıq: 'Bərdə türbəsi', mətn: 'Firuzəyi kaşılı qülləvari türbə, XIV əsr.' },
  { açar: 'kis', ad: 'Kiş məbədi', uz: 47.20, en: 41.255, y: .62, don: .3, gör: { uz: .9, az: .4, qt: 1.1, h: .05 }, başlıq: 'Kiş məbədi, Şəki', mətn: 'Qafqaz Albaniyasından qalan kilsə, indi muzeydir.' },
  { açar: 't_bazarduzu', ad: 'Bazardüzü', uz: 47.858, en: 41.224, gör: { uz: 6.5, az: .3, qt: 1.18, h: -.35 }, başlıq: 'Bazardüzü', mətn: 'Azərbaycanın ən yüksək zirvəsi: 4466 metr.' },
  { açar: 'sahdag', ad: 'Şahdağ', uz: 48.115, en: 41.315, y: .72, don: .4, gör: { uz: 1.7, az: 2.35, qt: 1.0, h: .1 }, başlıq: 'Şahdağ kurortu', mətn: 'Qış istirahət mərkəzi. Aşağıdan qar düyməsini basın.' },
  { açar: 't_goygol', ad: 'Göygöl', uz: 46.325, en: 40.41, gör: { uz: 2.0, az: 2.9, qt: .86 }, başlıq: 'Göygöl', mətn: 'Kəpəz dağının uçqunundan yaranmış dağ gölü, 1139-cu il zəlzələsinin izi.' },
  { açar: 't_nohur', ad: 'Nohur gölü', uz: 47.895, en: 40.935, gör: { uz: 2.0, az: .3, qt: 1.05 }, başlıq: 'Nohur gölü, Qəbələ', mətn: 'Meşəli yamacların arasında istirahət yeri.' },
  { açar: 'carx', ad: 'Qəbələ parkı', uz: 47.835, en: 40.955, y: .72, don: .5, gör: { uz: 1.1, az: .8, qt: 1.18, h: .12 }, başlıq: 'Əyləncə parkı, Qəbələ', mətn: 'Dağların qarşısında fırlanan çərx.' },
  { açar: 'vulkan', ad: 'Palçıq vulkanları', uz: 49.33, en: 40.03, y: .85, gör: { uz: 1.0, az: .5, qt: 1.05, h: .02 }, başlıq: 'Palçıq vulkanları', mətn: 'Azərbaycan palçıq vulkanlarının sayına görə dünyada birincilərdəndir. Soyuq palçıq qaynayır.' },
  { açar: 't_yanarbulaq', ad: 'Yanar bulaq', uz: 48.845, en: 38.50, gör: { uz: .9, az: .6, qt: 1.1 }, başlıq: 'Yanar bulaq, Astara', mətn: 'Suyu metan qazı ilə çıxır, kibrit tutanda yanır.' },
  { açar: 'naftalan', ad: 'Naftalan', uz: 46.825, en: 40.507, y: .72, don: .3, gör: { uz: 1.2, az: .5, qt: 1.05 }, başlıq: 'Naftalan', mətn: 'Müalicəvi nefti ilə tanınan kurort şəhəri.' },
  { açar: 't_qizilagac', ad: 'Qızılağac', uz: 49.02, en: 39.10, gör: { uz: 1.5, az: .5, qt: 1.1 }, başlıq: 'Qızılağac körfəzi', mətn: 'Qışlayan quşların, o cümlədən flaminqoların sığınacağı.' },
  { açar: 'xizi', ad: 'Xızı küləkləri', uz: 49.33, en: 40.80, gör: { uz: 3, az: .9, qt: 1.18, h: .3 }, başlıq: 'Xızı sahili', mətn: 'Xəzər küləyi burada turbinləri fırladır.' },
];
const yerAç = {}; YERLƏR.forEach(y => { yerAç[y.açar] = y; if (y.uz) { [y.x, y.z] = yer(y.uz, y.en); } });
const oynaq = { pompa: [], kulek: [], gəmi: [], maşın: null, təyyarə: null, kabina: [], bayraq: null };
const yaxınDəst = new Group(); səhnə.add(yaxınDəst);
function abidələriQur() {
  for (const y of YERLƏR) if (MODEL[y.açar] && y.uz) {
    const q = new Group(); y.h = y.dəniz ? 0 : hündürlük(y.x, y.z); q.position.set(y.x, y.h + (y.qalx || .0015), y.z); q.rotation.y = y.don || 0; ağ(MODEL[y.açar].g, q); səhnə.add(q); y.q = q; y.r = MODEL[y.açar].g.boundingSphere; q.scale.setScalar(y.y);
  } else if (y.uz) y.h = hündürlük(y.x, y.z);
  bayraqQur();
  [[49.915, 40.468], [49.955, 40.472], [49.975, 40.462], [49.98, 40.395], [49.965, 40.385], [49.822, 40.306], [49.80, 40.302], [49.70, 40.32], [49.68, 40.35], [48.96, 39.86], [48.99, 39.88]].forEach(([a, b], i) => {
    const [x, z] = yer(a, b), q = new Group(); q.position.set(x, hündürlük(x, z), z); q.rotation.y = i * 1.3; q.scale.setScalar(.5); ağ(MODEL.pompa.g, q);
    const bs = ağ(MODEL.pompa_bas.g, q), cr = ağ(MODEL.pompa_carx.g, q); bs.position.set(...MODEL.pompa_bas.mərkəz); cr.position.set(...MODEL.pompa_carx.mərkəz); yaxınDəst.add(q); oynaq.pompa.push([bs, cr, i * .8]);
  });
  [[49.33, 40.80], [49.27, 40.83], [49.37, 40.76], [49.29, 40.775], [49.24, 40.87], [49.39, 40.81], [49.33, 40.73]].forEach(([a, b], i) => {
    const [x, z] = yer(a, b), q = new Group(); q.position.set(x, hündürlük(x, z) - .01, z); q.rotation.y = .9 + i * .05; ağ(MODEL.kulek.g, q); const p = ağ(MODEL.kulek_per.g, q); p.position.set(...MODEL.kulek_per.mərkəz); səhnə.add(q); oynaq.kulek.push([p, 1.5 + i * .13, q, i]);
  });
  [[50.98, 40.12], [51.12, 40.02], [50.72, 40.33], [50.35, 39.75]].forEach(([a, b], i) => { const [x, z] = yer(a, b), q = new Group(); q.position.set(x, 0, z); q.rotation.y = i; ağ(MODEL.platforma.g, q); q.scale.setScalar(.3); yaxınDəst.add(q); odYandır(x - .1, .1, z + .08, .10, yaxınDəst); });
  [[[49.95, 40.30], [50.9, 39.95], 170], [[51.2, 40.6], [49.98, 40.29], 210], [[49.75, 39.6], [50.6, 40.12], 190], [[49.9, 41.0], [50.7, 40.7], 230]].forEach(([a, b, m], i) => { const q = new Group(); ağ(MODEL.gemi.g, q); q.scale.setScalar(.55); const iz = new Mesh(new PlaneGeometry(1.1, .16).rotateX(-Math.PI / 2).translate(-.75, .012, 0), izMat); iz.renderOrder = 3; q.add(iz); səhnə.add(q); oynaq.gəmi.push({ q, a: new Vector3(...[yer(...a)[0], 0, yer(...a)[1]]), b: new Vector3(...[yer(...b)[0], 0, yer(...b)[1]]), m, f: i * .27 }); });
  təyyarəQur(); kanatQur(yer(47.868, 40.995), yer(47.905, 41.085)); kanatQur(yer(48.105, 41.312), yer(48.045, 41.268)); yeniYerlərQur(); maşınQur();
  const [ax, az] = [yerAç.atesgah.x, yerAç.atesgah.z]; odYandır(ax, yerAç.atesgah.h + .006, az, .062, yaxınDəst); for (const [i, k] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { const v = new Vector3(i * 4 * .0062, .055, k * 4 * .0062).applyAxisAngle(new Vector3(0, 1, 0), yerAç.atesgah.don); odYandır(ax + v.x, yerAç.atesgah.h + v.y, az + v.z, .018, yaxınDəst); }
  const y = yerAç.yanardag; for (let i = 0; i < 6; i++) { const x = y.x + (i - 2.5) * .035, z = y.z + Math.sin(i * 2.1) * .012; odYandır(x, hündürlük(x, z), z, .07 + .03 * Math.sin(i * 3.7), yaxınDəst); }
  const p = yerAç.platforma; odYandır(-46 * .0068, 44 * .0068, 34 * .0068, .14, p.q);
}
const izMat = new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: ortaq(), vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 vU;${ortaqBəyan}${KÜY}void main(){float e=abs(vU.y-.5)*2.;float g=mix(1.,.25,vU.x);float a=smoothstep(g,g-.35,e)*vU.x*(.35+.65*kuy(vU*vec2(26.,9.)+uVaxt));gl_FragColor=vec4(vec3(.9,.96,.97)*mix(1.,.18,uGece),a*.6);
#include <colorspace_fragment>
}` });
function bayraqQur() {
  const k = document.createElement('canvas'); k.width = 512; k.height = 256; const c = k.getContext('2d');
  c.fillStyle = '#0098c3'; c.fillRect(0, 0, 512, 86); c.fillStyle = '#e00034'; c.fillRect(0, 85, 512, 86); c.fillStyle = '#00ae65'; c.fillRect(0, 171, 512, 85);
  c.fillStyle = '#fff'; c.beginPath(); c.arc(248, 128, 38, 0, 7); c.fill(); c.fillStyle = '#e00034'; c.beginPath(); c.arc(258, 128, 32, 0, 7); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 10 : 21, f = i * Math.PI / 8; c.lineTo(281 + r * Math.cos(f), 128 + r * Math.sin(f)); } c.fill();
  const t = new CanvasTexture(k); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  const m = new MeshStandardMaterial({ map: t, side: DoubleSide, roughness: .7, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0 });
  m.onBeforeCompile = s => { s.uniforms.uVaxt = D.vaxt; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uVaxt;').replace('#include <begin_vertex>', 'vec3 transformed=position;float k=uv.x;float d=sin(k*9.-uVaxt*5.+uv.y*1.6)*.6+sin(k*17.-uVaxt*8.3)*.22;transformed.z+=d*.030*k;transformed.y-=k*k*.035;transformed.x-=k*k*.015;'); };
  const g = MODEL.bayraq_parca.g; g.computeBoundingBox(); const b = g.boundingBox, P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, (P.getX(i) - b.min.x) / (b.max.x - b.min.x), (P.getY(i) - b.min.y) / (b.max.y - b.min.y));
  const p = new Mesh(g, m); p.castShadow = true; yerAç.bayraq.q.add(p); oynaq.bayraq = m;
}
const odHnd = new PlaneGeometry(1, 1.9).translate(0, .82, 0);
const odMat = new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: ortaq(),
  vertexShader: 'varying vec2 vU;varying float vF;void main(){vU=uv;vF=modelMatrix[3].x*7.3;vec3 s=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),1.);vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);vec3 sg=normalize(cross(up,-m.xyz));m.xyz+=-sg*position.x*s.x+up*position.y*s.y;gl_Position=projectionMatrix*m;}',
  fragmentShader: `varying vec2 vU;varying float vF;${ortaqBəyan}${KÜY}void main(){vec2 p=vec2((vU.x-.5)*2.,vU.y);float n=kuy4(vec2(p.x*2.2+vF,p.y*2.4-uVaxt*2.1+vF));p.x+=(n-.5)*1.0*p.y;float f=1.-smoothstep(0.,1.,abs(p.x)/(.52*(1.-p.y*.92)+.02));f*=smoothstep(0.,.08,p.y)*(1.-p.y);f=clamp(f*(n*2.3),0.,1.);vec3 c=mix(vec3(.9,.12,.01),vec3(1.,.62,.12),smoothstep(.15,.55,f));c=mix(c,vec3(1.,.95,.7),smoothstep(.55,.95,f));gl_FragColor=vec4(c*f*mix(1.7,2.6,uGece),f);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
function odYandır(x, y, z, r, ata) { const m = new Mesh(odHnd, odMat); m.position.set(x, y, z); m.scale.setScalar(r); m.renderOrder = 6; m.frustumCulled = false; ata.add(m); return m; }
function təyyarəQur() {
  const y = yerAç.hava, h = y.h, yn = y.don, irəli = [Math.cos(yn), -Math.sin(yn)], yan = [Math.sin(yn), Math.cos(yn)], s = .0023 * .55, o = [y.x + yan[0] * 125 * s, y.z + yan[1] * 125 * s];
  const n = (u, v, q) => new Vector3(o[0] + irəli[0] * u + yan[0] * v, h + q, o[1] + irəli[1] * u + yan[1] * v);
  const yol = new CatmullRomCurve3([n(-.22, 0, .012), n(0, 0, .013), n(.2, 0, .02), n(.7, .05, .22), n(1.6, .9, .7), n(1, 3.2, 1.3), n(-3, 4.5, 1.9), n(-9, 3, 2.6), n(-13, -2, 3.2), n(-9, -6, 3.2), n(-3.5, -4, 2), n(-2.6, -1.2, .9), n(-1.5, -.1, .35), n(-.5, 0, .07)], true, 'centripetal');
  const q = new Group(); ağ(MODEL.teyyare.g, q); q.scale.setScalar(.36); səhnə.add(q); const iz = [];
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(180), 3)); const l = new Line(g, new LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .45 })); l.frustumCulled = false; səhnə.add(l);
  oynaq.təyyarə = { q, yol, u: yol.getLength(), iz, l };
}
function kanatQur(a, b) {
  const n = 7, d = [], don = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
  for (let i = 0; i < n; i++) { const x = keç(a[0], b[0], i / (n - 1)), z = keç(a[1], b[1], i / (n - 1)), y = hündürlük(x, z), m = ağ(MODEL.direk.g, yaxınDəst); m.scale.setScalar(.42); m.position.set(x, y + .04, z); m.rotation.y = don + Math.PI / 2; d.push(new Vector3(x, y + .04 + .22 * .42, z)); }
  const xətt = t => { const f = sıx(t, 0, .99999) * (n - 1), i = f | 0, u = f - i, v = d[i].clone().lerp(d[i + 1], u); v.y -= Math.sin(u * Math.PI) * .03; return v; }, yan = new Vector3(Math.sin(don), 0, Math.cos(don)).multiplyScalar(2.3 * .022 * .42);
  for (const s of [-1, 1]) { const p = []; for (let i = 0; i <= 90; i++) p.push(xətt(i / 90).addScaledVector(yan, s)); yaxınDəst.add(new Line(new BufferGeometry().setFromPoints(p), new LineBasicMaterial({ color: 0x22282b }))); }
  const k = []; for (let i = 0; i < 16; i++) { const m = ağ(MODEL.kabina.g, yaxınDəst); m.scale.setScalar(.5); m.rotation.y = don; k.push(m); } oynaq.kabina.push({ k, xətt, yan });
}
function yeniYerlərQur() {
  const ç = yerAç.carx, p = ağ(MODEL.carx_teker.g, ç.q); p.position.set(...MODEL.carx_teker.mərkəz); oynaq.çərx = p;
  oynaq.qabar = []; const v = yerAç.vulkan.q, g = new SphereGeometry(1, 14, 8, 0, 7, 0, 1.57), m = new MeshStandardMaterial({ color: 0x4a4d50, roughness: .18 }); for (const [x, y, z, r] of [[0, 8.4, 0, 2.2], [1, 8.4, .8, 1.4], [24, 4.15, -9, 1.4], [-20, 2.75, -16, 1.1], [-.9, 8.4, -1.1, 1.0]]) { const q = new Mesh(g, m); q.position.set(x * .0055, y * .0055, z * .0055); v.add(q); oynaq.qabar.push([q, r * .0055, Math.random() * 6]); }
  const b = yerAç.t_yanarbulaq; odYandır(b.x, b.h, b.z, .06, yaxınDəst); odYandır(b.x + .02, b.h, b.z + .01, .035, yaxınDəst);
  const f = new InstancedMesh(MODEL.flaminqo.g, binaMat, 46), M = new Matrix4(), Q = new Quaternion(), c = yerAç.t_qizilagac; oynaq.flaminqo = []; for (let i = 0; i < 46; i++) oynaq.flaminqo.push([c.x + (Math.random() - .5) * .55, c.z + (Math.random() - .5) * .4, Math.random() * 6.3, .30 + Math.random() * .12]); f.frustumCulled = false; f.castShadow = true; yaxınDəst.add(f); oynaq.flaminqoT = f;
}
function yeniYerlərHərəkət(t) {
  oynaq.çərx.rotation.z = t * .16; for (const [q, r, f] of oynaq.qabar) { const u = (t * .45 + f) % 1; q.scale.set(r * yumşaq(0, .8, u), r * .9 * yumşaq(0, .8, u), r * yumşaq(0, .8, u)); q.visible = u < .93; }
  oynaq.flaminqo.forEach((a, i) => { QQ.setFromAxisAngle(OX, a[2] + Math.sin(t * .3 + i) * .5); oynaq.flaminqoT.setMatrixAt(i, MM.compose(VV.set(a[0] + Math.sin(t * .12 + i) * .015, -.012, a[1]), QQ, SS.setScalar(a[3]))); }); oynaq.flaminqoT.instanceMatrix.needsUpdate = true;
}
function maşınQur() {
  const yollar = VEKTOR.yol.map(p => { const u = [0]; for (let i = 1; i < p.length; i++) u.push(u[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, u, c: u[u.length - 1] }; }), cəm = yollar.reduce((a, b) => a + b.c, 0), n = telefon ? 260 : 460;
  const t = new InstancedMesh(MODEL.masin.g, binaMat, n), l = []; for (let i = 0; i < n; i++) { let r = Math.random() * cəm, k = 0; while (r > yollar[k].c) { r -= yollar[k].c; k++; } l.push({ y: yollar[k], s: r, v: (Math.random() < .5 ? -1 : 1) * (.05 + Math.random() * .05) }); }
  t.frustumCulled = false; t.castShadow = false; səhnə.add(t);
  const g = new BufferGeometry(), P = new Float32Array(n * 3), C = new Float32Array(n * 3); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('color', new BufferAttribute(C, 3));
  const dk = document.createElement('canvas'); dk.width = dk.height = 32; const dc = dk.getContext('2d'), dg = dc.createRadialGradient(16, 16, 1, 16, 16, 16); dg.addColorStop(0, '#fff'); dg.addColorStop(.35, 'rgba(255,255,255,.75)'); dg.addColorStop(1, 'rgba(255,255,255,0)'); dc.fillStyle = dg; dc.fillRect(0, 0, 32, 32);
  const m = new PointsMaterial({ map: new CanvasTexture(dk), size: 3, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending }); const nöqtə = new Points(g, m); nöqtə.frustumCulled = false; nöqtə.renderOrder = 5; səhnə.add(nöqtə);
  oynaq.maşın = { t, l, P, C, g, m };
}
let buludlar, yağıntı;
function havaQur() {
  const m = new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...ortaq(), uSol: { value: 1 }, uIsiq: { value: new Color(1, 1, 1) } },
    vertexShader: 'varying vec2 vU;varying float vF;void main(){vU=uv;vF=instanceMatrix[3].x*3.1+instanceMatrix[3].z;vec4 m=viewMatrix*modelMatrix*vec4(instanceMatrix[3].xyz,1.);m.xy+=position.xy*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));gl_Position=projectionMatrix*m;}',
    fragmentShader: `varying vec2 vU;varying float vF;uniform float uSol;uniform vec3 uIsiq;${ortaqBəyan}${KÜY}void main(){vec2 p=(vU-.5)*2.;float n=kuy4(vU*3.2+vF+uVaxt*.015);float a=smoothstep(1.,.15,length(p*vec2(1.,1.25))+(.5-n)*1.35);vec3 c=mix(vec3(.62,.68,.75),vec3(1.),smoothstep(-.7,.5,p.y+n*.8));gl_FragColor=vec4(c*uIsiq,a*.62*uSol);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const n = 120; buludlar = new InstancedMesh(new PlaneGeometry(1, 1), m, n); buludlar.frustumCulled = false; buludlar.renderOrder = 8; const M = new Matrix4(); let k = 0;
  while (k < n) { const cx = -30 + Math.random() * 62, cz = -21 + Math.random() * 44, s = 1 + Math.random() * 1.5; for (let i = 0; i < 6 && k < n; i++, k++) { M.makeScale(2.6 * s, 1.35 * s, 1); M.setPosition(cx + (Math.random() - .5) * 3 * s, 4.0 + Math.random() * .5, cz + (Math.random() - .5) * 1.4 * s); buludlar.setMatrixAt(k, M); } }
  səhnə.add(buludlar);
  const N = telefon ? 1400 : 2600, P = new Float32Array(N * 6), F = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const x = Math.random(), y = Math.random(), z = Math.random(); for (const e of [0, 1]) { P.set([x, y, z], (i * 2 + e) * 3); F[i * 2 + e] = e; } }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('uc', new BufferAttribute(F, 1));
  const u = { ...ortaq(), uM: { value: new Vector3() }, uO: { value: 1 }, uG: { value: 0 }, uK: { value: 0 } };
  const vs = q => `attribute float uc;uniform vec3 uM;uniform float uVaxt,uO;varying float vA;void main(){vec3 p=position;float t=uVaxt*${q ? '.16' : '1.5'};p.y=fract(p.y-t*(.7+.6*fract(p.x*17.3)));${q ? 'p.x+=sin(uVaxt*.8+p.z*40.)*.012;p.z+=cos(uVaxt*.7+p.x*40.)*.012;' : ''}vA=smoothstep(0.,.15,p.y)*smoothstep(1.,.8,p.y);vec3 w=uM+(p-vec3(.5,.12,.5))*uO*vec3(2.,1.,2.);${q ? '' : 'w+=vec3(.02,.075,.01)*uO*uc;'}gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);gl_PointSize=${q ? '(2.+3.*fract(p.x*91.))*1.6' : '1.'};}`;
  const fs = q => `uniform float uG,uGece;varying float vA;void main(){float a=vA*uG;${q ? 'a*=smoothstep(.5,.1,length(gl_PointCoord-.5));' : 'a*=.34;'}gl_FragColor=vec4(${q ? 'vec3(1.)' : 'vec3(.78,.86,.92)'}*mix(1.,.45,uGece),a);}`;
  const y = new LineSegments(g, new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: vs(false), fragmentShader: fs(false) })), qu = { ...u, uG: { value: 0 } }, q = new Points(g, new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: qu, vertexShader: vs(true), fragmentShader: fs(true) }));
  y.frustumCulled = q.frustumCulled = false; y.renderOrder = q.renderOrder = 9; səhnə.add(y, q); yağıntı = { y, q, u, qu };
}
const hal = { saat: 16.2, axır: false, hava: 'aciq', yaş: 0, qar: 0, bulud: .42, seçili: 'olke', gəzinti: false };
const R = (...a) => new Color(...a.map(v => v / 255)).convertSRGBToLinear();
const PALİTRA = [ 
  [-.35, R(30, 46, 72), R(8, 14, 32), R(150, 178, 232), 1.25, .75], [-.10, R(62, 66, 98), R(18, 26, 56), R(150, 165, 220), .9, .7], [0, R(232, 148, 104), R(66, 88, 140), R(255, 140, 72), 1.1, .55],
  [.16, R(244, 206, 164), R(92, 138, 190), R(255, 190, 122), 2.9, .8], [.45, R(206, 224, 234), R(74, 134, 194), R(255, 234, 206), 3.7, 1.0], [1, R(196, 220, 236), R(60, 122, 190), R(255, 246, 232), 3.9, 1.05]];
const ara = new Color(), boz = new Color();
function göyüHesabla() {
  const f = (hal.saat - 6) / 12 * Math.PI, s = Math.sin(f); let i = 0; while (i < PALİTRA.length - 2 && s > PALİTRA[i + 1][0]) i++;
  const a = PALİTRA[i], b = PALİTRA[i + 1], t = sıx((s - a[0]) / (b[0] - a[0]), 0, 1), tut = Math.max(hal.yaş, hal.qar * .75);
  D.gecə.value = 1 - yumşaq(-.10, .14, s); D.hava.value.copy(a[1]).lerp(b[1], t); D.zenit.value.copy(a[2]).lerp(b[2], t);
  const p = (D.hava.value.r + D.hava.value.g + D.hava.value.b) / 3; boz.setRGB(p * .78, p * .84, p * .9); D.hava.value.lerp(boz, tut * .75); boz.multiplyScalar(.7); D.zenit.value.lerp(boz, tut * .8);
  günəş.color.copy(a[3]).lerp(b[3], t); günəş.intensity = keç(a[4], b[4], t) * (1 - tut * .72); səma.intensity = keç(a[5], b[5], t) * 1.5; səma.color.copy(D.zenit.value).lerp(ara.set(0xffffff), .45); səma.groundColor.copy(D.hava.value).multiplyScalar(.45);
  const gündüz = s > -.07, h = gündüz ? Math.max(.13, s * .92) : .75, az = gündüz ? f : 2.2, k = Math.sqrt(1 - Math.min(.96, h * h));
  D.günYön.value.set(Math.cos(az) * k, h, (gündüz ? .55 : .3) * k).normalize(); D.günRəng.value.copy(günəş.color).multiplyScalar(gündüz ? (1 - tut * .9) * yumşaq(-.07, .1, s) + .05 : .12);
  çəkən.toneMappingExposure = keç(.86, 1.12, D.gecə.value); səhnə.environmentIntensity = keç(.75, .5, D.gecə.value); D.saat.value = hal.saat; D.yaş.value = hal.yaş; D.qar.value = hal.qar; D.bulud.value = hal.bulud;
  if (oynaq.bayraq) oynaq.bayraq.emissiveIntensity = D.gecə.value * .45;
}
const idarə = new MapControls(kamera, EKRAN); idarə.enableDamping = true; idarə.dampingFactor = .07; idarə.minDistance = .55; idarə.maxPolarAngle = 1.38; idarə.zoomSpeed = 1.1; idarə.autoRotateSpeed = .55; idarə.zoomToCursor = !telefon;
let uçuş = null, sonToxunuş = 0, ölkəUzaqlıq = 60;
const dayaq = q => new Spherical().setFromVector3(q);
function ölkəBax() { const n = kamera.aspect, f = Math.tan(kamera.fov * Math.PI / 360); ölkəUzaqlıq = Math.max(27 / (f * n) * (n < 1 ? .93 : .98), 24 / f * (n < 1.6 ? .9 : .76)); if (!hal.mrk) idarə.maxDistance = ölkəUzaqlıq * 1.25; return { m: new Vector3(n < 1 ? -.4 : 0, 0, n < 1 ? 2.2 : 1.6), uz: ölkəUzaqlıq, az: n < 1 ? 0 : .02, qt: n < 1 ? .68 : .70 }; }
function uç(hədəf, uz, az, qt, m = 2.6) {
  const s = dayaq(kamera.position.clone().sub(idarə.target)); let da = az - s.theta; da = Math.atan2(Math.sin(da), Math.cos(da));
  uçuş = { t: 0, m: sakit ? .01 : m, a: idarə.target.clone(), b: hədəf, r0: s.radius, r1: uz, az0: s.theta, da, q0: s.phi, q1: qt, qövs: Math.min(1.1, hədəf.distanceTo(idarə.target) / 26) }; idarə.enabled = false; idarə.autoRotate = false;
}
function yerəUç(açar, m) {
  if (açar.startsWith('r_')) return rejim(açar.slice(2)); const ş = kimin[açar]; if (ş && hal.mrk !== ş) return rejim(ş, () => yerəUç(açar)); if (hal.mrk && açar === 'olke') return rejim(false); if (hal.mrk && !ş) return rejim(false, () => yerəUç(açar));
  const y = hal.mrk ? mAç[açar] : yerAç[açar]; if (!y) return; if (açar === 't_qizilagac') y.h = 0; if (hal.mrk) y.h = hündürlük(y.x, y.z); hal.seçili = açar; lövhə(açar === 'olke' ? null : y); seçimiGöstər();
  if (açar === 'olke') { const b = ölkəBax(); return uç(b.m, b.uz, b.az, b.qt, m); }
  const k = kamera.aspect < 1 ? (y.ümumi ? 1.3 : 1.4) : 1.05; const h = new Vector3(y.x, y.h + (y.gör.h || 0), y.z); if (açar === 'qebele') { h.x += .12; h.z -= .45; h.y += .1; }
  uç(h, y.gör.uz * k, y.gör.az, y.gör.qt, m);
}
function kameraAddım(dt) {
  if (uçuş) {
    const u = uçuş; u.t = Math.min(1, u.t + dt / u.m); const t = u.t < .5 ? 4 * u.t ** 3 : 1 - (-2 * u.t + 2) ** 3 / 2; idarə.target.lerpVectors(u.a, u.b, t);
    const r = Math.exp(keç(Math.log(u.r0), Math.log(u.r1), t)) * (1 + Math.sin(Math.PI * t) * u.qövs * (u.r1 < 20 && u.r0 < 20 ? 3 : .3)); kamera.position.setFromSpherical(new Spherical(r, keç(u.q0, u.q1, t) * (1 - .25 * Math.sin(Math.PI * t) * u.qövs), u.az0 + u.da * t)).add(idarə.target);
    if (u.t >= 1) { uçuş = null; idarə.enabled = true; if (hal.seçili !== 'olke' && !sakit) idarə.autoRotate = true; }
    kamera.lookAt(idarə.target);
  } else {
    const h = idarə.target; if (hal.mrk) { h.x = sıx(h.x, -11.5, 10.5); h.z = sıx(h.z, -6.5, hal.mrk === 'susa' ? 12 : 7); } else { h.x = sıx(h.x, -26, 31); h.z = sıx(h.z, -19, 21); } const uz = kamera.position.distanceTo(h);
    if (hal.seçili === 'olke' || sonToxunuş > vaxtSeçim) { const y = hündürlük(h.x, h.z) * (hal.mrk ? 1 : yumşaq(40, 6, uz)); const d = (y - h.y) * Math.min(1, dt * 4); h.y += d; kamera.position.y += d; }
    idarə.update(dt);
  }
  const p = kamera.position, y = hündürlük(p.x, p.z) + (hal.mrk ? .035 : .06); if (p.y < y) p.y = y;
  const uz = p.distanceTo(idarə.target); kamera.near = Math.max(hal.mrk ? .008 : .02, uz * .03); kamera.far = uz * 6 + 90; kamera.updateProjectionMatrix(); return uz;
}
let vaxtSeçim = 0;
['pointerdown', 'wheel'].forEach(h => EKRAN.addEventListener(h, () => { if (açıqBölmə) bölməAç(açıqBölmə); sonToxunuş = performance.now(); idarə.autoRotate = false; if (hal.gəzinti) gəzinti(false); if (uçuş && uçuş.t > .15) { uçuş = null; idarə.enabled = true; } }, { passive: true }));
const yazıYeri = tap('yazilar'), yazılar = [];
function yazı(ad, x, y, z, sinif, uzMax, uzMin, çəki, açar) { const e = document.createElement(açar ? 'button' : 'span'); e.className = 'yazi ' + sinif; e.textContent = dil(ad); if (açar) e.onclick = () => yerəUç(açar); yazıYeri.append(e); yazılar.push({ e, v: new Vector3(x, y, z), uzMax, uzMin, çəki, açar, g: false, w: 0 }); return yazılar[yazılar.length - 1]; }
function yazılarıQur() {
  const böyük = { Bakı: 9, Gəncə: 8, Naxçıvan: 8, Şəki: 7, Lənkəran: 7, Mingəçevir: 6, Şuşa: 7, Quba: 6, Şamaxı: 6, Zaqatala: 6, Şirvan: 5, Ağdam: 5, Yevlax: 4, Bərdə: 4, Sumqayıt: 4, Qəbələ: 5, Xankəndi: 5 }, açar = { Bakı: 'baki', Gəncə: 'nizami', Naxçıvan: 'momine', Şəki: 'seki', Lənkəran: 'lenkeran', Mingəçevir: 's_mingecevir', Şuşa: 'susa', Quba: 'quba', Qəbələ: 's_qebele', Sumqayıt: 's_sumqayit', Xankəndi: 's_xankendi', Şirvan: 's_sirvan', Yevlax: 's_yevlax', Şamaxı: 'samaxi', Zaqatala: 'zaqatala', Ağdam: 'agdam', Bərdə: 'berde' }, var_ = {};
  for (const [ad, a, b, r] of SEHER) { if (var_[ad]) continue; var_[ad] = 1; const [x, z] = yer(a, b), k = böyük[ad]; yazı(ad, x, hündürlük(x, z) + .05, z + r * .6 + (k >= 6 && açar[ad] ? .5 : 0), k >= 6 ? 'seher bas' : 'seher', k >= 6 ? 400 : k ? 48 : 24, 3.2, k || 2, açar[ad]); }
  for (const y of YERLƏR) if (y.q || ['yanardag', 'xizi', 't_yanarbulaq', 't_nohur', 't_goygol', 't_qizilagac'].includes(y.açar)) { const üst = y.r ? (y.r.center.y + y.r.radius * .8) * (y.y || 1) : .12; y.yazı = yazı(y.başlıq.replace(/, (Gəncə|Naxçıvan|Lənkəran|Sumqayıt|Qəbələ|Şəki|Astara)$/, ''), y.x, y.h + üst + .05, y.z, 'abide', y.açar === 'platforma' ? 30 : 9, 0, 5, y.açar); }
  for (const [ad, a, b, m] of [['Bazardüzü', 47.858, 41.224, 4466], ['Şahdağ', 48.005, 41.27, 4243], ['Babadağ', 48.29, 41.02, 3629], ['Gamışdağ', 46.34, 40.295, 3724], ['Kəpəz', 46.33, 40.375, 3066], ['Qapıcıq', 46.03, 39.16, 3906]]) { const [x, z] = yer(a, b); const e = yazı(ad, x, hündürlük(x, z) + .06, z, 'zirve', ad === 'Bazardüzü' ? 34 : 24, 0, 3); const k = document.createElement('small'); k.textContent = m + ' m'; e.e.append(k); }
  for (const [ad, a, b, uz] of [['Xəzər dənizi', 50.45, 39.35, 400], ['Kür', 48.35, 40.09, 22], ['Araz', 47.6, 39.55, 22], ['Mingəçevir su anbarı', 46.75, 40.9, 20], ['Qızılağac körfəzi', 49.05, 39.1, 18]]) { const [x, z] = yer(a, b); yazı(ad, x, .1 + Math.max(0, hündürlük(x, z)), z, 'su' + (uz === 400 ? ' iri' : ''), uz, 2, 1); }
}
const ek = new Vector3();
function yazılarıYenilə(uz) {
  const E = EKRAN.clientWidth, H = EKRAN.clientHeight, tut = []; const alt = tap('alt').getBoundingClientRect().top; const l = tap('lovhe'); const lr = l.hidden ? null : l.getBoundingClientRect();
  yazılar.sort((a, b) => b.çəki - a.çəki);
  for (const y of yazılar) {
    let g = !!y.mrk === !!hal.mrk && uz < y.uzMax && uz > y.uzMin && D.qalx.value > .9 && !(y.açar === hal.seçili && y.e.classList.contains('abide'));
    if (g) {
      ek.copy(y.v); if (y.q) ek.y = y.q(); const məs = ek.distanceTo(kamera.position); ek.project(kamera); const px = (ek.x + 1) / 2 * E, py = (1 - ek.y) / 2 * H; if (!y.w) { y.w = y.e.offsetWidth || y.e.textContent.length * 7; }
      const aş = y.açar && !y.e.classList.contains('abide') && uz > 20 ? 30 : 0, q = [px - y.w / 2 - 4, py - 22 + aş, px + y.w / 2 + 4, py + 4 + aş]; g = ek.z < 1 && q[0] > -10 && q[2] < E + 10 && q[1] > 56 && q[3] < alt - 4 && məs < y.uzMax * 1.5 && (uz > 20 || məs < uz * 4) && !(lr && q[0] < lr.right && q[2] > lr.left && q[1] < lr.bottom && q[3] > lr.top) && !tut.some(t => q[0] < t[2] && q[2] > t[0] && q[1] < t[3] && q[3] > t[1]);
      if (g) { tut.push(q); y.e.style.transform = `translate(${px.toFixed(1)}px,${(py + aş).toFixed(1)}px) translate(-50%,-100%)`; }
    }
    if (g !== y.g) { y.g = g; y.e.classList.toggle('acik', g); }
  }
}
let bas = null; const şüa = new Raycaster(); let rayonXətt = null;
EKRAN.addEventListener('pointerdown', e => { bas = [e.clientX, e.clientY, performance.now()]; });
EKRAN.addEventListener('pointerup', e => {
  if (!bas || Math.hypot(e.clientX - bas[0], e.clientY - bas[1]) > 8 || performance.now() - bas[2] > 450) return;
  const k = EKRAN.getBoundingClientRect(); şüa.setFromCamera(new Vector2((e.clientX - k.left) / k.width * 2 - 1, 1 - (e.clientY - k.top) / k.height * 2), kamera);
  if (hal.mrk) return mərkəzToxun(); let ən = null, d = 1e9; const m = new Vector3(), o = şüa.ray;
  for (const y of YERLƏR) if (y.q && y.q.visible) { const s = y.q.scale.x; m.copy(y.r.center).multiplyScalar(s).applyEuler(y.q.rotation).add(y.q.position); if (o.distanceToPoint(m) < Math.max(y.r.radius * s * .75, m.distanceTo(o.origin) * .018)) { const u = m.distanceTo(o.origin); if (u < d) { d = u; ən = y; } } }
  if (ən) return yerəUç(ən.açar);
  const p = o.origin.clone(), n = o.direction; let t = 0; for (let i = 0; i < 400; i++) { const f = p.y - hündürlük(p.x, p.z); if (f < .004 || t > 300) break; const a = Math.max(.006, f * .45); t += a; p.addScaledVector(n, a); }
  rayonSeç(p.x, p.z);
});
const içində = (h, x, z) => { let c = false; for (let i = 0, j = h.length - 1; i < h.length; j = i++) if ((h[i][1] > z) !== (h[j][1] > z) && x < (h[j][0] - h[i][0]) * (z - h[i][1]) / (h[j][1] - h[i][1]) + h[i][0]) c = !c; return c; };
const ŞƏHƏR_ADI = ['Bakı', 'Gəncə', 'Sumqayıt', 'Mingəçevir', 'Naftalan', 'Şirvan', 'Xankəndi', 'Naxçıvan'];
function rayonSil() { if (rayonXətt) { səhnə.remove(rayonXətt); rayonXətt.traverse(o => o.geometry && o.geometry.dispose()); rayonXətt = null; } }
function rayonSeç(x, z) {
  rayonSil(); const r = VEKTOR.rayon.find(q => q[1].some(h => içində(h, x, z))); if (!r) { lövhə(null); return; }
  rayonXətt = new Group(); const m = new MeshBasicMaterial({ color: 0xffc845, side: DoubleSide, transparent: true, opacity: .95, depthTest: false }), en = kamera.position.distanceTo(idarə.target) * .0022;
  for (const h of r[1]) {
    const p = []; for (let i = 0; i < h.length - 1; i++) { const [a, b] = h[i], [c, e] = h[i + 1], n = Math.max(1, Math.ceil(Math.hypot(c - a, e - b) / .12)); for (let k = 0; k < n; k++) p.push([keç(a, c, k / n), keç(b, e, k / n)]); }
    const v = [], ü = [], n = p.length; for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], c = p[(i + 1) % n]; let dx = c[0] - a[0], dz = c[1] - a[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const y = hündürlük(p[i][0], p[i][1]) + .012; v.push(p[i][0] - dz * en, y, p[i][1] + dx * en, p[i][0] + dz * en, y, p[i][1] - dx * en); const q = i * 2, s = ((i + 1) % n) * 2; ü.push(q, q + 1, s, s, q + 1, s + 1); }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(v, 3)); g.setIndex(ü); const t = new Mesh(g, m); t.renderOrder = 7; rayonXətt.add(t);
  }
  səhnə.add(rayonXətt); const ad = r[0]; const şəhər = YERLƏR.filter(y => y.uz && y.başlıq && r[1].some(h => içində(h, y.x, y.z)) && y.açar !== 'baki').map(y => y.başlıq.split(',')[0]);
  lövhə({ başlıq: ŞƏHƏR_ADI.includes(ad) ? ad : dil('{ad} rayonu').replace('{ad}', ad), mətn: şəhər.length ? dil('Burada:') + ' ' + şəhər.slice(0, 5).join(', ') + '.' : 'Yaxından baxmaq üçün xəritəni böyüdün.' }, true);
}
const $ = i => tap(i);
function lövhə(y, rayon) { const l = $('lovhe'); if (!rayon) rayonSil(); if (!y) { l.hidden = true; return; } $('lovheAd').textContent = dil(y.başlıq); $('lovheMetn').textContent = dil(y.mətn); $('kec').hidden = !!hal.mrk || !KEÇİD[y.açar]; l.hidden = false; }
const KEÇİD = { baki: 'r_baki', alov: 'm_alov', qala: 'm_qiz', bayraq: 'r_baki', s_gence: 'r_gence', gencemescid: 'gn_mescid', nizami: 'r_gence', s_sumqayit: 'r_sumqayit', goyercin: 'sm_goyercin', s_naxcivan: 'r_naxcivan', momine: 'nx_momine', s_seki: 'r_seki', seki: 'sk_saray', s_susa: 'r_susa', susa: 'su_yuxari' };
$('kec').onclick = () => yerəUç(KEÇİD[hal.seçili]);
$('bagla').onclick = () => { lövhə(null); };
function seçimiGöstər() { vaxtSeçim = performance.now(); for (const b of $('yerler').children) { const s = b.dataset.b ? !hal.mrk && BÖLMƏ[b.dataset.b].includes(hal.seçili) && !(b.nextElementSibling && 0) : b.dataset.a === hal.seçili; b.setAttribute('aria-current', s); if (s) { const k = $('yerler'); k.scrollTo({ left: b.offsetLeft - k.clientWidth / 2 + b.offsetWidth / 2, behavior: sakit ? 'auto' : 'smooth' }); } } }
for (const [k, ad] of Object.entries(ŞƏHƏR)) yerAç['r_' + k] = { açar: 'r_' + k, ad };
const BÖLMƏ = {
  'Real mərkəzlər': Object.keys(ŞƏHƏR).map(k => 'r_' + k),
  'Şəhərlər': ['baki', 's_gence', 's_sumqayit', 's_naxcivan', 's_mingecevir', 's_seki', 's_lenkeran', 's_susa', 's_xankendi', 's_sirvan', 's_quba', 's_qebele', 'samaxi', 's_yevlax', 'agdam', 'zaqatala', 'berde'],
  'Tarixi yerlər': ['seki', 'momine', 'nizami', 'gencemescid', 'susa', 'xudaferin', 'qobustan', 'xinaliq', 'elince', 'qarabaglar', 'diribaba', 'kis', 'quba', 'lenkeran', 'atesgah'],
  'Təbiət və istirahət': ['t_bazarduzu', 'sahdag', 'qebele', 't_goygol', 't_nohur', 'carx', 'vulkan', 'yanardag', 't_yanarbulaq', 'naftalan', 't_qizilagac', 'xizi', 'bend'],
  'Bakı və Abşeron': ['alov', 'qala', 'heyder', 'bayraq', 'teleq', 'aypara', 'socar', 'stadion', 'goyercin', 'hava', 'platforma']
};
const TAM_AD = { nizami: 'Nizami məqbərəsi', momine: 'Möminə Xatun türbəsi', seki: 'Şəki Xan Sarayı', susa: 'Yuxarı Gövhər Ağa', quba: 'Quba Cümə məscidi', lenkeran: 'Dairəvi qala', bend: 'Mingəçevir SES', qebele: 'Tufandağ kanat yolu', baki: 'Bakı' };
let açıqBölmə = null;
function bölməAç(ad) {
  const p = $('siyahi'); açıqBölmə = açıqBölmə === ad ? null : ad; p.hidden = !açıqBölmə; for (const b of $('yerler').children) if (b.dataset.b) b.setAttribute('aria-expanded', b.dataset.b === açıqBölmə); if (!açıqBölmə) return; lövhə(null);
  p.replaceChildren(...BÖLMƏ[ad].map(k => { const y = yerAç[k], b = document.createElement('button'); b.textContent = TAM_AD[k] || y.ad; b.dataset.a = k; b.setAttribute('aria-current', k === hal.seçili); b.onclick = () => { gəzinti(false); bölməAç(ad); yerəUç(k); }; return b; })); p.scrollTop = 0;
}
function çip(ad, açar, sinif) { const b = document.createElement('button'); b.textContent = dil(ad); b.dataset.a = açar; if (sinif) b.className = sinif; b.onclick = () => { gəzinti(false); if (açıqBölmə) bölməAç(açıqBölmə); yerəUç(açar); }; return b; }
function çipQur() {
  if (açıqBölmə) bölməAç(açıqBölmə);
  $('yerler').replaceChildren(...(hal.mrk ? MƏKAN.map(y => çip(y.ad, y.açar)) : [çip('Ölkə', 'olke'), ...Object.keys(BÖLMƏ).map(ad => { const b = document.createElement('button'); b.textContent = dil(ad); b.dataset.b = ad; b.className = 'bolme' + (ad === 'Real mərkəzlər' ? ' yeni' : ''); b.setAttribute('aria-expanded', false); b.onclick = () => bölməAç(ad); return b; })])); $('yerler').scrollLeft = 0;
}
çipQur();
const qövs = $('gunes'), saatYaz = () => { const s = Math.floor(hal.saat) % 24, d = Math.floor(hal.saat % 1 * 60); $('saat').textContent = `${String(s).padStart(2, '0')}:${String(d).padStart(2, '0')}`; $('vaxt').value = hal.saat; const t = hal.saat / 24, x = 10 + t * 300, y = 30 - Math.sin((hal.saat - 6) / 12 * Math.PI) * 20; qövs.style.left = (x / 320 * 100) + '%'; qövs.style.top = (y / 60 * 100) + '%'; const g = hal.saat > 5.7 && hal.saat < 18.3; $('gunDisk').style.display = g ? '' : 'none'; $('ayDisk').style.display = g ? 'none' : ''; $('vaxt').setAttribute('aria-valuetext', $('saat').textContent); };
$('vaxt').oninput = e => { hal.saat = Math.min(23.99, +e.target.value); axın(false); saatYaz(); };
function axın(v) { hal.axır = v; $('axin').setAttribute('aria-pressed', v); }
$('axin').onclick = () => axın(!hal.axır);
for (const b of kok.querySelectorAll('[data-hava]')) b.onclick = () => { hal.hava = b.dataset.hava; for (const q of kok.querySelectorAll('[data-hava]')) q.setAttribute('aria-pressed', q === b); };
let gəzTaym = 0, gəzSıra = 0; const GƏZİNTİ = ['alov', 'heyder', 'platforma', 's_sumqayit', 'qobustan', 'vulkan', 'samaxi', 'quba', 'sahdag', 'xinaliq', 'qebele', 'seki', 'zaqatala', 's_mingecevir', 's_gence', 't_goygol', 'agdam', 'susa', 'elince', 'momine', 'xudaferin', 'lenkeran', 't_qizilagac', 'olke'];
function gəzinti(v) { if (hal.gəzinti === v) return; hal.gəzinti = v; $('gez').setAttribute('aria-pressed', v); $('gez').lastElementChild.textContent = dil(v ? 'Dayan' : 'Gəzinti'); if (v) { gəzSıra = 0; gəzTaym = 0; } }
$('gez').onclick = () => gəzinti(!hal.gəzinti);
let bəstə, parıltı, parıltıOlar = true;
function ölç() { const e = EKRAN.parentElement.clientWidth, h = Math.max(120, EKRAN.parentElement.clientHeight - tap('alt').offsetHeight); EKRAN.style.height = h + 'px'; çəkən.setPixelRatio(sıxlıq); çəkən.setSize(e, h, false); kamera.aspect = e / h; kamera.fov = e < h ? 44 : 36; kamera.updateProjectionMatrix(); if (bəstə) { bəstə.setPixelRatio(sıxlıq); bəstə.setSize(e, h); } const b = ölkəBax(); if (!hal.mrk && hal.seçili === 'olke' && !uçuş && sonToxunuş <= vaxtSeçim && başladı) { idarə.target.copy(b.m); kamera.position.setFromSpherical(new Spherical(b.uz, b.qt, b.az)).add(b.m); } for (const y of yazılar) y.w = 0; }
function bəstəQur() { const h = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: telefon ? 2 : 4 }); bəstə = new EffectComposer(çəkən, h); bəstə.addPass(new RenderPass(səhnə, kamera)); parıltı = new UnrealBloomPass(new Vector2(256, 256), .5, .55, .8); bəstə.addPass(parıltı); bəstə.addPass(new OutputPass()); }
const köl = { x: 0, z: 0, u: 0, s: -9, k: 0 };
function kölgəYenilə(uz) {
  const u = sıx(Math.pow(1.25, Math.round(Math.log(uz * .72) / Math.log(1.25))), hal.mrk ? .5 : .7, hal.mrk ? 11 : 34), t = idarə.target, dəy = Math.abs(t.x - köl.x) + Math.abs(t.z - köl.z) > u * .06 || u !== köl.u || Math.abs(hal.saat - köl.s) > .03;
  if (!dəy && ++köl.k < (hal.mrk ? 4 : uz < 14 ? 3 : 20)) return; Object.assign(köl, { x: t.x, z: t.z, u, s: hal.saat, k: 0 });
  günəş.target.position.set(t.x, t.y, t.z); günəş.position.copy(D.günYön.value).multiplyScalar(u * 2 + 12).add(günəş.target.position); const c = günəş.shadow.camera; c.left = c.bottom = -u; c.right = c.top = u; c.near = .5; c.far = u * 4 + 26; c.updateProjectionMatrix(); günəş.shadow.normalBias = u * .0016; günəş.shadow.bias = -.0004; günəş.target.updateMatrixWorld(); çəkən.shadowMap.needsUpdate = true;
}
const MM = new Matrix4(), QQ = new Quaternion(), VV = new Vector3(), V2 = new Vector3(), SS = new Vector3(), OX = new Vector3(0, 1, 0);
function hərəkət(t, dt, uz) {
  for (const [b, c, f] of oynaq.pompa) { b.rotation.z = Math.sin(t * 1.8 + f) * .24; c.rotation.z = t * 1.8 + f; }
  for (const [p, v, q, i] of oynaq.kulek) { p.rotation.z = t * v * (hal.hava === 'aciq' ? 1 : 1.8); q.visible = i === 0 || uz < 30; q.scale.setScalar((i === 0 ? keç(.62, 3.2, yumşaq(12, 50, uz)) : .62) * D.boy.value); }
  for (const g of oynaq.gəmi) { const f = (t / g.m + g.f) % 1, u = f < .5 ? f * 2 : 2 - f * 2; g.q.position.lerpVectors(g.a, g.b, u); g.q.position.y = .012 + Math.sin(t * 1.1 + g.f * 9) * .003; const y = Math.atan2(-(g.b.z - g.a.z), g.b.x - g.a.x) + (f < .5 ? 0 : Math.PI); g.q.rotation.set(Math.sin(t * .9 + g.f * 5) * .02, y, Math.sin(t * .7) * .008); g.q.scale.setScalar(keç(.5, 1.7, yumşaq(8, 45, uz))); }
  const ty = oynaq.təyyarə; { const f = (t / 95) % 1, p = ty.yol.getPointAt(f), n = ty.yol.getPointAt((f + .003) % 1), s = ty.yol.getPointAt((f + .012) % 1); ty.q.position.copy(p); VV.subVectors(n, p); const y = Math.atan2(-VV.z, VV.x), m = Math.asin(sıx(VV.y / (VV.length() || 1), -.6, .6)); V2.subVectors(s, n); let d = Math.atan2(-V2.z, V2.x) - y; d = Math.atan2(Math.sin(d), Math.cos(d)); ty.q.rotation.set(sıx(-d * 2.4, -.5, .5), y, m, 'YXZ'); ty.q.scale.setScalar(keç(.34, 2.4, yumşaq(8, 45, uz)) * keç(.55, 1, yumşaq(0, .3, p.y - yerAç.hava.h))); const P = ty.l.geometry.attributes.position; for (let i = 0; i < 60; i++) { const r = ty.yol.getPointAt((f - i * .0011 + 1) % 1); P.setXYZ(i, r.x, r.y, r.z); } P.needsUpdate = true; ty.l.visible = p.y > yerAç.hava.h + .5; }
  if (yaxınDəst.visible) { yeniYerlərHərəkət(t); for (const k of oynaq.kabina) k.k.forEach((m, i) => { const f = (t * .035 + i / 16) % 1, u = f < .5 ? f * 2 : 2 - f * 2; m.position.copy(k.xətt(u)).addScaledVector(k.yan, f < .5 ? 1 : -1); m.rotation.z = Math.sin(t * 1.3 + i) * .05; }); }
  const m = oynaq.maşın, gc = D.gecə.value; m.t.visible = uz < 16; m.m.opacity = gc * .9; m.m.size = (uz < 6 ? 5 : uz < 20 ? 3.6 : 2.6) * sıxlıq; const s = sıx(uz * .16, .45, 1.3);
  if (uz < 16 || gc > .02) {
    m.l.forEach((a, i) => { a.s += a.v * dt; const y = a.y; if (a.s > y.c) a.s -= y.c; if (a.s < 0) a.s += y.c; let k = 1; while (k < y.u.length - 1 && y.u[k] < a.s) k++; const f = (a.s - y.u[k - 1]) / (y.u[k] - y.u[k - 1] || 1), p = y.p[k - 1], q = y.p[k]; let dx = q[0] - p[0], dz = q[1] - p[1]; const l = Math.hypot(dx, dz) || 1, yn = Math.sign(a.v); dx = dx / l * yn; dz = dz / l * yn; const x = keç(p[0], q[0], f) - dz * .010, z = keç(p[1], q[1], f) + dx * .010, h = hündürlük(x, z) + .004;
      if (m.t.visible) { QQ.setFromAxisAngle(OX, Math.atan2(-dz, dx)); m.t.setMatrixAt(i, MM.compose(VV.set(x, h, z), QQ, SS.setScalar(s))); }
      m.P[i * 3] = x; m.P[i * 3 + 1] = h + .012; m.P[i * 3 + 2] = z; const ön = (kamera.position.x - x) * dx + (kamera.position.z - z) * dz > 0; m.C[i * 3] = 1; m.C[i * 3 + 1] = ön ? .86 : .10; m.C[i * 3 + 2] = ön ? .62 : .05; });
    m.g.attributes.position.needsUpdate = m.g.attributes.color.needsUpdate = true; m.t.instanceMatrix.needsUpdate = true;
  }
  const L = yumşaq(Math.log(7), Math.log(ölkəUzaqlıq * .9), Math.log(uz)), sml = yumşaq(20, 13, uz);
  for (const y of YERLƏR) if (y.q) { const o = (y.əsas ? keç(y.y, y.u * sıx(ölkəUzaqlıq / 62, 1, 1.9), L) : y.y * sml) * Math.max(.0001, y.çıx === undefined ? 1 : y.çıx); y.q.visible = o > .01; y.q.scale.setScalar(o); }
  yaxınDəst.visible = uz < 22; meşəDəst.visible = uz < 27; binaDəst.visible = uz < 46;
  buludlar.position.x = Math.sin(t * .006) * 5; const bs = buludlar.material.uniforms; bs.uSol.value = keç(.55, 1, Math.max(hal.yaş, hal.qar)) * yumşaq(9, 26, uz) * keç(1, .5, gc); bs.uIsiq.value.copy(günəş.color).multiplyScalar(keç(.95, .10, gc)).lerp(D.hava.value, .35); buludlar.visible = bs.uSol.value > .01;
  yağıntıYenilə(uz);
}
function yağıntıYenilə(uz) {
  for (const [o, u, g] of [[yağıntı.y, yağıntı.u, hal.yaş], [yağıntı.q, yağıntı.qu, hal.qar]]) { u.uG.value = g; o.visible = g > .02; } yağıntı.u.uM.value.copy(idarə.target); yağıntı.u.uO.value = sıx(uz * .75, hal.mrk ? .5 : 1, 26);
}
let son = 0, zaman = 0, ölçüT = 0, ölçüN = 0, yazıT = 0, başladı = false, girişT = -1; 
function kadr(dt) {
  zaman += dt; D.vaxt.value = zaman; if (hal.axır) { hal.saat = (hal.saat + dt * .55) % 24; saatYaz(); }
  const q = Math.min(1, dt * 1.1); hal.yaş += ((hal.hava === 'yagis' ? 1 : 0) - hal.yaş) * q; hal.qar += ((hal.hava === 'qar' ? 1 : 0) - hal.qar) * q * .7; hal.bulud += ((hal.hava === 'aciq' ? .42 : .85) - hal.bulud) * q;
  if (girişT >= 0) { girişT += dt; const g = sakit ? 9 : girişT; D.qalx.value = 1 - Math.pow(1 - sıx(g / 2.2, 0, 1), 3); D.boy.value = sıx((g - 1.6) / 1.8, 0, 1); YERLƏR.forEach((y, i) => { const t = sıx((g - 1.5 - i * .05) / .9, 0, 1); y.çıx = t === 0 ? 0 : 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2); }); if (g > 5) { girişT = -1; YERLƏR.forEach(y => y.çıx = 1); köl.s = -9; } else köl.s = -9; }
  göyüHesabla(); const uz = kameraAddım(dt); (hal.mrk ? mərkəzHərəkət : hərəkət)(zaman, dt, uz); səmaKürə.position.copy(kamera.position);
  if (Math.abs(hal.saat - mühitSaat) > .25 || Math.abs(hal.yaş + hal.qar * 2 - (mühit ? mühit.hv : 9)) > .3) { mühitYenilə(); mühitSaat = hal.saat; mühit.hv = hal.yaş + hal.qar * 2; }
  kölgəYenilə(uz);
  if (hal.gəzinti && !uçuş && (gəzTaym -= dt) <= 0) { const l = hal.mrk ? [...MƏKAN.slice(2), MƏKAN[1]].map(m => m.açar) : GƏZİNTİ; yerəUç(l[gəzSıra % l.length], 4.2); gəzSıra++; gəzTaym = 6.5; }
  if (parıltıOlar && D.gecə.value > .12) { parıltı.strength = .55 * D.gecə.value; bəstə.render(); } else çəkən.render(səhnə, kamera);
  if ((yazıT += dt) > .03) { yazıT = 0; yazılarıYenilə(uz); }
}
function dövr(t) {
  növbə = 0; if (!canlı || !görünür) return; növbə = requestAnimationFrame(dövr); const dt = Math.max(0, Math.min(.1, (t - son) / 1000 || .016)); son = t; if (keçir) return; kadr(dt);
  ölçüT += dt; ölçüN++; if (ölçüT > 2.5) { const f = ölçüN / ölçüT; ölçüT = ölçüN = 0; if (girişT < 0 && f < 26) { if (sıxlıq > 1.05) { sıxlıq = Math.max(1, sıxlıq * .78); ölç(); } else if (parıltıOlar) parıltıOlar = false; else if (sıxlıq > .75) { sıxlıq = .75; ölç(); } } }
}
let MRK = null, MƏRKƏZ = null, torMrk = null, qurulan = null; const mrkDəst = new Group(); let mrkYaxın = new Group(), mO = {}; mrkDəst.visible = false; səhnə.add(mrkDəst);
const MƏKANLAR = {
  baki: [
  { açar: 'olke', ad: '‹ Ölkə' },
  { açar: 'm_umumi', ümumi: 1, ad: 'Mərkəz', x: -1.6, z: .6, gör: { uz: 15, az: .42, qt: .84 }, başlıq: 'Bakının mərkəzi', mətn: 'Küçələr və bina konturları realdır. Binaya toxunun: adı və mərtəbəsi çıxacaq.' },
  { açar: 'm_qiz', ad: 'Qız Qalası', x: -1.51, z: -1.27, gör: { uz: 1.35, az: 1.0, qt: 1.2, h: .13 }, başlıq: 'Qız Qalası', mətn: 'Təxminən 29 metrlik qüllə. Yan dayağı dənizə tərəf baxır.', yaz: .36 },
  { açar: 'm_saray', ad: 'Şirvanşahlar', x: -4.86, z: -1.38, gör: { uz: 1.7, az: .75, qt: .92, h: .06 }, başlıq: 'Şirvanşahlar Sarayı', mətn: 'İçərişəhərin ən yüksək yerində saray, Divanxana, türbə və Şah məscidi.', yaz: .34 },
  { açar: 'm_qosa', ad: 'Qoşa Qala', x: -2.30, z: -4.18, gör: { uz: 1.15, az: -2.7, qt: 1.2, h: .08 }, başlıq: 'Qoşa Qala qapısı', mətn: 'İçərişəhərin əsas girişi. Divarın bu hissəsi xəritədəndir, qərb hissəsi küçəyə görə təxmini çəkilib.', yaz: .24 },
  { açar: 'm_alov', ad: 'Alov Qüllələri', x: -10.54, z: 5.94, gör: { uz: 5.4, az: .95, qt: 1.22, h: .85 }, başlıq: 'Alov Qüllələri', mətn: 'Şəhərin üstündəki yamacda. Vaxtı axşama çəkin, fasad yanacaq.', yaz: 2.0 },
  { açar: 'm_fevvare', ad: 'Nizami bağı', x: -3.1, z: -4.7, gör: { uz: 2.3, az: .1, qt: 1.0 }, başlıq: 'Nizami heykəli və fəvvarələr', mətn: 'Bir tərəfdə İçərişəhərin divarı, o biri tərəfdə alış-veriş küçələri.', yaz: .2 },
  { açar: 'm_filar', ad: 'Filarmoniya', x: -6.51, z: .79, gör: { uz: 1.7, az: .55, qt: 1.05, h: .08 }, başlıq: 'Dövlət Filarmoniyası', mətn: 'Müslüm Maqomayev adına Filarmoniya və onun bağı.', yaz: .3 },
  { açar: 'm_venesiya', ad: 'Kiçik Venesiya', x: -2.75, z: 4.3, gör: { uz: 2.4, az: .5, qt: .9 }, başlıq: 'Kiçik Venesiya', mətn: 'Bulvardakı kanallar və adacıqlar.', yaz: .18 },
  { açar: 'm_xalca', ad: 'Xalça Muzeyi', x: -2.92, z: 5.65, gör: { uz: 2.0, az: .55, qt: 1.15, h: .1 }, başlıq: 'Azərbaycan Xalça Muzeyi', mətn: 'Bükülmüş xalça formasında bina.', yaz: .4 },
  { açar: 'm_yaxta', ad: 'Yaxt klub', x: .1, z: 4.1, gör: { uz: 2.6, az: .55, qt: 1.05 }, başlıq: 'Yaxta körpüsü', mətn: 'Bulvarın qarşısındakı körpü və yaxtalar.', yaz: .2 },
  { açar: 'm_bulvar', ad: 'Bulvar', x: 2.75, z: -3.0, gör: { uz: 2.1, az: .5, qt: 1.12 }, başlıq: 'Dənizkənarı bulvar', mətn: '«Mirvari» kafesi, karusel və paraşüt qülləsi. Axşam fənərlər yanır.', yaz: .22 },
  { açar: 'm_parasut', ad: 'Paraşüt Qülləsi', x: 4.24, z: -3.96, gör: { uz: 2.1, az: .7, qt: 1.24, h: .36 }, başlıq: 'Paraşüt Qülləsi', mətn: 'Bulvarın məşhur dəmir qülləsi.', yaz: .9 },
  ],
  gence: [
    { açar: 'olke', ad: '‹ Ölkə' },
    { açar: 'gn_umumi', ümumi: 1, ad: 'Mərkəz', x: .2, z: .2, gör: { uz: 15, az: .3, qt: .84 }, başlıq: 'Gəncənin mərkəzi', mətn: 'Küçələr, çay və əsas binalar realdır. Xəritədə çəkilməyən evləri mən əlavə etmişəm.' },
    { açar: 'gn_mescid', ad: 'Şah Abbas məscidi', x: -.95, z: .53, gör: { uz: 1.5, az: -2.75, qt: 1.08, h: .1 }, başlıq: 'Şah Abbas məscidi', mətn: 'Şəhərin tarixi mərkəzində qırmızı kərpicdən tikilmiş Cümə məscidi.', yaz: .36 },
    { açar: 'gn_meydan', ad: 'Mərkəzi meydan', x: -.3, z: -2.2, gör: { uz: 2.6, az: .75, qt: 1.05 }, başlıq: 'Mərkəzi meydan', mətn: 'Şəhər icra hakimiyyətinin sütunlu binası və meydan.', yaz: .3 },
    { açar: 'gn_xanbagi', ad: 'Xan bağı', x: -5.2, z: 2.0, gör: { uz: 2.8, az: .3, qt: .95 }, başlıq: 'Xan bağı', mətn: 'Gəncənin ən məşhur parkı.', yaz: .2 },
    { açar: 'gn_kilse', ad: 'Nevski kilsəsi', x: -3.0, z: -1.43, gör: { uz: 1.4, az: .45, qt: 1.1, h: .08 }, başlıq: 'Aleksandr Nevski kilsəsi', mətn: 'XIX əsrdə yerli kərpicdən tikilmiş pravoslav kilsəsi.', yaz: .32 },
    { açar: 'gn_butulka', ad: 'Butulka ev', x: -3.65, z: -4.13, gör: { uz: 1.0, az: .5, qt: 1.1, h: .03 }, başlıq: 'Butulka ev', mətn: 'Divarları on minlərlə rəngli şüşə butulka ilə bəzədilmiş yaşayış evi.', yaz: .16 },
    { açar: 'gn_karvansaray', ad: 'Karvansaray', x: .86, z: -.97, gör: { uz: 1.5, az: .4, qt: 1.0 }, başlıq: 'Karvansaray', mətn: 'Köhnə tacir karvansarası, mərkəzin tarixi binalarından.', yaz: .18 },
    { açar: 'gn_cay', ad: 'Gəncəçay', x: 6.4, z: 1.0, gör: { uz: 3.6, az: -.75, qt: .92 }, başlıq: 'Gəncəçay', mətn: 'Şəhəri iki yerə bölən çay və körpülər.', yaz: .15 },
  ],
  sumqayit: [
    { açar: 'olke', ad: '‹ Ölkə' },
    { açar: 'sm_umumi', ümumi: 1, ad: 'Mərkəz', x: .6, z: 0, gör: { uz: 15, az: .5, qt: .84 }, başlıq: 'Sumqayıtın mərkəzi', mətn: 'Məhəllələrin demək olar bütün binaları real konturla durur. Sahil xətti təxminidir.' },
    { açar: 'sm_goyercin', ad: 'Göyərçin abidəsi', x: 9.34, z: -1.78, gör: { uz: 1.6, az: -.9, qt: 1.15, h: .12 }, başlıq: 'Göyərçin abidəsi', mətn: 'Sülh göyərçini, Sumqayıtın rəmzi.', yaz: .36 },
    { açar: 'sm_xiyaban', ad: 'Nizami abidəsi', x: 2.4, z: .39, gör: { uz: 2.2, az: .5, qt: 1.05 }, başlıq: 'Mərkəzi xiyaban', mətn: 'Nizami abidəsi və şəhəri boydan-boya kəsən yaşıl xiyaban.', yaz: .18 },
    { açar: 'sm_bazar', ad: 'Şüşəli bazar', x: 3.33, z: -2.71, gör: { uz: 2.2, az: .4, qt: 1.0 }, başlıq: 'Şüşəli bazar', mətn: 'Məhəllələr arasında alış-veriş yeri.', yaz: .16 },
    { açar: 'sm_kohne', ad: 'Köhnə məhəllələr', x: -2.17, z: -3.41, gör: { uz: 3.0, az: .5, qt: .92 }, başlıq: 'Köhnə məhəllələr', mətn: 'XX əsrin ortalarında salınmış ilk yaşayış məhəllələri, yaşıl həyətlər.', yaz: .22 },
    { açar: 'sm_sahmat', ad: 'Şahmat parkı', x: -.42, z: 2.84, gör: { uz: 2.0, az: .5, qt: 1.0 }, başlıq: 'Şahmat parkı', mətn: 'Yaşayış binalarının arasında istirahət parkı.', yaz: .16 },
    { açar: 'sm_sahil', ad: 'Sahil', x: 10.3, z: -4.2, gör: { uz: 4.2, az: -.9, qt: 1.12 }, başlıq: 'Sumqayıt sahili', mətn: 'Bulvar və Xəzər. Burada sahil xətti təxmini çəkilib.', yaz: .15 },
  ],
  naxcivan: [
    { açar: 'olke', ad: '‹ Ölkə' },
    { açar: 'nx_umumi', ümumi: 1, ad: 'Mərkəz', x: -1.6, z: .6, gör: { uz: 14, az: .35, qt: .86 }, başlıq: 'Naxçıvanın mərkəzi', mətn: 'Küçələr və əsas binalar realdır. Xəritədə çəkilməyən evləri mən əlavə etmişəm.' },
    { açar: 'nx_momine', ad: 'Möminə Xatun', x: -4.56, z: 2.2, gör: { uz: 1.5, az: .5, qt: 1.12, h: .14 }, başlıq: 'Möminə Xatun türbəsi', mətn: 'Əcəmi Naxçıvaninin 1186-cı ildə tamamladığı türbə, parkın ortasında.', yaz: .42 },
    { açar: 'nx_xan', ad: 'Xan sarayı', x: -5.75, z: 4.46, gör: { uz: 1.3, az: .2, qt: 1.1, h: .05 }, başlıq: 'Naxçıvan Xan sarayı', mətn: 'XVIII əsrin sonu. Şəbəkə pəncərəli saray, indi muzeydir.', yaz: .22 },
    { açar: 'nx_saray', ad: 'Heydər Əliyev Sarayı', x: -3.49, z: 5.66, gör: { uz: 1.8, az: .5, qt: 1.08 }, başlıq: 'Heydər Əliyev Sarayı', mətn: 'Mədəniyyət sarayı və xalça muzeyi.', yaz: .26 },
    { açar: 'nx_qorqud', ad: 'Dədə Qorqud', x: -2.13, z: -1.3, gör: { uz: 1.6, az: .6, qt: 1.05 }, başlıq: 'Dədə Qorqud abidəsi', mətn: 'Dastanın ozanına ucaldılmış abidə.', yaz: .18 },
    { açar: 'nx_came', ad: 'Came məscidi', x: -3.91, z: .17, gör: { uz: 1.3, az: .5, qt: 1.1, h: .05 }, başlıq: 'Came məscidi', mətn: 'Şəhərin mərkəzindəki məscid.', yaz: .26 },
  ],
  seki: [
    { açar: 'olke', ad: '‹ Ölkə' },
    { açar: 'sk_umumi', ümumi: 1, ad: 'Mərkəz', x: .6, z: 0, gör: { uz: 14, az: -.35, qt: .9 }, başlıq: 'Şəkinin tarixi mərkəzi', mətn: 'Küçələr, çay və qala realdır. Kirəmit damlı evlərin çoxunu mən əlavə etmişəm.' },
    { açar: 'sk_saray', ad: 'Xan Sarayı', x: 3.85, z: -3.79, gör: { uz: 1.3, az: .25, qt: 1.05, h: .04 }, başlıq: 'Şəki Xan Sarayı', mətn: 'Şəbəkə pəncərələri və divar rəsmləri ilə tanınan XVIII əsr sarayı.', yaz: .22 },
    { açar: 'sk_qala', ad: 'Şəki qalası', x: 3.51, z: -3.24, gör: { uz: 4.0, az: -.3, qt: .92 }, başlıq: 'Şəki qalası', mətn: 'Sarayı, muzeyləri və sənətkar emalatxanalarını əhatə edən qala.', yaz: .3 },
    { açar: 'sk_kilse', ad: 'Dairəvi kilsə', x: 3.27, z: -2.68, gör: { uz: 1.2, az: -.2, qt: 1.1, h: .05 }, başlıq: 'Üç Müqəddəs kilsəsi', mətn: 'Qalanın içində dairəvi daş bina.', yaz: .26 },
    { açar: 'sk_karvansara', ad: 'Karvansara', x: .92, z: .02, gör: { uz: 1.8, az: .3, qt: .95 }, başlıq: 'Yuxarı Karvansara', mətn: 'İpək yolu tacirlərinin qaldığı, həyətli iri karvansara. İndi otel kimi işləyir.', yaz: .2 },
    { açar: 'sk_axundov', ad: 'M.F.Axundov evi', x: 5.14, z: -1.35, gör: { uz: 1.4, az: -.2, qt: 1.0 }, başlıq: 'Mirzə Fətəli Axundovun ev-muzeyi', mətn: 'Yazıçı və maarifçinin doğulduğu ev.', yaz: .15 },
    { açar: 'sk_minare', ad: 'Gileyli minarəsi', x: 9.59, z: -2.99, gör: { uz: 1.6, az: -.5, qt: 1.1, h: .06 }, başlıq: 'Gileyli minarəsi', mətn: 'XVIII əsrin məhəllə məscidi.', yaz: .26 },
  ],
  susa: [
    { açar: 'olke', ad: '‹ Ölkə' },
    { açar: 'su_umumi', ümumi: 1, ad: 'Mərkəz', x: 1.6, z: .4, gör: { uz: 14, az: .3, qt: .86 }, başlıq: 'Şuşanın mərkəzi', mətn: 'Evlərin konturları realdır, xarabalıqlar da ayrıca göstərilib.' },
    { açar: 'su_yuxari', ad: 'Yuxarı Gövhər Ağa', x: 3.07, z: -.12, gör: { uz: 1.6, az: .3, qt: 1.08, h: .1 }, başlıq: 'Yuxarı Gövhər Ağa məscidi', mətn: 'Qoşa minarəli məscid, Şuşanın simvolu.', yaz: .4 },
    { açar: 'su_asagi', ad: 'Aşağı Gövhər Ağa', x: 4.06, z: -1.92, gör: { uz: 1.5, az: .3, qt: 1.08, h: .08 }, başlıq: 'Aşağı Gövhər Ağa məscidi', mətn: 'XIX əsrin ikinci Gövhər Ağa məscidi.', yaz: .36 },
    { açar: 'su_saatli', ad: 'Saatlı məscidi', x: 1.76, z: -3.08, gör: { uz: 1.4, az: .3, qt: 1.08, h: .07 }, başlıq: 'Saatlı məscidi', mətn: 'Tək minarəli məhəllə məscidi.', yaz: .34 },
    { açar: 'su_qazanci', ad: 'Qazançı kilsəsi', x: -1.24, z: 1.39, gör: { uz: 1.8, az: .5, qt: 1.1, h: .12 }, başlıq: 'Qazançı kilsəsi', mətn: 'XIX əsrin ağ daşdan tikilmiş kilsəsi və ayrıca zəng qülləsi.', yaz: .46 },
    { açar: 'su_vaqif', ad: 'Vaqif türbəsi', x: 7.99, z: 5.04, gör: { uz: 1.4, az: .6, qt: 1.12, h: .08 }, başlıq: 'Molla Pənah Vaqif türbəsi', mətn: 'Şairin 2021-ci ildə bərpa olunmuş məqbərəsi.', yaz: .3 },
    { açar: 'su_cidir', ad: 'Cıdır düzü', x: 2.6, z: 10.8, gör: { uz: 5.2, az: .5, qt: 1.3, h: -.5 }, başlıq: 'Cıdır düzü', mətn: 'Sıldırım qayanın üstündəki düzənlik, «Xarıbülbül» festivalının yeri. Qayanın xətti realdır, hündürlüyü təxminidir.', yaz: .2 },
    { açar: 'su_bulbul', ad: 'Bülbülün evi', x: 7.12, z: -2.91, gör: { uz: 1.4, az: .3, qt: 1.0 }, başlıq: 'Bülbülün ev-muzeyi', mətn: 'Müğənni Bülbülün doğulduğu ev.', yaz: .15 },
    { açar: 'su_natevan', ad: 'Natəvanın evi', x: 1.52, z: -5.36, gör: { uz: 1.5, az: .4, qt: 1.05 }, başlıq: 'Xurşidbanu Natəvanın evi', mətn: 'Xan qızı, şairə Natəvanın mülkü.', yaz: .2 },
  ]
};
const ƏLAVƏ_YAZI = {
  baki: [['İçərişəhər', -330, 190, 40, 4], ['Azneft meydanı', -300, -271, 7, 0], ['Bakı buxtası', 520, -120, 40, 0, 'su iri']], gence: [['Gəncəçay', 305, -364, 30, 3.8, 'su iri'], ['Xan bağı', -520, -200, 30, 4]], sumqayit: [['Mikrorayonlar', 380, -420, 30, 5], ['Köhnə məhəllələr', -220, 330, 30, 5]], naxcivan: [], seki: [['Şəki qalası', 351, 324, 30, 5], ['Qurcana çayı', -400, -20, 14, 2, 'su iri']], susa: [['Cıdır düzü', 260, -1000, 40, 0]]
};
const mAç = {}, kimin = {}; let MƏKAN = MƏKANLAR.baki; for (const [ş, l] of Object.entries(MƏKANLAR)) for (const m of l) if (m.açar !== 'olke') { mAç[m.açar] = m; kimin[m.açar] = ş; }
function mərkəzTorpaq(zəmin, maska, dərinlik) {
  const m = new MeshStandardMaterial({ map: zəmin, roughness: .9, envMapIntensity: .6 }); m.userData.t = [maska, dərinlik];
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, ortaq(), { uMaska: { value: maska }, uDerin: { value: dərinlik } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vD;').replace('#include <begin_vertex>', 'vec3 transformed=position;vD=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vD;uniform sampler2D uMaska,uDerin;float qSu,qKobud;vec3 qIsiq;\n' + ortaqBəyan + KÜY + SİS)
      .replace('#include <map_fragment>', glsl(`
        vec2 cu=vec2((vD.x-uNuve.x)/uNuve.z,1.-(vD.z-uNuve.y)/uNuve.w); vec2 kn=min(cu,1.-cu)*uNuve.zw; float iç=smoothstep(.0,.9,min(kn.x,kn.y)+(kuy(vD.xz*3.)-.5)*.5);
        vec3 ms=texture2D(uMaska,clamp(cu,.001,.999)).rgb; float dz=texture2D(uDerin,vMapUv).r;
        if(min(kn.x,kn.y)>.02){ if(ms.r<.5) discard; } else if(dz>.02) discard;
        vec3 z1=texture2D(map,clamp(cu,.001,.999)).rgb;
        vec2 r=mat2(.8776,-.4794,.4794,.8776)*(vD.xz*vec2(1.,-1.)+vec2(3.,0.))/vec2(.74,.58); vec2 a=abs(fract(r)-.5); float ku=smoothstep(.41,.44,max(a.x,a.y));
        vec3 z2=mix(mix(vec3(.42,.36,.27),vec3(.24,.27,.13),smoothstep(.52,.62,kuy4(vD.xz*1.7))),vec3(.10,.10,.105),ku*.85); if(uFon>1.5){ ku=0.; z2=mix(vec3(.075,.115,.035),vec3(.26,.26,.115),smoothstep(.40,.68,kuy4(vD.xz*.9))); z2=mix(z2,vec3(.33,.29,.24),1.-smoothstep(.55,.82,abs(normalize(cross(dFdx(vD),dFdy(vD))).y))); } z2*=.8+.4*kuy4(vD.xz*12.);
        diffuseColor.rgb=mix(z2,z1,iç); float uzaq=length(vViewPosition), yaxın=1.-smoothstep(.6,5.,uzaq);
        diffuseColor.rgb*=1.+((kuy(vD.xz*240.)-.5)*.20+(kuy(vD.xz*900.)-.5)*.24)*yaxın;
        qSu=smoothstep(.4,.7,ms.g)*iç; qKobud=.93; qIsiq=vec3(0.);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02,.13,.16)*(.8+.6*kuy(vD.xz*40.+uVaxt*.6)),qSu*.85); qKobud=mix(qKobud,.08,qSu);
        float asf=1.-smoothstep(.02,.10,dot(z1,vec3(.333))); float qarX=uQar*(1.-qSu)*mix(1.,.35,asf*iç)*smoothstep(.1,.5,kuy4(vD.xz*5.)+.2); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.88,.93),qarX*.88);
        diffuseColor.rgb*=1.-uYas*.38*(1.-qSu); qKobud=mix(qKobud,mix(.55,.12,smoothstep(.42,.62,kuy4(vD.xz*7.))),uYas*.9);
        qIsiq=vec3(1.,.60,.28)*diffuseColor.rgb*(ms.b*1.5*iç+ku*.45*(1.-iç))*uGece+vec3(1.,.55,.22)*pow(ms.b,2.)*.05*uGece*iç;`))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=qKobud;')
      .replace('#include <normal_fragment_maps>', 'if(qSu>.1){vec3 nW=normalize(vec3((kuy(vD.xz*30.+uVaxt)-.5)*.22,1.,(kuy(vD.zx*30.-uVaxt)-.5)*.22));normal=normalize((viewMatrix*vec4(nW,0.)).xyz);}')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=qIsiq;').replace('#include <opaque_fragment>', 'outgoingLight=sisle(outgoingLight,vD);\n#include <opaque_fragment>');
  };
  const t = new Mesh(torHəndəsə(torMrk, MRK, 1, false), m); t.receiveShadow = true; mrkDəst.add(t);
  if (MƏRKƏZ.deniz) mrkDəst.add(dənizQur({ x0: -45, z0: -45, en: 90, boy: 90 }, dərinlik, true));
}
function mərkəzMaşın() {
  const d = Array.from({ length: MƏRKƏZ.dugun }, () => []), T = MƏRKƏZ.til.map(([a, b, w, bir, p]) => { const q = p.map(([x, y]) => [x / 100, -y / 100]), u = [0]; for (let i = 1; i < q.length; i++) u.push(u[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); return { a, b, w: w / 100, bir, q, u, c: u[u.length - 1] }; });
  T.forEach((t, i) => { d[t.a].push([i, 1]); if (!t.bir) d[t.b].push([i, -1]); });
  const n = telefon ? 170 : 300, av = 9, l = [], cəm = T.reduce((s, t) => s + t.c * t.w, 0), RƏNG = [0xf4f4f2, 0x1d1f22, 0xb9bec2, 0x7c1420, 0x24406b, 0xd9d4c4, 0xe9e9e6, 0x55595c].map(c => new Color(c));
  const qur = () => { let r = Math.random() * cəm, k = 0; while ((r -= T[k].c * T[k].w) > 0 && k < T.length - 1) k++; return { t: k, y: T[k].bir || Math.random() < .5 ? 1 : -1, s: Math.random() * T[k].c, v: .07 + Math.random() * .06, z: Math.random(), h: null }; };
  for (let i = 0; i < n + av; i++) l.push(qur());
  const m1 = new InstancedMesh(MODEL.masin2.g, binaMat, n), m2 = new InstancedMesh(MODEL.avtobus.g, binaMat, av); for (let i = 0; i < n; i++) m1.setColorAt(i, RƏNG[Math.random() * RƏNG.length | 0]); for (const m of [m1, m2]) { m.frustumCulled = false; m.castShadow = true; mrkDəst.add(m); }
  const g = new BufferGeometry(), P = new Float32Array((n + av) * 3), C = new Float32Array((n + av) * 3); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('color', new BufferAttribute(C, 3));
  const pm = oynaq.maşın.m.clone(); pm.opacity = 0; const p = new Points(g, pm); p.frustumCulled = false; p.renderOrder = 5; mrkDəst.add(p); mO.maşın = { T, d, l, m1, m2, n, P, C, g, pm, qur };
}
function mərkəzİnsan() {
  const Y = []; let c = 0; for (const [ç, p] of MƏRKƏZ.piyada) { const q = p.map(([x, y]) => [x / 100, -y / 100]), u = [0]; for (let i = 1; i < q.length; i++) u.push(u[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); const k = u[u.length - 1]; Y.push({ q, u, c: k, ç: k * ç }); c += k * ç; }
  const n = telefon ? 420 : 900, t = new InstancedMesh(MODEL.insan.g, binaMat, n), l = [], q = new Color(); for (let i = 0; i < n; i++) { let r = Math.random() * c, k = 0; while ((r -= Y[k].ç) > 0 && k < Y.length - 1) k++; l.push({ y: Y[k], s: Math.random() * Y[k].c * 2, v: .010 + Math.random() * .006, e: (Math.random() - .5) * .022, f: Math.random() * 9 }); t.setColorAt(i, q.setHSL(Math.random(), .25 + Math.random() * .4, .15 + Math.random() * .5)); }
  t.frustumCulled = false; t.castShadow = !telefon; mrkYaxın.add(t); mO.insan = { t, l };
}
const yolda = (q, u, s) => { let k = 1; while (k < u.length - 1 && u[k] < s) k++; const f = (s - u[k - 1]) / (u[k] - u[k - 1] || 1), a = q[k - 1], b = q[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [keç(a[0], b[0], f), keç(a[1], b[1], f), (b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
const suMat = new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, uniforms: ortaq(), vertexShader: odMat.vertexShader,
  fragmentShader: `varying vec2 vU;varying float vF;${ortaqBəyan}${KÜY}void main(){vec2 p=vec2((vU.x-.5)*2.,vU.y);float a=0.;for(int i=0;i<5;i++){float s=(float(i)-2.)*.34;float x=clamp(p.x/(s+(s==0.?.001:0.)),0.,1.);float h=(1.-abs(s)*.55);float yy=s==0.?h:h*(1.-pow(abs(p.x/s)*2.-1.,2.)*step(0.,p.x/s));float w=.045+.05*(1.-p.y);
  if(s==0.)a+=smoothstep(w,0.,abs(p.x))*step(p.y,h);else a+=smoothstep(.10,.0,abs(p.y-yy))*step(0.,p.x/s)*step(p.x/s,1.)*.8;}
  a*=.45+.9*kuy(vec2(p.x*14.+vF,p.y*16.-uVaxt*9.));a+=smoothstep(.55,.0,length(vec2(p.x,p.y*2.2)))*.30*kuy(p*9.+uVaxt*3.);vec3 c=mix(vec3(.90,.96,1.),mix(vec3(.25,.75,1.),vec3(1.,.45,.75),.5+.5*sin(uVaxt*.6+vF)),uGece*.75);gl_FragColor=vec4(c*mix(1.,.9,uGece),clamp(a,0.,1.)*.75);
#include <colorspace_fragment>
}` });
function mərkəzSök() {
  const ümumi = new Set(Object.entries(MODEL).filter(([k, m]) => !m.şəhər).map(([, m]) => m.g)); [odHnd].forEach(g => ümumi.add(g));
  mrkDəst.traverse(o => { if (o.geometry && !ümumi.has(o.geometry)) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); const m = o.material; if (m && m !== binaMat && m !== suMat && m !== odMat) { if (m.map) m.map.dispose(); if (m.userData.t) m.userData.t.forEach(t => t.dispose()); m.dispose(); } });
  mrkDəst.clear(); for (let i = yazılar.length - 1; i >= 0; i--) if (yazılar[i].mrk) { yazılar[i].e.remove(); yazılar.splice(i, 1); } for (const k in MODEL) if (MODEL[k].şəhər) delete MODEL[k]; mO = {}; mrkYaxın = new Group(); mrkDəst.add(mrkYaxın); qurulan = null;
}
async function mərkəziQur(ş) {
  const açılan = await şəhərAç(ş); mərkəzSök(); MƏRKƏZ = açılan; MƏKAN = MƏKANLAR[ş]; D.nüvə.value.fromArray(MƏRKƏZ.nuve); D.böyük.value.fromArray(MƏRKƏZ.boyuk); D.sisM.value.fromArray(MƏRKƏZ.sis); D.fonTip.value = MƏRKƏZ.fonTip; const [bx, bz, be, bb] = MƏRKƏZ.boyuk; MRK = { x0: bx, z0: bz, en: be, boy: bb };
  const boşTekstura = () => { const t = new DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); t.needsUpdate = true; return t; };
  const [zəmin, maska, dərinlik] = await Promise.all([şəkil(MƏRKƏZ.zemin, true), şəkil(MƏRKƏZ.maska), MƏRKƏZ.derinlik ? şəkil(MƏRKƏZ.derinlik) : boşTekstura()]);
  torMrk = torAç(MƏRKƏZ.tor, ...MƏRKƏZ.torOlcu); mərkəzTorpaq(zəmin, maska, dərinlik);
  const glb = await new Promise((ok, no) => new GLTFLoader().parse(baytlar(MƏRKƏZ.model).buffer, '', ok, no)); glb.scene.updateMatrixWorld(true);
  mO.binalar = []; for (const o of glb.scene.children) { MODEL[o.name] = { g: birləşdir(o), şəhər: true }; await nəfəs(); if (o.name.startsWith('m_')) { const t = ağ(MODEL[o.name].g, mrkDəst); mO.binalar.push(t); } }
  const y = (x, z) => oxu(torMrk, MRK, x, z);
  if (ş === 'baki') { const al = new Group(); al.position.set(-10.54, y(-10.54, 5.94) + .005, 5.94); al.rotation.y = 1.9; ağ(MODEL.alov.g, al); mrkDəst.add(al); mO.alov = al; }
  mO.hazır = new Group(); mrkDəst.add(mO.hazır); for (const [m, a, b, r, k] of MƏRKƏZ.yerl || []) { const t = ağ(MODEL[m].g, mO.hazır), x = a / 100, z = -b / 100; t.position.set(x, y(x, z) + .003, z); t.rotation.y = r; t.scale.setScalar(k); let u = 9; for (const q of MƏKAN) if (q.yaz) { const d = Math.hypot(q.x - x, q.z - z); if (d < u) { u = d; t.userData.açar = q.açar; } } }
  const çək = (m, n, k) => { const a = new Float32Array(baytlar(m).buffer), o = []; for (let i = 0; i < a.length; i += n) o.push(k(a, i)); return o; }, b64 = o => { const u = new Uint8Array(new Float32Array(o.flat()).buffer); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
  const ag = [[], []]; çək(MƏRKƏZ.agac, 2, (a, i) => { const x = a[i] / 100, z = -a[i + 1] / 100; ag[Math.random() < .2 ? 0 : 1].push([x, y(x, z) - .002, z, Math.random() * 6.28, .075 + Math.random() * .055]); });
  mO.ağac = new Group(); mO.fon = new Group(); mrkDəst.add(mO.ağac, mO.fon); səp(MODEL.agac0, b64(ag[0]), mO.ağac, 1, true); səp(MODEL.agac1, b64(ag[1]), mO.ağac, telefon ? .7 : 1, true);
  mO.dolgu = new Group(); mrkDəst.add(mO.dolgu); (MƏRKƏZ.dolgu || []).forEach((m, k) => { if (m) səp(MODEL['bina' + k], b64(çək(m, 4, (a, i) => { const x = a[i] / 100, z = -a[i + 1] / 100; return [x, y(x, z) - .012, z, -a[i + 2], a[i + 3] * .12]; })), mO.dolgu, 1, true); });
  MƏRKƏZ.fon.forEach((m, k) => { if (m) səp(MODEL['bina' + k], b64(çək(m, 4, (a, i) => { const x = a[i] / 100, z = -a[i + 1] / 100; return [x, y(x, z) - .02, z, -a[i + 2], a[i + 3]]; })), mO.fon, telefon ? .6 : 1, false); });
  const fn = [[], []], fp = []; çək(MƏRKƏZ.fener, 3, (a, i) => { const x = a[i] / 100, z = -a[i + 1] / 100, h = y(x, z), k = a[i + 2] | 0; fn[k].push([x, h, z, Math.random() * 6, 1]); fp.push(x, h + (k ? .09 : .049), z); });
  səp(MODEL.fener0, b64(fn[0]), mrkYaxın, 1, false); səp(MODEL.fener1, b64(fn[1]), mrkYaxın, 1, false);
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(fp, 3)); mO.işıq = oynaq.maşın.m.clone(); mO.işıq.vertexColors = false; mO.işıq.color.set(0xffc27a); mO.işıq.opacity = 0; const p = new Points(g, mO.işıq); p.frustumCulled = false; p.renderOrder = 5; mrkDəst.add(p);
  mO.yaxta = []; mO.funik = []; if (MƏRKƏZ.yaxta) çək(MƏRKƏZ.yaxta, 3, (a, i) => { const t = ağ(MODEL.yaxta.g, mrkDəst); t.position.set(a[i] / 100, 0, -a[i + 1] / 100); t.rotation.y = a[i + 2]; t.scale.setScalar(.85 + (i % 7) * .06); mO.yaxta.push(t); });
  for (const [x, n] of MƏRKƏZ.fontan) { const f = new Mesh(odHnd, suMat), a = x / 100, b = -n / 100, dz = x > 700; f.position.set(a, dz ? 0 : y(a, b), b); f.scale.setScalar(dz ? .32 : .055); f.renderOrder = 6; f.frustumCulled = false; mrkDəst.add(f); }
  if (ş === 'baki') mO.funik = [ağ(MODEL.funikulyor.g, mrkDəst), ağ(MODEL.funikulyor.g, mrkDəst)];
  mərkəzMaşın(); mərkəzİnsan(); const h_ = hal.mrk; mərkəzYazı(ş); hal.mrk = h_; qurulan = ş;
}
function mərkəzYazı(ş) {
  hal.mrk = ş;
  for (const m of MƏKAN) if (m.yaz) { m.h = hündürlük(m.x, m.z); const e = yazı(m.başlıq.replace('Azərbaycan ', ''), m.x, m.h + m.yaz + .02, m.z, 'abide', 14, 0, 8, m.açar); e.mrk = true; }
  for (const b of MƏRKƏZ.bina) if (b[0] && !/küç|pr\.|prosp|döng|meydan|\d$/.test(b[0]) && !/^(Şah (məs|Abbas)|Divanxana|Azərbaycan Dövlət Filarmoniyası|Seyid Yəhya|Şirvanşah|Uşaq bağçasi|Məktəb$|Heydər Əliyev Sarayı|Karvansaray$|Bülbülün)/.test(b[0])) { let x = 0, z = 0; for (const [a, c] of b[3]) { x += a; z += c; } x /= b[3].length; z /= b[3].length; const e = yazı(b[0].replace('Azərbaycan Dövlət ', ''), x / 100, b[4] / 100 + .03, -z / 100, 'seher', 3.4, 0, 2); e.mrk = true; }
  for (const [ad, x, n, uz, az, sinif] of ƏLAVƏ_YAZI[ş]) { const e = yazı(ad, x / 100, hündürlük(x / 100, -n / 100) + .12, -n / 100, sinif || 'seher bas', uz, az, 9); e.mrk = true; }
}
let ölkəObyekt = null, keçir = false;
async function rejim(mrk, sonra) {
  if (keçir) return; if ((hal.mrk || false) === mrk) return sonra && sonra(); keçir = true; gəzinti(false); lövhə(null); const p = $('kecid'); $('kecidMetn').textContent = mrk ? dil('{ad} qurulur…').replace('{ad}', ŞƏHƏR[mrk]) : dil('Ölkəyə qayıdırıq…'); p.classList.add('acik'); await new Promise(r => setTimeout(r, sakit ? 30 : 420));
  try {
    if (!ölkəObyekt) ölkəObyekt = səhnə.children.filter(o => ![mrkDəst, günəş, günəş.target, səma, səmaKürə, yağıntı.y, yağıntı.q].includes(o)).map(o => [o, true]);
    const əvvəl = hal.mrk; if (mrk && qurulan !== mrk) await mərkəziQur(mrk);
    hal.mrk = mrk; if (mrk && əvvəl && ölkəObyekt[0]) ; else if (mrk) for (const o of ölkəObyekt) { o[1] = o[0].visible; o[0].visible = false; } else for (const o of ölkəObyekt) o[0].visible = o[1];
    kok.querySelector('.ad').textContent = mrk ? ŞƏHƏR[mrk] : dil('Azərbaycan'); $('menbe').hidden = !mrk; mrkDəst.visible = !!mrk; D.sis.value = mrk ? 1 : 0; uçuş = null; idarə.enabled = true; idarə.autoRotate = false; idarə.minDistance = mrk ? .22 : .55; çipQur(); köl.s = -9;
    if (mrk) { idarə.maxDistance = 21; const g = MƏKAN[1], gh = hündürlük(g.x, g.z); idarə.target.set(g.x, gh, g.z); kamera.position.set(g.x + 10, gh + 15, g.z + 16); yerəUç(g.açar, 3.2); } else { const b = ölkəBax(); idarə.target.copy(b.m); kamera.position.setFromSpherical(new Spherical(b.uz, b.qt, b.az)).add(b.m); hal.seçili = 'olke'; seçimiGöstər(); }
    await çəkən.compileAsync(səhnə, kamera); if (!canlı) return; kadr(.016);
  } catch (x) { console.error(x); hal.mrk = false; mrkDəst.visible = false; if (ölkəObyekt) for (const o of ölkəObyekt) o[0].visible = o[1]; $('kecidMetn').textContent = dil('Mərkəz açılmadı. Səhifəni yeniləyib bir də yoxlayın.'); await new Promise(r => setTimeout(r, 2500)); }
  p.classList.remove('acik'); keçir = false; if (sonra) sonra();
}
function mərkəzHərəkət(t, dt, uz) {
  const gc = D.gecə.value, M = mO.maşın, { T, d } = M; mrkYaxın.visible = uz < 7; mO.ağac.visible = uz < 24;
  M.l.forEach((a, i) => {
    let e = T[a.t]; a.s += a.v * dt * a.y * (hal.yaş > .5 ? .75 : 1);
    if (a.s > e.c || a.s < 0) { const dü = a.y > 0 ? e.b : e.a, s = d[dü].filter(q => q[0] !== a.t || d[dü].length === 1); if (!s.length) { Object.assign(a, M.qur()); e = T[a.t]; } else { const p0 = yolda(e.q, e.u, a.y > 0 ? e.c : 0), dx = p0[2] * a.y, dz = p0[3] * a.y; let ən = s[0], x = -9; for (const q of s) { const f = T[q[0]], g = yolda(f.q, f.u, q[1] > 0 ? 0 : f.c), w = (g[2] * dx + g[3] * dz) * q[1] + Math.random() * .9; if (w > x) { x = w; ən = q; } } a.t = ən[0]; a.y = ən[1]; e = T[a.t]; a.s = a.y > 0 ? 0 : e.c; } }
    const [x0, z0, ux, uz_] = yolda(e.q, e.u, sıx(a.s, 0, e.c)), dx = ux * a.y, dz = uz_ * a.y, zl = Math.max(1, Math.floor(e.w / (e.bir ? 1 : 2) / .032)), k = Math.floor(a.z * zl), yan = e.bir ? -e.w / 2 + (k + .5) * e.w / zl : (k + .5) * e.w / 2 / zl, hx = x0 - dz * yan, hz = z0 + dx * yan;
    a.px = a.px === undefined || Math.abs(a.px - hx) > .5 ? hx : keç(a.px, hx, Math.min(1, dt * 7)); a.pz = a.pz === undefined || Math.abs(a.pz - hz) > .5 ? hz : keç(a.pz, hz, Math.min(1, dt * 7)); const b = Math.atan2(-dz, dx); a.b = a.b === undefined ? b : a.b + Math.atan2(Math.sin(b - a.b), Math.cos(b - a.b)) * Math.min(1, dt * 6);
    const h = hündürlük(a.px, a.pz) + .001; QQ.setFromAxisAngle(OX, a.b); MM.compose(VV.set(a.px, h, a.pz), QQ, SS.setScalar(uz > 6 ? 1.25 : 1)); if (i < M.n) M.m1.setMatrixAt(i, MM); else M.m2.setMatrixAt(i - M.n, MM);
    M.P[i * 3] = a.px + Math.cos(a.b) * .022; M.P[i * 3 + 1] = h + .009; M.P[i * 3 + 2] = a.pz - Math.sin(a.b) * .022; const ön = (kamera.position.x - a.px) * dx + (kamera.position.z - a.pz) * dz > 0; M.C[i * 3] = 1; M.C[i * 3 + 1] = ön ? .9 : .08; M.C[i * 3 + 2] = ön ? .72 : .04; if (!ön) { M.P[i * 3] -= Math.cos(a.b) * .045; M.P[i * 3 + 2] += Math.sin(a.b) * .045; }
  });
  M.m1.instanceMatrix.needsUpdate = M.m2.instanceMatrix.needsUpdate = M.g.attributes.position.needsUpdate = M.g.attributes.color.needsUpdate = true; M.pm.opacity = gc; M.pm.size = sıx(12 / uz, 2, 7) * sıxlıq; mO.işıq.opacity = gc * .95; mO.işıq.size = sıx(12 / uz, 1.8, 9) * sıxlıq;
  if (mrkYaxın.visible) { const I = mO.insan; I.l.forEach((a, i) => { a.s = (a.s + a.v * dt * (hal.yaş > .5 ? 1.5 : 1)) % (a.y.c * 2); const g = a.s > a.y.c, [x, z, ux, uz_] = yolda(a.y.q, a.y.u, g ? a.y.c * 2 - a.s : a.s), px = x - uz_ * a.e, pz = z + ux * a.e; QQ.setFromAxisAngle(OX, Math.atan2(-uz_, ux) + (g ? Math.PI : 0)); I.t.setMatrixAt(i, MM.compose(VV.set(px, hündürlük(px, pz) + Math.abs(Math.sin(t * 6 + a.f)) * .0006, pz), QQ, SS.setScalar(1.15))); }); I.t.instanceMatrix.needsUpdate = true; }
  mO.yaxta.forEach((y, i) => { y.position.y = Math.sin(t * .9 + i) * .0022; y.rotation.x = Math.sin(t * .8 + i * 1.7) * .035; });
  mO.funik.forEach((f, i) => { let u = (t / 46 + i * .5) % 1; u = u < .5 ? u * 2 : 2 - u * 2; u = yumşaq(.05, .95, u); const x = keç(-4.95, -6.65, u) + (i ? .009 : -.009), z = keç(5.23, 6.07, u); f.position.set(x, hündürlük(x, z) + .006, z); f.rotation.set(0, Math.atan2(-.84, -1.7), Math.atan2(hündürlük(x - .1, z + .05) - hündürlük(x + .1, z - .05), .224) * 1, 'YXZ'); });
  yağıntıYenilə(uz);
}
function mərkəzToxun(o) {
  şüa.far = 1e3; const v = şüa.intersectObjects([...mO.binalar, mO.hazır, mO.dolgu, ...(mO.alov ? [mO.alov] : [])], true)[0]; if (!v) return lövhə(null);
  if (mO.alov && v.object.parent === mO.alov) return yerəUç('m_alov'); if (v.object.userData.açar) return yerəUç(v.object.userData.açar); if (v.object.isInstancedMesh) { rayonSil(); return lövhə({ başlıq: 'Yaşayış evi', mətn: 'Bu ev OpenStreetMap-də çəkilməyib, küçə boyunca mən əlavə etmişəm.' }, true); } const p = v.point, n = v.face.normal; if (MODEL.m_qiz && v.object.geometry === MODEL.m_qiz.g) return yerəUç('m_qiz'); if (MODEL.m_xalca && v.object.geometry === MODEL.m_xalca.g) return yerəUç('m_xalca');
  const x = (p.x - n.x * .01) * 100, y = -(p.z - n.z * .01) * 100; let b = MƏRKƏZ.bina.find(b => içində(b[3], x, y)); if (!b) { let d = 12; for (const q of MƏRKƏZ.bina) for (const [a, c] of q[3]) { const u = Math.hypot(a - x, c - y); if (u < d && q[4] / 100 > p.y - .02) { d = u; b = q; } } } if (!b) return lövhə(null);
  rayonSil(); const h = b[3], g = new BufferGeometry(), V = [], Ü = [], k = h.length, e = .008, Y = b[4] / 100 + .012; h.forEach(([a, c], i) => { const s = h[(i + k - 1) % k], f = h[(i + 1) % k]; let dx = f[0] - s[0], dy = f[1] - s[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; V.push(a / 100 - dy * e, Y, -(c / 100 + dx * e), a / 100 + dy * e, Y, -(c / 100 - dx * e)); const q = i * 2, r = ((i + 1) % k) * 2; Ü.push(q, q + 1, r, r, q + 1, r + 1); });
  g.setAttribute('position', new Float32BufferAttribute(V, 3)); g.setIndex(Ü); const t = new Mesh(g, new MeshBasicMaterial({ color: 0xffc845, side: DoubleSide, depthTest: false, transparent: true })); t.renderOrder = 7; rayonXətt = new Group(); rayonXətt.add(t); səhnə.add(rayonXətt);
  lövhə({ başlıq: b[0] || (b[2] === 2 ? 'İçərişəhər evi' : 'Adı yazılmayan bina'), mətn: b[2] === 2 ? 'Bu ev OpenStreetMap-də yoxdur, boşluq oxşar evlərlə doldurulub.' : dil(b[2] ? '{n} mərtəbə (təxmini, xəritədə yazılmayıb).' : '{n} mərtəbə.').replace('{n}', b[1]) }, true);
}
async function başla() {
  await torpaqQur(); await nəfəs(); await modelləriAç(); await nəfəs(); abidələriQur(); await nəfəs();
  for (let i = 0; i < 9; i++) səp(MODEL['bina' + i], YERLER.bina[i], binaDəst, 1, true);
  await nəfəs();
  səp(MODEL.agac0, YERLER.agac[0], meşəDəst, telefon ? .6 : 1, !telefon); await nəfəs(); səp(MODEL.agac1, YERLER.agac[1], meşəDəst, telefon ? .5 : 1, !telefon); await nəfəs();
  havaQur(); bəstəQur(); ölç(); yazılarıQur(); saatYaz(); başladı = true; await nəfəs();
  if (!canlı) return;
  const b = ölkəBax(); idarə.target.copy(b.m); kamera.position.setFromSpherical(new Spherical(b.uz, b.qt, b.az)).add(b.m); kamera.lookAt(b.m); kamera.updateMatrixWorld(); seçimiGöstər();
  göyüHesabla(); səhnə.environment = null;
  const isti = new WebGLRenderTarget(8, 8), kölgəMat = new MeshDepthMaterial(), kölgəSəhnə = new Scene(), kub = new BoxGeometry(.01, .01, .01);
  kölgəSəhnə.add(new Mesh(kub, kölgəMat), new InstancedMesh(kub, kölgəMat, 1));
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
};
}
