// Extraits compilés publics du Studio. Généré par tools/prepare.mjs ; ne pas éditer.
// studio:native
import * as g3 from "react";

// studio:colors
var e = (v3) => v3;
var t = e({ composite: () => v, contrastRatio: () => y, extractPaletteFromImage: () => j, formatHsl: () => C, formatOklch: () => w, formatRatio: () => x, formatRgb: () => S, harmonies: () => O, hexToHsv: () => h, hexToOklch: () => u, hslToRgb: () => m, hsvToHex: () => g, isColorString: () => D, oklchToHex: () => d, parseColor: () => E, parseHex: () => a, quantize: () => A, relativeLuminance: () => _, rgbToHsl: () => p, rgbaToHex: () => i, shadeRamp: () => k, shiftHex: () => f, wcag: () => b });
function n(e3, t3, n3) {
  return Math.min(n3, Math.max(t3, e3));
}
function r(e3) {
  return n(Math.round(e3), 0, 255).toString(16).padStart(2, `0`);
}
function i({ r: e3, g: t3, b: n3, a: i3 }) {
  let a2 = `#${r(e3)}${r(t3)}${r(n3)}`;
  return i3 >= 0.999 ? a2 : `${a2}${r(i3 * 255)}`;
}
function a(e3) {
  let t3 = e3.trim().replace(/^#/, ``);
  return (/^[0-9a-fA-F]{3}$/.test(t3) || /^[0-9a-fA-F]{4}$/.test(t3)) && (t3 = t3.split(``).map((e4) => e4 + e4).join(``)), /^[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(t3) ? { r: parseInt(t3.slice(0, 2), 16), g: parseInt(t3.slice(2, 4), 16), b: parseInt(t3.slice(4, 6), 16), a: t3.length === 8 ? parseInt(t3.slice(6, 8), 16) / 255 : 1 } : null;
}
function o(e3) {
  let t3 = e3 / 255;
  return t3 <= 0.04045 ? t3 / 12.92 : ((t3 + 0.055) / 1.055) ** 2.4;
}
function s(e3) {
  return n(e3 <= 31308e-7 ? 12.92 * e3 : 1.055 * e3 ** (1 / 2.4) - 0.055, 0, 1) * 255;
}
function c(e3, t3, n3) {
  let r3 = 0.4122214708 * e3 + 0.5363325363 * t3 + 0.0514459929 * n3, i3 = 0.2119034982 * e3 + 0.6806995451 * t3 + 0.1073969566 * n3, a2 = 0.0883024619 * e3 + 0.2817188376 * t3 + 0.6299787005 * n3, o3 = Math.cbrt(r3), s3 = Math.cbrt(i3), c3 = Math.cbrt(a2);
  return { L: 0.2104542553 * o3 + 0.793617785 * s3 - 0.0040720468 * c3, a: 1.9779984951 * o3 - 2.428592205 * s3 + 0.4505937099 * c3, b: 0.0259040371 * o3 + 0.7827717662 * s3 - 0.808675766 * c3 };
}
function l(e3, t3, n3) {
  let r3 = e3 + 0.3963377774 * t3 + 0.2158037573 * n3, i3 = e3 - 0.1055613458 * t3 - 0.0638541728 * n3, a2 = e3 - 0.0894841775 * t3 - 1.291485548 * n3, o3 = r3 ** 3, s3 = i3 ** 3, c3 = a2 ** 3;
  return { r: 4.0767416621 * o3 - 3.3077115913 * s3 + 0.2309699292 * c3, g: -1.2684380046 * o3 + 2.6097574011 * s3 - 0.3413193965 * c3, b: -0.0041960863 * o3 - 0.7034186147 * s3 + 1.707614701 * c3 };
}
function u(e3) {
  let t3 = a(e3);
  if (!t3) return null;
  let n3 = c(o(t3.r), o(t3.g), o(t3.b)), r3 = Math.sqrt(n3.a * n3.a + n3.b * n3.b), i3 = Math.atan2(n3.b, n3.a) * 180 / Math.PI;
  return i3 < 0 && (i3 += 360), { l: n3.L, c: r3, h: i3, a: t3.a };
}
function d(e3, t3, r3, a2 = 1) {
  let o3 = (r3 % 360 + 360) % 360, c3 = Math.max(0, t3), u3 = { r: 0, g: 0, b: 0 };
  for (let t4 = 0; t4 < 24; t4++) {
    let t5 = o3 * Math.PI / 180, r4 = c3 * Math.cos(t5), i3 = c3 * Math.sin(t5), a3 = l(n(e3, 0, 1), r4, i3);
    if (a3.r >= -1e-3 && a3.r <= 1.001 && a3.g >= -1e-3 && a3.g <= 1.001 && a3.b >= -1e-3 && a3.b <= 1.001) {
      u3 = { r: s(a3.r), g: s(a3.g), b: s(a3.b) };
      break;
    }
    c3 *= 0.86;
    let d3 = o3 * Math.PI / 180, f3 = l(n(e3, 0, 1), c3 * Math.cos(d3), c3 * Math.sin(d3));
    u3 = { r: s(n(f3.r, 0, 1)), g: s(n(f3.g, 0, 1)), b: s(n(f3.b, 0, 1)) };
  }
  return i({ r: u3.r, g: u3.g, b: u3.b, a: n(a2, 0, 1) });
}
function f(e3, t3 = 0, n3 = 0, r3 = 0, i3) {
  let a2 = u(e3) ?? { l: 0, c: 0, h: 0, a: 1 };
  return d(a2.l + t3, a2.c + n3, a2.h + r3, i3 ?? a2.a);
}
function p(e3, t3, n3) {
  let r3 = e3 / 255, i3 = t3 / 255, a2 = n3 / 255, o3 = Math.max(r3, i3, a2), s3 = Math.min(r3, i3, a2), c3 = (o3 + s3) / 2, l3 = o3 - s3;
  if (l3 === 0) return { h: 0, s: 0, l: c3 };
  let u3 = l3 / (1 - Math.abs(2 * c3 - 1)), d3 = 0;
  return d3 = o3 === r3 ? (i3 - a2) / l3 % 6 : o3 === i3 ? (a2 - r3) / l3 + 2 : (r3 - i3) / l3 + 4, d3 *= 60, d3 < 0 && (d3 += 360), { h: d3, s: u3, l: c3 };
}
function m(e3, t3, n3) {
  let r3 = (e3 % 360 + 360) % 360, i3 = (1 - Math.abs(2 * n3 - 1)) * t3, a2 = i3 * (1 - Math.abs(r3 / 60 % 2 - 1)), o3 = n3 - i3 / 2, s3 = 0, c3 = 0, l3 = 0;
  return r3 < 60 ? [s3, c3, l3] = [i3, a2, 0] : r3 < 120 ? [s3, c3, l3] = [a2, i3, 0] : r3 < 180 ? [s3, c3, l3] = [0, i3, a2] : r3 < 240 ? [s3, c3, l3] = [0, a2, i3] : r3 < 300 ? [s3, c3, l3] = [a2, 0, i3] : [s3, c3, l3] = [i3, 0, a2], { r: (s3 + o3) * 255, g: (c3 + o3) * 255, b: (l3 + o3) * 255, a: 1 };
}
function h(e3) {
  let t3 = a(e3) ?? { r: 0, g: 0, b: 0, a: 1 }, n3 = t3.r / 255, r3 = t3.g / 255, i3 = t3.b / 255, o3 = Math.max(n3, r3, i3), s3 = o3 - Math.min(n3, r3, i3), c3 = 0;
  return s3 !== 0 && (c3 = o3 === n3 ? (r3 - i3) / s3 % 6 : o3 === r3 ? (i3 - n3) / s3 + 2 : (n3 - r3) / s3 + 4, c3 *= 60, c3 < 0 && (c3 += 360)), { h: c3, s: o3 === 0 ? 0 : s3 / o3, v: o3, a: t3.a };
}
function g(e3, t3, n3, r3 = 1) {
  let a2 = (e3 % 360 + 360) % 360, o3 = n3 * t3, s3 = o3 * (1 - Math.abs(a2 / 60 % 2 - 1)), c3 = n3 - o3, l3 = 0, u3 = 0, d3 = 0;
  return a2 < 60 ? [l3, u3, d3] = [o3, s3, 0] : a2 < 120 ? [l3, u3, d3] = [s3, o3, 0] : a2 < 180 ? [l3, u3, d3] = [0, o3, s3] : a2 < 240 ? [l3, u3, d3] = [0, s3, o3] : a2 < 300 ? [l3, u3, d3] = [s3, 0, o3] : [l3, u3, d3] = [o3, 0, s3], i({ r: (l3 + c3) * 255, g: (u3 + c3) * 255, b: (d3 + c3) * 255, a: r3 });
}
function _(e3) {
  let t3 = a(e3) ?? { r: 0, g: 0, b: 0, a: 1 }, n3 = o(t3.r), r3 = o(t3.g), i3 = o(t3.b);
  return 0.2126 * n3 + 0.7152 * r3 + 0.0722 * i3;
}
function v(e3, t3) {
  let n3 = a(e3) ?? { r: 0, g: 0, b: 0, a: 1 }, r3 = a(t3) ?? { r: 255, g: 255, b: 255, a: 1 }, o3 = n3.a + r3.a * (1 - n3.a);
  if (o3 <= 0) return `#000000`;
  let s3 = (e4, t4) => (e4 * n3.a + t4 * r3.a * (1 - n3.a)) / o3;
  return i({ r: s3(n3.r, r3.r), g: s3(n3.g, r3.g), b: s3(n3.b, r3.b), a: 1 });
}
function y(e3, t3) {
  let n3 = _(v(e3, t3)), r3 = _(t3), i3 = Math.max(n3, r3), a2 = Math.min(n3, r3);
  return (i3 + 0.05) / (a2 + 0.05);
}
function b(e3, t3 = false) {
  return { aa: e3 >= (t3 ? 3 : 4.5), aaa: e3 >= (t3 ? 4.5 : 7), ui: e3 >= 3 };
}
function x(e3) {
  return Number.isFinite(e3) ? `${e3.toFixed(2)}:1` : `\u2014`;
}
function S(e3) {
  let t3 = a(e3);
  if (!t3) return ``;
  let n3 = t3.a >= 0.999 ? `` : ` / ${(t3.a * 100).toFixed(0)}%`;
  return `rgb(${Math.round(t3.r)} ${Math.round(t3.g)} ${Math.round(t3.b)}${n3})`;
}
function C(e3) {
  let t3 = a(e3);
  if (!t3) return ``;
  let { h: n3, s: r3, l: i3 } = p(t3.r, t3.g, t3.b), o3 = t3.a >= 0.999 ? `` : ` / ${(t3.a * 100).toFixed(0)}%`;
  return `hsl(${n3.toFixed(0)} ${(r3 * 100).toFixed(0)}% ${(i3 * 100).toFixed(0)}%${o3})`;
}
function w(e3) {
  let t3 = u(e3);
  if (!t3) return ``;
  let n3 = t3.a >= 0.999 ? `` : ` / ${t3.a.toFixed(2)}`;
  return `oklch(${(t3.l * 100).toFixed(1)}% ${t3.c.toFixed(3)} ${t3.h.toFixed(1)}${n3})`;
}
function T(e3) {
  let t3 = Number(e3);
  return Number.isFinite(t3) ? t3 : null;
}
function E(e3) {
  let t3 = e3.trim();
  if (!t3) return null;
  if (t3 === `transparent`) return `#00000000`;
  if (t3.startsWith(`#`)) return a(t3) ? i(a(t3)) : null;
  let n3 = t3.match(/^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);
  if (n3) {
    let e4 = n3[4], t4 = e4 == null ? 1 : e4.endsWith(`%`) ? Number(e4) / 100 : Number(e4);
    return i({ r: Number(n3[1]), g: Number(n3[2]), b: Number(n3[3]), a: t4 });
  }
  let r3 = t3.match(/^hsla?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)%\s*[,\s]\s*([\d.]+)%(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);
  if (r3) {
    let e4 = m(Number(r3[1]), Number(r3[2]) / 100, Number(r3[3]) / 100), t4 = r3[4], n4 = t4 == null ? 1 : t4.endsWith(`%`) ? Number(t4) / 100 : Number(t4);
    return i({ ...e4, a: n4 });
  }
  let o3 = t3.match(/^oklch\(\s*([\d.]+)%?\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\s*\)$/i);
  if (o3) {
    let e4 = o3[1], n4 = t3.includes(`%`) || Number(e4) > 1 ? Number(e4) / 100 : Number(e4), r4 = o3[4], i3 = r4 == null ? 1 : r4.endsWith(`%`) ? Number(r4) / 100 : Number(r4);
    return d(n4, Number(o3[2]), Number(o3[3]), i3);
  }
  return /^[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(t3) ? E(`#${t3}`) : (T(t3), null);
}
function D(e3) {
  return e3 === `transparent` || e3.startsWith(`#`) || /^(rgb|hsl|oklch)/i.test(e3) || e3.includes(`gradient`);
}
function O(e3) {
  let t3 = u(e3);
  if (!t3) return [];
  let r3 = (e4, r4 = 0) => d(n(t3.l + r4, 0.18, 0.86), t3.c, t3.h + e4, t3.a);
  return [{ id: `comp`, name: `Compl\xE9mentaire`, hexes: [e3, r3(180)] }, { id: `ana`, name: `Analogue`, hexes: [r3(-28), e3, r3(28)] }, { id: `tri`, name: `Triade`, hexes: [e3, r3(120), r3(240)] }, { id: `split`, name: `Compl\xE9mentaire adjacente`, hexes: [e3, r3(150), r3(210)] }];
}
function k(e3) {
  let t3 = u(e3);
  return t3 ? [[`50`, 0.96], [`100`, 0.9], [`200`, 0.82], [`300`, 0.72], [`400`, 0.62], [`500`, 0.52], [`600`, 0.44], [`700`, 0.36], [`800`, 0.27], [`900`, 0.18]].map(([e4, n3]) => {
    let r3 = n3 > 0.9 || n3 < 0.22 ? 0.45 : n3 > 0.8 ? 0.75 : 1;
    return { step: e4, hex: d(n3, t3.c * r3, t3.h, t3.a) };
  }) : [];
}
function A(e3, t3 = 5) {
  let n3 = /* @__PURE__ */ new Map();
  for (let t4 = 0; t4 < e3.length; t4 += 4) {
    if (e3[t4 + 3] < 200) continue;
    let r4 = e3[t4], i3 = e3[t4 + 1], a2 = e3[t4 + 2], o4 = `${Math.round(r4 / 28) * 28},${Math.round(i3 / 28) * 28},${Math.round(a2 / 28) * 28}`, s3 = n3.get(o4) ?? { r: 0, g: 0, b: 0, n: 0 };
    s3.r += r4, s3.g += i3, s3.b += a2, s3.n += 1, n3.set(o4, s3);
  }
  let r3 = [...n3.values()].map((e4) => ({ hex: i({ r: e4.r / e4.n, g: e4.g / e4.n, b: e4.b / e4.n, a: 1 }), n: e4.n })).sort((e4, t4) => t4.n - e4.n), o3 = [];
  for (let e4 of r3) if (o3.every((t4) => {
    let n4 = a(t4), r4 = a(e4.hex);
    return Math.hypot(n4.r - r4.r, n4.g - r4.g, n4.b - r4.b) > 42;
  }) && o3.push(e4.hex), o3.length >= t3) break;
  return o3;
}
function j(e3, t3 = 6) {
  let n3 = document.createElement(`canvas`);
  n3.width = 64, n3.height = 64;
  let r3 = n3.getContext(`2d`, { willReadFrequently: true });
  return r3 ? (r3.drawImage(e3, 0, 0, 64, 64), A(r3.getImageData(0, 0, 64, 64).data, t3)) : [];
}

// studio:seed
var o2 = (e3) => ({ t: `literal`, v: e3 });
var s2 = (e3) => ({ t: `alias`, ref: e3 });
var c2 = (e3, t3) => ({ t: `scale`, ref: e3, steps: t3 });
var l2 = (e3) => ({ t: `type`, base: `font.size.base`, ratio: `font.ratio`, step: e3 });
var u2 = (e3, t3, n3) => ({ t: `shift`, ref: e3, dl: t3, ...n3 == null ? {} : { alpha: n3 } });
function d2(e3, t3, n3, r3, i3, a2, o3 = ``) {
  return { id: e3, name: t3, group: n3, kind: r3, type: i3, value: a2, description: o3, locked: false };
}
function f2(e3, t3, n3, r3) {
  return { id: e3, name: t3, blurb: n3, overrides: Object.fromEntries(r3) };
}
function p2(e3, t3, n3, r3, i3) {
  return { id: e3, name: t3, group: n3, description: r3, bindings: i3.map(([e4, t4]) => ({ prop: e4, tokenId: t4 })) };
}
var m2 = [[`radius`, `button.radius`], [`px`, `button.px`], [`py`, `button.py`], [`fontSize`, `button.fontSize`], [`fontFamily`, `button.fontFamily`], [`weight`, `button.weight`], [`tracking`, `button.tracking`], [`duration`, `button.duration`], [`ease`, `button.ease`], [`shadow`, `button.shadow`], [`borderWidth`, `button.borderWidth`]];
function h2() {
  return { showColumns: false, showBaseline: false, showGolden: false, showRosette: false, showSpacing: false, showGuides: false, useGolden: true, ratio: 1.618 };
}
function g2() {
  return { display: `bento`, direction: `row`, align: `stretch`, justify: `between`, gap: `space.4`, columns: 3, fluid: true, density: `balanced`, contentWidth: 1120, mediaRatio: `4/3`, mediaFit: `cover` };
}
function _2() {
  return [{ id: `mat-paper`, name: `Papier`, texture: `paper`, blur: 0, opacity: 1, grain: 0.18, shadow: `0 16px 40px rgb(27 23 20 / 0.08)`, note: `Grain fin, ombre courte.` }, { id: `mat-glass`, name: `Verre`, texture: `glass`, blur: 16, opacity: 0.72, grain: 0.04, shadow: `0 18px 50px rgb(27 23 20 / 0.12)`, note: `Flou d'arri\xE8re-plan, lisible si le contraste tient.` }, { id: `mat-metal`, name: `M\xE9tal`, texture: `metal`, blur: 0, opacity: 1, grain: 0.12, shadow: `inset 0 1px 0 rgb(255 255 255 / 0.35), 0 12px 30px rgb(27 23 20 / 0.18)`, note: `Reflet lin\xE9aire, pas de flou.` }, { id: `mat-wood`, name: `Bois`, texture: `wood`, blur: 0, opacity: 1, grain: 0.08, shadow: `0 10px 24px rgb(27 23 20 / 0.12)`, note: `Fibres d\xE9riv\xE9es de l'encre et de l'ocre.` }, { id: `mat-stone`, name: `Pierre`, texture: `stone`, blur: 0, opacity: 1, grain: 0.28, shadow: `0 14px 28px rgb(27 23 20 / 0.16)`, note: `Grain plus pr\xE9sent, relief mat.` }, { id: `mat-fabric`, name: `Tissu`, texture: `fabric`, blur: 0, opacity: 1, grain: 0.16, shadow: `0 8px 20px rgb(27 23 20 / 0.1)`, note: `Trame crois\xE9e, ombre proche.` }];
}
function v2() {
  let e3 = [[`color.paper.0`, `Papier 0`, `Papier`, `#F6F1E8`], [`color.paper.1`, `Papier 1`, `Papier`, `#EBE3D4`], [`color.paper.2`, `Papier 2`, `Papier`, `#DDD2C0`], [`color.paper.3`, `Papier 3`, `Papier`, `#CFC2AB`], [`color.ink.0`, `Encre 0`, `Encre`, `#1B1714`], [`color.ink.1`, `Encre 1`, `Encre`, `#3C352F`], [`color.ink.2`, `Encre 2`, `Encre`, `#5C534C`], [`color.ink.3`, `Encre 3`, `Encre`, `#8A8076`], [`color.cinnabar.50`, `Cinabre 50`, `Cinabre`, `#F8EBE6`], [`color.cinnabar.100`, `Cinabre 100`, `Cinabre`, `#F3D5CC`], [`color.cinnabar.300`, `Cinabre 300`, `Cinabre`, `#E38B76`], [`color.cinnabar.500`, `Cinabre 500`, `Cinabre`, `#B33D28`], [`color.cinnabar.700`, `Cinabre 700`, `Cinabre`, `#8E2E1C`], [`color.cinnabar.900`, `Cinabre 900`, `Cinabre`, `#4C1810`], [`color.moss.100`, `Mousse 100`, `Mousse`, `#E2EDE4`], [`color.moss.500`, `Mousse 500`, `Mousse`, `#2F6A45`], [`color.moss.700`, `Mousse 700`, `Mousse`, `#1C432C`], [`color.ochre.100`, `Ocre 100`, `Ocre`, `#F8E8C6`], [`color.ochre.500`, `Ocre 500`, `Ocre`, `#A87420`], [`color.ochre.700`, `Ocre 700`, `Ocre`, `#6E4C10`], [`color.slate.0`, `Ardoise 0`, `Ardoise`, `#F4F6F8`], [`color.slate.200`, `Ardoise 200`, `Ardoise`, `#D5DCE3`], [`color.slate.700`, `Ardoise 700`, `Ardoise`, `#3E4C5A`], [`color.slate.900`, `Ardoise 900`, `Ardoise`, `#12181F`], [`color.cyan.300`, `Cyan 300`, `Cyan`, `#7EE0DA`], [`color.cyan.500`, `Cyan 500`, `Cyan`, `#0E8F88`], [`color.gold.200`, `Or 200`, `Or`, `#F4E7C6`], [`color.gold.500`, `Or 500`, `Or`, `#7A5C28`], [`color.navy.800`, `Marine 800`, `Marine`, `#1A2744`], [`color.night.700`, `Nuit 700`, `Nuit`, `#2C2824`], [`color.night.800`, `Nuit 800`, `Nuit`, `#1C1916`], [`color.night.900`, `Nuit 900`, `Nuit`, `#100E0C`], [`color.clay.500`, `Argile 500`, `Argile`, `#A85A3E`], [`color.sage.200`, `Sauge 200`, `Sauge`, `#D5E2D2`], [`color.sage.800`, `Sauge 800`, `Sauge`, `#24352C`], [`color.yellow.400`, `Signal 400`, `Signal`, `#E2D200`]].map(([e4, t4, n4, r4]) => d2(e4, t4, n4, `primitive`, `color`, o2(r4), `Valeur fondamentale.`)), t3 = [d2(`color.bg`, `Fond`, `R\xF4les`, `semantic`, `color`, s2(`color.paper.0`), `Fond de page.`), d2(`color.bg.subtle`, `Fond secondaire`, `R\xF4les`, `semantic`, `color`, s2(`color.paper.1`), `Surfaces basses.`), d2(`color.bg.inverse`, `Fond inverse`, `R\xF4les`, `semantic`, `color`, s2(`color.ink.0`), `Bandes invers\xE9es.`), d2(`color.fg`, `Texte`, `R\xF4les`, `semantic`, `color`, s2(`color.ink.0`), `Texte principal.`), d2(`color.fg.muted`, `Texte secondaire`, `R\xF4les`, `semantic`, `color`, s2(`color.ink.2`), `Texte de soutien.`), d2(`color.fg.inverse`, `Texte inverse`, `R\xF4les`, `semantic`, `color`, s2(`color.paper.0`), `Texte sur fond inverse.`), d2(`color.accent`, `Accent`, `R\xF4les`, `semantic`, `color`, s2(`color.cinnabar.500`), `Couleur d'action.`), d2(`color.accent.fg`, `Texte d'accent`, `R\xF4les`, `semantic`, `color`, s2(`color.paper.0`), `Texte pos\xE9 sur l'accent.`), d2(`color.accent.subtle`, `Accent doux`, `R\xF4les`, `semantic`, `color`, s2(`color.cinnabar.50`), `Fond d'accent discret.`), d2(`color.border`, `Filet`, `R\xF4les`, `semantic`, `color`, s2(`color.paper.2`), `Bordure par d\xE9faut.`), d2(`color.border.strong`, `Filet fort`, `R\xF4les`, `semantic`, `color`, s2(`color.ink.1`), `S\xE9parations marqu\xE9es.`), d2(`color.success`, `Succ\xE8s`, `R\xF4les`, `semantic`, `color`, s2(`color.moss.500`), `Validation.`), d2(`color.success.fg`, `Texte succ\xE8s`, `R\xF4les`, `semantic`, `color`, s2(`color.paper.0`)), d2(`color.success.subtle`, `Succ\xE8s doux`, `R\xF4les`, `semantic`, `color`, s2(`color.moss.100`)), d2(`color.warning`, `Alerte`, `R\xF4les`, `semantic`, `color`, s2(`color.ochre.700`), `Avertissement, contraste texte.`), d2(`color.warning.fg`, `Texte alerte`, `R\xF4les`, `semantic`, `color`, s2(`color.paper.0`)), d2(`color.warning.subtle`, `Alerte douce`, `R\xF4les`, `semantic`, `color`, s2(`color.ochre.100`)), d2(`color.danger`, `Danger`, `R\xF4les`, `semantic`, `color`, s2(`color.cinnabar.700`)), d2(`color.danger.fg`, `Texte danger`, `R\xF4les`, `semantic`, `color`, s2(`color.paper.0`)), d2(`color.danger.subtle`, `Danger doux`, `R\xF4les`, `semantic`, `color`, s2(`color.cinnabar.50`)), d2(`color.focus`, `Focus`, `R\xF4les`, `semantic`, `color`, s2(`color.cinnabar.700`), `Anneau de focus, 3:1 minimum.`), d2(`color.chart.1`, `S\xE9rie 1`, `R\xF4les`, `semantic`, `color`, s2(`color.accent`)), d2(`color.chart.2`, `S\xE9rie 2`, `R\xF4les`, `semantic`, `color`, s2(`color.moss.500`)), d2(`color.chart.3`, `S\xE9rie 3`, `R\xF4les`, `semantic`, `color`, s2(`color.ochre.500`))], n3 = [d2(`font.family.display`, `Famille display`, `Typographie`, `primitive`, `font`, o2(`Fraunces Variable`), `Titres et chiffres. Police variable (opsz, douceur, wonk).`), d2(`font.family.sans`, `Famille texte`, `Typographie`, `primitive`, `font`, o2(`Outfit`), `Interface et texte courant.`), d2(`font.family.mono`, `Famille mono`, `Typographie`, `primitive`, `font`, o2(`IBM Plex Mono`), `Jetons et donn\xE9es.`), d2(`font.size.base`, `Taille de r\xE9f\xE9rence`, `Typographie`, `primitive`, `number`, o2(16), `Les niveaux qui suivent la raison se recalculent.`), d2(`font.ratio`, `Raison`, `Typographie`, `primitive`, `number`, o2(1.25), `\xC9chelle modulaire.`), d2(`font.weight.regular`, `Graisse texte`, `Typographie`, `primitive`, `number`, o2(400)), d2(`font.weight.medium`, `Graisse moyenne`, `Typographie`, `primitive`, `number`, o2(500)), d2(`font.weight.semibold`, `Graisse forte`, `Typographie`, `primitive`, `number`, o2(600)), d2(`font.weight.display`, `Graisse display`, `Typographie`, `primitive`, `number`, o2(560)), d2(`font.leading.display`, `Interligne display`, `Typographie`, `primitive`, `number`, o2(1.05)), d2(`font.leading.heading`, `Interligne titre`, `Typographie`, `primitive`, `number`, o2(1.15)), d2(`font.leading.body`, `Interligne texte`, `Typographie`, `primitive`, `number`, o2(1.55)), d2(`font.tracking.display`, `Approche display`, `Typographie`, `primitive`, `number`, o2(-0.03)), d2(`font.tracking.normal`, `Approche texte`, `Typographie`, `primitive`, `number`, o2(0)), d2(`font.tracking.label`, `Approche label`, `Typographie`, `primitive`, `number`, o2(0.08)), d2(`font.opsz.display`, `Axe optique display`, `Typographie`, `primitive`, `number`, o2(80), `opsz Fraunces, ignor\xE9 par les autres familles.`), d2(`font.opsz.body`, `Axe optique texte`, `Typographie`, `primitive`, `number`, o2(18)), d2(`font.soft`, `Douceur`, `Typographie`, `primitive`, `number`, o2(30), `Axe SOFT de Fraunces.`), d2(`font.wonk`, `Wonk`, `Typographie`, `primitive`, `number`, o2(1), `Axe WONK de Fraunces.`)], r3 = [[`font.size.caption`, `L\xE9gende`, -1, `Notes, m\xE9tadonn\xE9es.`], [`font.size.label`, `Label`, -1, `Libell\xE9s et navigation.`], [`font.size.sm`, `Petit`, -1, `Texte compact.`], [`font.size.body`, `Corps`, 0, `Paragraphe.`], [`font.size.button`, `Bouton`, 0, `Libell\xE9 d'action.`], [`font.size.h6`, `Titre 6`, 1, ``], [`font.size.h5`, `Titre 5`, 2, ``], [`font.size.h4`, `Titre 4`, 3, ``], [`font.size.h3`, `Titre 3`, 4, ``], [`font.size.h2`, `Titre 2`, 5, ``], [`font.size.h1`, `Titre 1`, 6, ``], [`font.size.display`, `Display`, 7, `Couvertures et affiches.`]].map(([e4, t4, n4, r4]) => d2(e4, t4, `\xC9chelle`, `semantic`, `number`, l2(n4), r4 || `Niveau d\xE9riv\xE9 de la taille de r\xE9f\xE9rence.`)), i3 = [d2(`space.base`, `Base d'espacement`, `Espace`, `primitive`, `number`, o2(4), `Unit\xE9, 4 px par d\xE9faut.`), ...[1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24].map((e4) => d2(`space.${e4}`, `Espace ${e4}`, `Espace`, `semantic`, `number`, c2(`space.base`, e4), `${e4} \xD7 la base.`))], a2 = [d2(`radius.base`, `Rayon de base`, `Forme`, `primitive`, `number`, o2(4)), d2(`radius.sm`, `Rayon S`, `Forme`, `semantic`, `number`, c2(`radius.base`, 1)), d2(`radius.md`, `Rayon M`, `Forme`, `semantic`, `number`, c2(`radius.base`, 2)), d2(`radius.lg`, `Rayon L`, `Forme`, `semantic`, `number`, c2(`radius.base`, 4)), d2(`radius.xl`, `Rayon XL`, `Forme`, `semantic`, `number`, c2(`radius.base`, 6)), d2(`radius.full`, `Rayon plein`, `Forme`, `primitive`, `number`, o2(999), `Dissoci\xE9 de la base : les pastilles restent rondes sauf th\xE8me explicite.`), d2(`border.width`, `\xC9paisseur`, `Forme`, `primitive`, `number`, o2(1)), d2(`size.min-target`, `Cible minimale`, `Forme`, `primitive`, `number`, o2(44), `Hauteur minimale des contr\xF4les.`), d2(`size.content`, `Largeur de page`, `Forme`, `primitive`, `number`, o2(1120)), d2(`size.measure`, `Mesure de texte`, `Forme`, `primitive`, `number`, o2(68), `Largeur de lecture, en caract\xE8res.`), d2(`grid.columns`, `Colonnes`, `Grille`, `primitive`, `number`, o2(12)), d2(`grid.gap`, `Goutti\xE8re`, `Grille`, `semantic`, `number`, s2(`space.4`)), d2(`grid.margin`, `Marge`, `Grille`, `semantic`, `number`, s2(`space.6`)), d2(`bp.phone`, `T\xE9l\xE9phone`, `Points de rupture`, `primitive`, `number`, o2(390)), d2(`bp.tablet`, `Tablette`, `Points de rupture`, `primitive`, `number`, o2(768)), d2(`bp.laptop`, `Portable`, `Points de rupture`, `primitive`, `number`, o2(1024)), d2(`bp.desktop`, `Bureau`, `Points de rupture`, `primitive`, `number`, o2(1280))], f3 = [d2(`shadow.sm`, `Ombre courte`, `Ombre`, `primitive`, `shadow`, o2(`0 1px 2px rgb(27 23 20 / 0.06)`)), d2(`shadow.md`, `Ombre`, `Ombre`, `primitive`, `shadow`, o2(`0 16px 40px rgb(27 23 20 / 0.10)`)), d2(`shadow.lg`, `Ombre longue`, `Ombre`, `primitive`, `shadow`, o2(`0 28px 70px rgb(27 23 20 / 0.16)`)), d2(`shadow.none`, `Sans ombre`, `Ombre`, `primitive`, `shadow`, o2(`none`)), d2(`gradient.accent`, `D\xE9grad\xE9 accent`, `D\xE9grad\xE9`, `semantic`, `gradient`, { t: `gradient`, kind: `linear`, angle: 145, stops: [{ at: 0, ref: `color.cinnabar.300` }, { at: 1, ref: `color.cinnabar.700` }] }, `Suit les primitives cinabre.`), d2(`gradient.quiet`, `D\xE9grad\xE9 papier`, `D\xE9grad\xE9`, `semantic`, `gradient`, { t: `gradient`, kind: `linear`, angle: 180, stops: [{ at: 0, ref: `color.paper.0` }, { at: 1, ref: `color.paper.1` }] }), d2(`material.blur`, `Flou`, `Mati\xE8re`, `primitive`, `number`, o2(0)), d2(`material.opacity`, `Opacit\xE9 de mati\xE8re`, `Mati\xE8re`, `primitive`, `number`, o2(1)), d2(`material.grain`, `Grain`, `Mati\xE8re`, `primitive`, `number`, o2(0)), d2(`material.texture`, `Texture`, `Mati\xE8re`, `primitive`, `string`, o2(`none`)), d2(`motion.duration.fast`, `Dur\xE9e courte`, `Mouvement`, `primitive`, `motion`, o2(140)), d2(`motion.duration.base`, `Dur\xE9e`, `Mouvement`, `primitive`, `motion`, o2(220)), d2(`motion.duration.slow`, `Dur\xE9e longue`, `Mouvement`, `primitive`, `motion`, o2(420)), d2(`motion.delay`, `D\xE9lai`, `Mouvement`, `primitive`, `motion`, o2(40)), d2(`motion.ease`, `Courbe`, `Mouvement`, `primitive`, `motion`, o2(`cubic-bezier(0.22, 1, 0.36, 1)`)), d2(`motion.distance`, `Amplitude`, `Mouvement`, `primitive`, `motion`, o2(8)), d2(`motion.scale`, `\xC9chelle active`, `Mouvement`, `primitive`, `number`, o2(0.98))], p3 = [d2(`button.bg`, `Fond bouton`, `Bouton`, `component`, `color`, s2(`color.accent`)), d2(`button.fg`, `Texte bouton`, `Bouton`, `component`, `color`, s2(`color.accent.fg`)), d2(`button.bg.hover`, `Fond survol`, `Bouton`, `component`, `color`, u2(`button.bg`, -0.06)), d2(`button.bg.active`, `Fond actif`, `Bouton`, `component`, `color`, u2(`button.bg`, -0.1)), d2(`button.bg.error`, `Fond erreur`, `Bouton`, `component`, `color`, s2(`color.danger`)), d2(`button.bg.success`, `Fond succ\xE8s`, `Bouton`, `component`, `color`, s2(`color.success`)), d2(`button.radius`, `Rayon bouton`, `Bouton`, `component`, `number`, s2(`radius.md`)), d2(`button.px`, `Padding horizontal`, `Bouton`, `component`, `number`, s2(`space.4`)), d2(`button.py`, `Padding vertical`, `Bouton`, `component`, `number`, s2(`space.4`)), d2(`button.fontSize`, `Taille bouton`, `Bouton`, `component`, `number`, s2(`font.size.button`)), d2(`button.fontFamily`, `Police bouton`, `Bouton`, `component`, `font`, s2(`font.family.sans`)), d2(`button.weight`, `Graisse bouton`, `Bouton`, `component`, `number`, s2(`font.weight.medium`)), d2(`button.tracking`, `Approche bouton`, `Bouton`, `component`, `number`, s2(`font.tracking.label`)), d2(`button.duration`, `Dur\xE9e bouton`, `Bouton`, `component`, `motion`, s2(`motion.duration.fast`)), d2(`button.ease`, `Courbe bouton`, `Bouton`, `component`, `motion`, s2(`motion.ease`)), d2(`button.shadow`, `Ombre bouton`, `Bouton`, `component`, `shadow`, s2(`shadow.sm`)), d2(`button.borderWidth`, `Filet bouton`, `Bouton`, `component`, `number`, s2(`border.width`)), d2(`button.ghost.bg`, `Fond ghost`, `Bouton`, `component`, `color`, o2(`transparent`), `Volontairement dissoci\xE9 de l'accent.`), d2(`button.ghost.fg`, `Texte ghost`, `Bouton`, `component`, `color`, s2(`color.fg`)), d2(`button.ghost.border`, `Filet ghost`, `Bouton`, `component`, `color`, s2(`color.border.strong`)), d2(`button.ghost.bg.hover`, `Survol ghost`, `Bouton`, `component`, `color`, s2(`color.bg.subtle`)), d2(`button.quiet.fg`, `Texte quiet`, `Bouton`, `component`, `color`, s2(`color.accent`)), d2(`button.quiet.bg`, `Fond quiet`, `Bouton`, `component`, `color`, o2(`transparent`), `Dissoci\xE9 : pas de fond.`), d2(`card.bg`, `Fond carte`, `Carte`, `component`, `color`, s2(`color.bg`)), d2(`card.fg`, `Texte carte`, `Carte`, `component`, `color`, s2(`color.fg`)), d2(`card.muted`, `Texte secondaire carte`, `Carte`, `component`, `color`, s2(`color.fg.muted`)), d2(`card.radius`, `Rayon carte`, `Carte`, `component`, `number`, s2(`radius.lg`)), d2(`card.pad`, `Padding carte`, `Carte`, `component`, `number`, s2(`space.5`)), d2(`card.gap`, `\xC9cart carte`, `Carte`, `component`, `number`, s2(`space.4`)), d2(`card.border`, `Filet carte`, `Carte`, `component`, `color`, s2(`color.border`)), d2(`card.borderWidth`, `\xC9paisseur carte`, `Carte`, `component`, `number`, s2(`border.width`)), d2(`card.shadow`, `Ombre carte`, `Carte`, `component`, `shadow`, s2(`shadow.md`)), d2(`card.blur`, `Flou carte`, `Carte`, `component`, `number`, s2(`material.blur`)), d2(`card.opacity`, `Opacit\xE9 carte`, `Carte`, `component`, `number`, s2(`material.opacity`)), d2(`input.bg`, `Fond champ`, `Champ`, `component`, `color`, s2(`color.bg`)), d2(`input.fg`, `Texte champ`, `Champ`, `component`, `color`, s2(`color.fg`)), d2(`input.border`, `Filet champ`, `Champ`, `component`, `color`, s2(`color.border.strong`)), d2(`input.radius`, `Rayon champ`, `Champ`, `component`, `number`, s2(`radius.md`)), d2(`input.px`, `Padding champ X`, `Champ`, `component`, `number`, s2(`space.4`)), d2(`input.py`, `Padding champ Y`, `Champ`, `component`, `number`, s2(`space.4`)), d2(`input.fontSize`, `Taille champ`, `Champ`, `component`, `number`, s2(`font.size.body`)), d2(`input.fontFamily`, `Police champ`, `Champ`, `component`, `font`, s2(`font.family.sans`)), d2(`input.focus`, `Focus champ`, `Champ`, `component`, `color`, s2(`color.focus`)), d2(`badge.bg`, `Fond badge`, `Badge`, `component`, `color`, s2(`color.accent.subtle`)), d2(`badge.fg`, `Texte badge`, `Badge`, `component`, `color`, s2(`color.accent`)), d2(`badge.radius`, `Rayon badge`, `Badge`, `component`, `number`, s2(`radius.full`)), d2(`badge.px`, `Padding badge`, `Badge`, `component`, `number`, s2(`space.2`)), d2(`badge.fontSize`, `Taille badge`, `Badge`, `component`, `number`, s2(`font.size.caption`)), d2(`badge.fontFamily`, `Police badge`, `Badge`, `component`, `font`, s2(`font.family.sans`)), d2(`badge.tracking`, `Approche badge`, `Badge`, `component`, `number`, s2(`font.tracking.label`)), d2(`badge.weight`, `Graisse badge`, `Badge`, `component`, `number`, s2(`font.weight.medium`)), d2(`nav.fg`, `Texte navigation`, `Navigation`, `component`, `color`, s2(`color.fg`)), d2(`nav.muted`, `Navigation secondaire`, `Navigation`, `component`, `color`, s2(`color.fg.muted`)), d2(`nav.fontSize`, `Taille navigation`, `Navigation`, `component`, `number`, s2(`font.size.label`)), d2(`nav.fontFamily`, `Police navigation`, `Navigation`, `component`, `font`, s2(`font.family.sans`)), d2(`nav.tracking`, `Approche navigation`, `Navigation`, `component`, `number`, s2(`font.tracking.label`)), d2(`nav.gap`, `\xC9cart navigation`, `Navigation`, `component`, `number`, s2(`space.4`)), d2(`quote.fontFamily`, `Police citation`, `Citation`, `component`, `font`, s2(`font.family.display`)), d2(`quote.fontSize`, `Taille citation`, `Citation`, `component`, `number`, s2(`font.size.h4`)), d2(`quote.fg`, `Couleur citation`, `Citation`, `component`, `color`, s2(`color.fg`)), d2(`quote.leading`, `Interligne citation`, `Citation`, `component`, `number`, s2(`font.leading.heading`)), d2(`avatar.size`, `Taille avatar`, `Avatar`, `component`, `number`, s2(`space.12`)), d2(`avatar.radius`, `Rayon avatar`, `Avatar`, `component`, `number`, s2(`radius.full`)), d2(`avatar.bg`, `Fond avatar`, `Avatar`, `component`, `color`, s2(`color.accent`)), d2(`avatar.fg`, `Texte avatar`, `Avatar`, `component`, `color`, s2(`color.accent.fg`)), d2(`avatar.font`, `Police avatar`, `Avatar`, `component`, `font`, s2(`font.family.sans`)), d2(`table.border`, `Filet tableau`, `Tableau`, `component`, `color`, s2(`color.border`)), d2(`table.fg`, `Texte tableau`, `Tableau`, `component`, `color`, s2(`color.fg`)), d2(`table.muted`, `Texte tableau secondaire`, `Tableau`, `component`, `color`, s2(`color.fg.muted`)), d2(`table.header`, `Fond d'en-t\xEAte`, `Tableau`, `component`, `color`, s2(`color.bg.subtle`)), d2(`table.fontSize`, `Taille tableau`, `Tableau`, `component`, `number`, s2(`font.size.sm`)), d2(`table.font`, `Police tableau`, `Tableau`, `component`, `font`, s2(`font.family.sans`)), d2(`table.pad`, `Padding cellule`, `Tableau`, `component`, `number`, s2(`space.3`)), d2(`stat.valueFont`, `Police chiffre`, `Indicateur`, `component`, `font`, s2(`font.family.display`)), d2(`stat.valueSize`, `Taille chiffre`, `Indicateur`, `component`, `number`, s2(`font.size.h2`)), d2(`stat.labelSize`, `Taille label`, `Indicateur`, `component`, `number`, s2(`font.size.caption`)), d2(`stat.fg`, `Couleur chiffre`, `Indicateur`, `component`, `color`, s2(`color.fg`)), d2(`stat.muted`, `Couleur label`, `Indicateur`, `component`, `color`, s2(`color.fg.muted`))];
  return [...e3, ...t3, ...n3, ...r3, ...i3, ...a2, ...f3, ...p3];
}
function y2() {
  let e3 = o2;
  return [f2(`atelier`, `Atelier`, `Encre chaude et cinabre. Th\xE8me de r\xE9f\xE9rence, sans surcharge.`, []), f2(`minimal`, `Minimaliste`, `Graphite sur papier clair. Une seule famille.`, [[`color.bg`, s2(`color.slate.0`)], [`color.bg.subtle`, s2(`color.slate.200`)], [`color.fg`, s2(`color.ink.0`)], [`color.fg.muted`, s2(`color.ink.2`)], [`color.accent`, s2(`color.ink.0`)], [`color.accent.fg`, s2(`color.slate.0`)], [`color.accent.subtle`, s2(`color.slate.200`)], [`color.border`, s2(`color.slate.200`)], [`color.focus`, s2(`color.ink.0`)], [`font.family.display`, e3(`Instrument Sans`)], [`shadow.md`, e3(`0 12px 30px rgb(18 24 31 / 0.06)`)]]), f2(`luxe`, `Luxe`, `Nuit et or. Les composants restent les m\xEAmes.`, [[`color.bg`, s2(`color.night.900`)], [`color.bg.subtle`, s2(`color.night.800`)], [`color.bg.inverse`, s2(`color.paper.0`)], [`color.fg`, s2(`color.paper.0`)], [`color.fg.muted`, s2(`color.paper.2`)], [`color.fg.inverse`, s2(`color.ink.0`)], [`color.accent`, s2(`color.gold.500`)], [`color.accent.fg`, s2(`color.paper.0`)], [`color.accent.subtle`, s2(`color.night.700`)], [`color.border`, s2(`color.night.700`)], [`color.border.strong`, s2(`color.gold.500`)], [`color.focus`, s2(`color.gold.200`)], [`font.family.display`, e3(`Fraunces Variable`)], [`shadow.md`, e3(`0 18px 50px rgb(0 0 0 / 0.35)`)]]), f2(`editorial`, `\xC9ditorial`, `Grandes capitales, filet noir, accent cinabre.`, [[`font.family.display`, e3(`Newsreader`)], [`font.tracking.display`, e3(-0.035)], [`font.ratio`, e3(1.333)], [`color.border.strong`, s2(`color.ink.0`)]]), f2(`brutalist`, `Brutaliste`, `Angles droits, filet noir, jaune signal. Le rayon plein est aussi remis \xE0 z\xE9ro.`, [[`color.bg`, e3(`#FFFFFF`)], [`color.bg.subtle`, e3(`#F2F2F2`)], [`color.fg`, e3(`#000000`)], [`color.fg.muted`, e3(`#1A1A1A`)], [`color.fg.inverse`, e3(`#FFFFFF`)], [`color.bg.inverse`, e3(`#000000`)], [`color.accent`, s2(`color.yellow.400`)], [`color.accent.fg`, e3(`#000000`)], [`color.accent.subtle`, e3(`#F4F4F4`)], [`color.border`, e3(`#000000`)], [`color.border.strong`, e3(`#000000`)], [`color.focus`, e3(`#000000`)], [`radius.base`, e3(0)], [`radius.full`, e3(0)], [`border.width`, e3(2)], [`shadow.sm`, e3(`none`)], [`shadow.md`, e3(`none`)], [`shadow.lg`, e3(`none`)], [`font.family.display`, e3(`Outfit`)], [`font.family.sans`, e3(`Outfit`)], [`font.tracking.display`, e3(0)]]), f2(`organic`, `Organique`, `Sauge, argile, rayons plus larges.`, [[`color.bg`, s2(`color.sage.200`)], [`color.bg.subtle`, e3(`#E7F0E4`)], [`color.fg`, s2(`color.sage.800`)], [`color.fg.muted`, s2(`color.moss.700`)], [`color.accent`, s2(`color.clay.500`)], [`color.accent.fg`, e3(`#FFF8F3`)], [`color.accent.subtle`, e3(`#F3DDD2`)], [`color.border`, e3(`#B7C7B4`)], [`color.border.strong`, s2(`color.sage.800`)], [`color.focus`, s2(`color.clay.500`)], [`radius.base`, e3(10)], [`font.family.display`, e3(`Fraunces Variable`)]]), f2(`cinematic`, `Cin\xE9matographique`, `Nuit, cinabre clair, grain.`, [[`color.bg`, s2(`color.night.900`)], [`color.bg.subtle`, s2(`color.night.800`)], [`color.fg`, s2(`color.paper.0`)], [`color.fg.muted`, s2(`color.paper.2`)], [`color.fg.inverse`, s2(`color.ink.0`)], [`color.bg.inverse`, s2(`color.paper.1`)], [`color.accent`, s2(`color.cinnabar.300`)], [`color.accent.fg`, s2(`color.night.900`)], [`color.accent.subtle`, s2(`color.night.700`)], [`color.border`, s2(`color.night.700`)], [`color.focus`, s2(`color.cinnabar.300`)], [`material.grain`, e3(0.22)], [`font.family.display`, e3(`Fraunces Variable`)]]), f2(`futurist`, `Futuriste`, `Ardoise et cyan. Syne en display.`, [[`color.bg`, s2(`color.slate.900`)], [`color.bg.subtle`, e3(`#1B242E`)], [`color.fg`, s2(`color.slate.0`)], [`color.fg.muted`, s2(`color.slate.200`)], [`color.accent`, s2(`color.cyan.300`)], [`color.accent.fg`, s2(`color.night.900`)], [`color.accent.subtle`, e3(`#123431`)], [`color.border`, e3(`#2C3A46`)], [`color.border.strong`, s2(`color.cyan.300`)], [`color.focus`, s2(`color.cyan.300`)], [`font.family.display`, e3(`Syne`)], [`radius.base`, e3(2)]]), f2(`institutional`, `Institutionnel`, `Marine, papier, Literata.`, [[`color.fg`, s2(`color.navy.800`)], [`color.fg.muted`, s2(`color.slate.700`)], [`color.accent`, s2(`color.navy.800`)], [`color.accent.fg`, s2(`color.paper.0`)], [`color.accent.subtle`, s2(`color.slate.200`)], [`color.border.strong`, s2(`color.navy.800`)], [`color.focus`, s2(`color.navy.800`)], [`font.family.display`, e3(`Literata`)], [`font.family.sans`, e3(`Outfit`)]]), f2(`monochrome`, `Monochrome`, `Aucune teinte. L'accent est l'encre.`, [[`color.accent`, s2(`color.ink.0`)], [`color.accent.fg`, s2(`color.paper.0`)], [`color.accent.subtle`, s2(`color.paper.2`)], [`color.success`, s2(`color.ink.1`)], [`color.success.fg`, s2(`color.paper.0`)], [`color.danger`, s2(`color.ink.0`)], [`color.danger.fg`, s2(`color.paper.0`)], [`color.warning`, s2(`color.ink.1`)], [`color.warning.fg`, s2(`color.paper.0`)], [`color.focus`, s2(`color.ink.0`)], [`color.chart.1`, s2(`color.ink.0`)], [`color.chart.2`, s2(`color.ink.2`)], [`color.chart.3`, s2(`color.ink.3`)]]), f2(`accessible`, `Accessible`, `Contraste renforc\xE9 et corps \xE0 18 px. L'\xE9chelle suit.`, [[`color.bg`, e3(`#FFFFFF`)], [`color.bg.subtle`, e3(`#F2F2F2`)], [`color.fg`, e3(`#000000`)], [`color.fg.muted`, e3(`#3A3A3A`)], [`color.accent`, e3(`#0B3D91`)], [`color.accent.fg`, e3(`#FFFFFF`)], [`color.accent.subtle`, e3(`#E5EEF9`)], [`color.border`, e3(`#1A1A1A`)], [`color.border.strong`, e3(`#000000`)], [`color.focus`, e3(`#0B3D91`)], [`color.success`, e3(`#0D5C2E`)], [`color.success.fg`, e3(`#FFFFFF`)], [`color.danger`, e3(`#8E1B12`)], [`color.danger.fg`, e3(`#FFFFFF`)], [`color.warning`, e3(`#6A3D00`)], [`color.warning.fg`, e3(`#FFFFFF`)], [`font.size.base`, e3(18)], [`font.family.sans`, e3(`Outfit`)]])];
}
function b2() {
  return [p2(`button.primary`, `Bouton`, `Actions`, `Action principale. H\xE9rite de l'accent.`, [[`bg`, `button.bg`], [`fg`, `button.fg`], [`bgHover`, `button.bg.hover`], [`bgActive`, `button.bg.active`], [`bgError`, `button.bg.error`], [`bgSuccess`, `button.bg.success`], [`borderColor`, `button.bg`], ...m2]), p2(`button.ghost`, `Bouton ghost`, `Actions`, `Fond dissoci\xE9. Le filet suit le r\xF4le fort.`, [[`bg`, `button.ghost.bg`], [`fg`, `button.ghost.fg`], [`bgHover`, `button.ghost.bg.hover`], [`bgActive`, `button.ghost.bg.hover`], [`bgError`, `button.bg.error`], [`bgSuccess`, `button.bg.success`], [`borderColor`, `button.ghost.border`], ...m2]), p2(`button.quiet`, `Bouton texte`, `Actions`, `Sans fond. La couleur suit l'accent.`, [[`bg`, `button.quiet.bg`], [`fg`, `button.quiet.fg`], [`bgHover`, `button.ghost.bg.hover`], [`bgActive`, `button.ghost.bg.hover`], [`bgError`, `button.bg.error`], [`bgSuccess`, `button.bg.success`], [`borderColor`, `button.quiet.bg`], ...m2]), p2(`input`, `Champ`, `Formulaires`, `Saisie. L'anneau suit le focus.`, [[`bg`, `input.bg`], [`fg`, `input.fg`], [`borderColor`, `input.border`], [`focus`, `input.focus`], [`radius`, `input.radius`], [`px`, `input.px`], [`py`, `input.py`], [`fontSize`, `input.fontSize`], [`fontFamily`, `input.fontFamily`], [`borderWidth`, `border.width`]]), p2(`card`, `Carte`, `Contenu`, `Surface. Mati\xE8re, ombre et rayon viennent des jetons carte.`, [[`bg`, `card.bg`], [`fg`, `card.fg`], [`muted`, `card.muted`], [`radius`, `card.radius`], [`pad`, `card.pad`], [`gap`, `card.gap`], [`borderColor`, `card.border`], [`borderWidth`, `card.borderWidth`], [`shadow`, `card.shadow`], [`blur`, `card.blur`], [`opacity`, `card.opacity`]]), p2(`badge`, `Badge`, `Contenu`, `\xC9tiquette. Le plein est ind\xE9pendant du rayon de base.`, [[`bg`, `badge.bg`], [`fg`, `badge.fg`], [`radius`, `badge.radius`], [`px`, `badge.px`], [`fontSize`, `badge.fontSize`], [`fontFamily`, `badge.fontFamily`], [`tracking`, `badge.tracking`], [`weight`, `badge.weight`]]), p2(`avatar`, `Avatar`, `Contenu`, `Initiale sur l'accent.`, [[`size`, `avatar.size`], [`radius`, `avatar.radius`], [`bg`, `avatar.bg`], [`fg`, `avatar.fg`], [`fontFamily`, `avatar.font`]]), p2(`nav`, `Navigation`, `Navigation`, `Liens. L'\xE9tat courant utilise le texte principal.`, [[`fg`, `nav.fg`], [`muted`, `nav.muted`], [`fontSize`, `nav.fontSize`], [`fontFamily`, `nav.fontFamily`], [`tracking`, `nav.tracking`], [`gap`, `nav.gap`]]), p2(`footer`, `Pied de page`, `Navigation`, `M\xEAme voix que la navigation.`, [[`fg`, `nav.muted`], [`fontSize`, `nav.fontSize`], [`fontFamily`, `nav.fontFamily`], [`gap`, `space.4`]]), p2(`quote`, `Citation`, `Contenu`, `Display, interligne de titre.`, [[`fg`, `quote.fg`], [`fontSize`, `quote.fontSize`], [`fontFamily`, `quote.fontFamily`], [`leading`, `quote.leading`]]), p2(`table`, `Tableau`, `Donn\xE9es`, `Lignes triables dans les repr\xE9sentations.`, [[`fg`, `table.fg`], [`muted`, `table.muted`], [`header`, `table.header`], [`borderColor`, `table.border`], [`fontSize`, `table.fontSize`], [`fontFamily`, `table.font`], [`pad`, `table.pad`]]), p2(`stat`, `Indicateur`, `Donn\xE9es`, `Chiffre display.`, [[`fg`, `stat.fg`], [`muted`, `stat.muted`], [`valueFont`, `stat.valueFont`], [`valueSize`, `stat.valueSize`], [`labelSize`, `stat.labelSize`]]), p2(`chart`, `Graphique`, `Donn\xE9es`, `S\xE9ries li\xE9es aux r\xF4les chromatiques.`, [[`c1`, `color.chart.1`], [`c2`, `color.chart.2`], [`c3`, `color.chart.3`], [`fg`, `color.fg.muted`], [`grid`, `color.border`], [`fontFamily`, `font.family.sans`]]), p2(`tabs`, `Onglets`, `Navigation`, `L'onglet actif prend l'accent.`, [[`fg`, `nav.fg`], [`muted`, `nav.muted`], [`bg`, `color.accent`], [`bgText`, `color.accent.fg`], [`fontSize`, `nav.fontSize`], [`fontFamily`, `nav.fontFamily`], [`radius`, `radius.md`], [`pad`, `space.3`]]), p2(`slider`, `Curseur`, `Formulaires`, `Piste papier, pouce accent.`, [[`bg`, `color.bg.subtle`], [`fg`, `color.accent`], [`thumb`, `color.accent`], [`fontFamily`, `font.family.sans`], [`fontSize`, `font.size.label`]]), p2(`toast`, `Notification`, `Retour`, `Surface carte, liser\xE9 de succ\xE8s ou de danger.`, [[`bg`, `card.bg`], [`fg`, `card.fg`], [`borderColor`, `color.success`], [`radius`, `card.radius`], [`pad`, `space.4`], [`shadow`, `shadow.md`], [`fontFamily`, `font.family.sans`]]), p2(`modal`, `Modale`, `Retour`, `M\xEAme rayon que la carte, ombre longue.`, [[`bg`, `card.bg`], [`fg`, `card.fg`], [`muted`, `card.muted`], [`radius`, `card.radius`], [`pad`, `card.pad`], [`borderColor`, `card.border`], [`shadow`, `shadow.lg`], [`fontFamily`, `font.family.sans`]]), p2(`menu`, `Menu`, `Navigation`, `Liste sur surface carte.`, [[`bg`, `card.bg`], [`fg`, `card.fg`], [`muted`, `nav.muted`], [`radius`, `radius.md`], [`pad`, `space.2`], [`fontSize`, `font.size.body`], [`fontFamily`, `font.family.sans`], [`shadow`, `shadow.md`]]), p2(`timeline`, `Frise`, `Contenu`, `Filet et points d'accent.`, [[`fg`, `color.fg`], [`muted`, `color.fg.muted`], [`line`, `color.border.strong`], [`dot`, `color.accent`], [`fontFamily`, `font.family.sans`], [`fontSize`, `font.size.sm`]]), p2(`calendar`, `Calendrier`, `Contenu`, `Jour courant sur l'accent.`, [[`bg`, `card.bg`], [`fg`, `card.fg`], [`muted`, `card.muted`], [`accent`, `color.accent`], [`accentFg`, `color.accent.fg`], [`radius`, `radius.md`], [`fontFamily`, `font.family.sans`], [`fontSize`, `font.size.sm`]]), p2(`carousel`, `Carrousel`, `Contenu`, `Contr\xF4les bouton, plaques g\xE9om\xE9triques.`, [[`bg`, `color.bg.subtle`], [`fg`, `color.fg`], [`accent`, `color.accent`], [`radius`, `card.radius`], [`fontFamily`, `font.family.display`]]), p2(`gallery`, `Galerie`, `Contenu`, `Planches issues de la palette.`, [[`bg`, `card.bg`], [`fg`, `card.fg`], [`radius`, `card.radius`], [`gap`, `card.gap`], [`accent`, `color.accent`]]), p2(`player`, `Lecteur`, `Contenu`, `Transport d'interface. Le temps avance vraiment, sans fichier audio.`, [[`bg`, `color.bg.inverse`], [`fg`, `color.fg.inverse`], [`accent`, `color.accent`], [`radius`, `radius.lg`], [`fontFamily`, `font.family.sans`]]), p2(`header`, `En-t\xEAte`, `Navigation`, `Marque display et navigation.`, [[`fg`, `color.fg`], [`muted`, `color.fg.muted`], [`fontFamily`, `font.family.display`], [`navFont`, `nav.fontFamily`], [`gap`, `nav.gap`]])];
}
function x2() {
  return { tokens: v2(), themes: y2(), activeThemeId: `atelier`, components: b2(), geometry: h2(), layout: g2(), materials: _2(), reducedMotion: false };
}
function S2() {
  let e3 = x2();
  e3.activeThemeId = `minimal`, e3.appearance = `light`, e3.official = true, e3.layout = { ...g2(), density: `balanced`, mediaRatio: `4/3`, mediaFit: `cover`, contentWidth: 1120 };
  let t3 = e3.themes.find((e4) => e4.id === `minimal`);
  t3 && (t3.overrides[`font.family.display`] = { t: `literal`, v: `Outfit` }, t3.overrides[`font.family.sans`] = { t: `literal`, v: `Outfit` }, t3.overrides[`shadow.md`] = { t: `literal`, v: `none` });
  for (let [t4, n3] of [[`space.base`, 4]]) {
    let r3 = e3.tokens.find((e4) => e4.id === t4);
    r3 && (r3.value = { t: `literal`, v: n3 });
  }
  return e3;
}
function w2(e3, t3 = x2()) {
  let n3 = Date.now();
  return { id: `prj-${Math.random().toString(36).slice(2, 8)}`, name: e3, createdAt: n3, updatedAt: n3, snapshot: t3, versions: [] };
}

// studio:offers
var e2 = [{ id: "culture", modules: [`hero`, `identite`, `presentation`, `agenda`, `evenements`, `galerie`, `contact`, `studio`, `parametres`] }, { id: "association", modules: [`hero`, `identite`, `presentation`, `gouvernance`, `documents`, `projets`, `evenements`, `studio`, `parametres`] }, { id: "territoires", modules: [`hero`, `identite`, `presentation`, `agenda`, `evenements`, `localisation`, `contact`, `studio`, `parametres`] }, { id: "pro", modules: [`hero`, `identite`, `presentation`, `services`, `agenda`, `reservation`, `contact`, `studio`, `parametres`] }];
var t2 = e2.map((o3) => o3.id);
function n2(t3) {
  return e2.find((e3) => e3.id === t3) ?? null;
}
function r2(e3) {
  let n3 = e3.toLowerCase(), r3 = [];
  return /théâtre|theatre|musée|musee|festival|spectacle|culture|scène|scene/.test(n3) && r3.push(`culture`), /association|fondation|solidar|adhés|adhes|bénévole|benevole|réseau associatif|reseau associatif/.test(n3) && r3.push(`association`), /commune|territoire|collectiv|tourisme|mairie|mont noir|destination/.test(n3) && r3.push(`territoires`), /artiste|artisan|commerçant|commercant|indépendant|independant|entreprise|sax|boutique|activité professionnelle|activite professionnelle/.test(n3) && r3.push(`pro`), t2.filter((e4) => r3.includes(e4));
}
function i2(e3) {
  return [...new Set(e3.flatMap((e4) => n2(e4)?.modules ?? []))];
}

// studio:native
function y3(e3) {
  if (!Number.isFinite(e3)) return `\u2014`;
  let t3 = Math.round(e3 * 1e3) / 1e3;
  return String(t3);
}
function b3(e3) {
  return typeof e3 == `number` && Number.isFinite(e3) ? e3 : typeof e3 == `string` && e3.trim() !== `` && Number.isFinite(Number(e3)) ? Number(e3) : null;
}
function ee(e3, t3) {
  return e3?.type === `color` || e3?.type === `gradient` || typeof t3 == `string` && (D(t3) || t3.includes(`gradient(`));
}
function te(e3, t3, n3) {
  let r3 = n3?.[e3.id];
  return r3?.layer === `theme` ? r3.value : t3?.overrides[e3.id] && !e3.locked ? t3.overrides[e3.id] : r3?.layer === `token` ? r3.value : e3.value;
}
function ne(e3, t3, n3 = null) {
  let r3 = new Map(e3.map((e4) => [e4.id, e4])), a2 = /* @__PURE__ */ new Map();
  function o3(e4, s3) {
    if (s3.includes(e4)) return { value: null, display: `cycle`, chain: [...s3, e4], cycle: true, missing: false, color: false };
    let c3 = a2.get(e4);
    if (c3) return c3;
    let l3 = r3.get(e4);
    if (!l3) return { value: null, display: `manquant`, chain: [e4], cycle: false, missing: true, color: false };
    let u3 = te(l3, t3, n3), d3 = [...s3, e4], f3;
    if (u3.t === `literal`) f3 = { value: u3.v, display: String(u3.v), chain: [e4], cycle: false, missing: false, color: ee(l3, u3.v) };
    else if (u3.t === `alias`) {
      let t4 = o3(u3.ref, d3);
      f3 = { ...t4, chain: [e4, ...t4.chain], color: t4.color || l3.type === `color` };
    } else if (u3.t === `scale`) {
      let t4 = o3(u3.ref, d3), n4 = b3(t4.value), r4 = n4 == null ? null : n4 * u3.steps;
      f3 = { value: r4, display: r4 == null ? `\u2014` : y3(r4), chain: [e4, ...t4.chain], cycle: t4.cycle, missing: t4.missing || r4 == null, color: false };
    } else if (u3.t === `type`) {
      let t4 = o3(u3.base, d3), n4 = o3(u3.ratio, d3), r4 = b3(t4.value), i3 = b3(n4.value), a3 = r4 == null || i3 == null ? null : r4 * i3 ** u3.step;
      f3 = { value: a3, display: a3 == null ? `\u2014` : y3(a3), chain: [e4, ...t4.chain], cycle: t4.cycle || n4.cycle, missing: t4.missing || n4.missing || a3 == null, color: false };
    } else if (u3.t === `shift`) {
      let t4 = o3(u3.ref, d3), n4 = typeof t4.value == `string` ? t4.value : ``, r4 = n4.startsWith(`#`) ? f(n4, u3.dl ?? 0, u3.dc ?? 0, u3.dh ?? 0, u3.alpha) : null;
      f3 = { value: r4, display: r4 ?? `\u2014`, chain: [e4, ...t4.chain], cycle: t4.cycle, missing: t4.missing || !r4, color: true };
    } else {
      let t4 = u3.stops.map((e5) => ({ dep: o3(e5.ref, d3), at: e5.at })), n4 = t4.some((e5) => e5.dep.cycle), r4 = t4.some((e5) => e5.dep.missing || typeof e5.dep.value != `string`), i3 = t4.map((e5) => `${e5.dep.value} ${Math.round(e5.at * 100)}%`).join(`, `), a3 = u3.kind === `radial` ? `radial-gradient(circle, ${i3})` : `linear-gradient(${u3.angle}deg, ${i3})`;
      f3 = { value: r4 || n4 ? null : a3, display: r4 || n4 ? `\u2014` : a3, chain: [e4, ...t4.flatMap((e5) => e5.dep.chain)], cycle: n4, missing: r4, color: true };
    }
    return a2.set(e4, f3), f3;
  }
  for (let t4 of e3) o3(t4.id, []);
  return a2;
}
function ae(e3) {
  return e3.themes.find((t3) => t3.id === e3.activeThemeId) ?? e3.themes[0];
}
function x3(e3) {
  return structuredClone(e3);
}
var de = (e3) => {
  let t3, n3 = /* @__PURE__ */ new Set(), r3 = (e4, r4) => {
    let i4 = typeof e4 == `function` ? e4(t3) : e4;
    if (!Object.is(i4, t3)) {
      let e5 = t3;
      t3 = r4 ?? (typeof i4 != `object` || !i4) ? i4 : Object.assign({}, t3, i4), n3.forEach((n4) => n4(t3, e5));
    }
  }, i3 = () => t3, a2 = { setState: r3, getState: i3, getInitialState: () => o3, subscribe: (e4) => (n3.add(e4), () => n3.delete(e4)) }, o3 = t3 = e3(r3, i3, a2);
  return a2;
};
var fe = ((e3) => e3 ? de(e3) : de);
var pe = (e3) => e3;
function me(e3, t3 = pe) {
  let n3 = g3.useSyncExternalStore(e3.subscribe, g3.useCallback(() => t3(e3.getState()), [e3, t3]), g3.useCallback(() => t3(e3.getInitialState()), [e3, t3]));
  return g3.useDebugValue(n3), n3;
}
var he = (e3) => {
  let t3 = fe(e3), n3 = (e4) => me(t3, e4);
  return Object.assign(n3, t3), n3;
};
var ge = ((e3) => e3 ? he(e3) : he);
var be = [{ id: `desktop`, label: `Desktop`, width: 1280 }, { id: `laptop`, label: `Laptop`, width: 1024 }, { id: `tablet`, label: `Tablette`, width: 768 }, { id: `mobile`, label: `Mobile`, width: 390 }];
var Se = [{ kind: `heading`, label: `Titre`, group: `Texte` }, { kind: `text`, label: `Paragraphe`, group: `Texte` }, { kind: `quote`, label: `Citation`, group: `Texte` }, { kind: `image`, label: `Image`, group: `M\xE9dia` }, { kind: `video`, label: `Vid\xE9o`, group: `M\xE9dia` }, { kind: `audio`, label: `Audio`, group: `M\xE9dia` }, { kind: `button`, label: `Bouton`, group: `Action` }, { kind: `link`, label: `Lien`, group: `Action` }, { kind: `icon`, label: `Ic\xF4ne`, group: `Action` }, { kind: `menu`, label: `Menu`, group: `Action` }, { kind: `shape`, label: `Forme`, group: `Structure` }, { kind: `container`, label: `Conteneur`, group: `Structure` }, { kind: `stack`, label: `Pile`, group: `Structure` }, { kind: `grid`, label: `Grille`, group: `Structure` }, { kind: `gallery`, label: `Galerie`, group: `Structure` }, { kind: `card`, label: `Carte`, group: `Structure` }, { kind: `form`, label: `Formulaire`, group: `Donn\xE9es` }, { kind: `input`, label: `Champ`, group: `Donn\xE9es` }, { kind: `table`, label: `Tableau`, group: `Donn\xE9es` }, { kind: `calendar`, label: `Calendrier`, group: `Donn\xE9es` }, { kind: `map`, label: `Lieu`, group: `Donn\xE9es` }, { kind: `timeline`, label: `Timeline`, group: `Donn\xE9es` }, { kind: `dial`, label: `Cadran`, group: `Donn\xE9es` }, { kind: `stat`, label: `Chiffre`, group: `Donn\xE9es` }];
var Ce = [{ kind: `hero`, label: `Hero`, note: `Ouverture, titre, appel` }, { kind: `presentation`, label: `Pr\xE9sentation`, note: `Une id\xE9e, une image` }, { kind: `services`, label: `Services`, note: `Trois cartes li\xE9es` }, { kind: `gallery`, label: `Galerie`, note: `Planche d'images` }, { kind: `portfolio`, label: `Portfolio`, note: `R\xE9alisations` }, { kind: `team`, label: `\xC9quipe`, note: `Personnes et chiffre` }, { kind: `pricing`, label: `Tarifs`, note: `Tableau des prix` }, { kind: `testimonials`, label: `T\xE9moignages`, note: `Une citation` }, { kind: `timeline`, label: `Timeline`, note: `\xC9tapes du lieu` }, { kind: `events`, label: `\xC9v\xE9nements`, note: `Calendrier et date` }, { kind: `booking`, label: `R\xE9servation`, note: `Formulaire de visite` }, { kind: `contact`, label: `Contact`, note: `Coordonn\xE9es et lieu` }, { kind: `faq`, label: `FAQ`, note: `Questions` }, { kind: `video`, label: `Vid\xE9o`, note: `Lecteur` }, { kind: `figures`, label: `Chiffres`, note: `Quelques mesures` }, { kind: `header`, label: `Navigation`, note: `En-t\xEAte partag\xE9` }, { kind: `footer`, label: `Pied de page`, note: `Pied partag\xE9` }];
var we = [{ id: `hero-plein`, kind: `hero`, label: `Plein \xE9cran`, note: `Image large, titre ensuite` }, { id: `hero-gauche`, kind: `hero`, label: `Texte \xE0 gauche`, note: `Texte et image` }, { id: `hero-centre`, kind: `hero`, label: `Texte centr\xE9`, note: `Titre au centre` }, { id: `hero-split`, kind: `hero`, label: `Divis\xE9`, note: `Deux colonnes \xE9gales` }, { id: `hero-video`, kind: `hero`, label: `Vid\xE9o`, note: `Lecteur et titre` }, { id: `hero-bento`, kind: `hero`, label: `Bento`, note: `Titre et quatre cases` }, { id: `hero-intention`, kind: `hero`, label: `Intention`, note: `Image, titre, action` }, { id: `pres-texte`, kind: `presentation`, label: `Texte seul`, note: `Sans image` }, { id: `pres-image`, kind: `presentation`, label: `Image et texte`, note: `C\xF4te \xE0 c\xF4te` }, { id: `pres-editorial`, kind: `presentation`, label: `Grille \xE9ditoriale`, note: `Mesure et visuel` }, { id: `services-cartes`, kind: `services`, label: `Cartes`, note: `Trois offres` }, { id: `services-grille`, kind: `services`, label: `Grille`, note: `Quatre cases` }, { id: `services-liste`, kind: `services`, label: `Liste`, note: `Lignes` }, { id: `services-accordeon`, kind: `services`, label: `Accord\xE9on`, note: `Lignes d\xE9pliables` }, { id: `services-besoins`, kind: `services`, label: `Besoins`, note: `Quatre entr\xE9es d\xE9pliables` }, { id: `pricing-cartes`, kind: `pricing`, label: `Cartes`, note: `Offres c\xF4te \xE0 c\xF4te` }, { id: `pricing-tableau`, kind: `pricing`, label: `Tableau`, note: `Lignes de prix` }, { id: `pricing-liste`, kind: `pricing`, label: `Liste`, note: `D\xE9tail de chaque offre` }, { id: `gallery-grille`, kind: `gallery`, label: `Grille`, note: `Trois colonnes` }, { id: `gallery-mosaique`, kind: `gallery`, label: `Mosa\xEFque`, note: `Une grande, deux petites` }, { id: `gallery-carrousel`, kind: `gallery`, label: `Carrousel`, note: `D\xE9filement` }, { id: `gallery-asym`, kind: `gallery`, label: `Asym\xE9trique`, note: `Une image dominante` }, { id: `portfolio-grille`, kind: `portfolio`, label: `Grille`, note: `R\xE9alisations` }, { id: `portfolio-mosaique`, kind: `portfolio`, label: `Mosa\xEFque`, note: `Une grande, deux petites` }, { id: `team-grille`, kind: `team`, label: `Grille`, note: `Personnes` }, { id: `team-liste`, kind: `team`, label: `Liste`, note: `Noms en ligne` }, { id: `timeline-vertical`, kind: `timeline`, label: `Verticale`, note: `Du haut vers le bas` }, { id: `timeline-horizontal`, kind: `timeline`, label: `Horizontale`, note: `De gauche \xE0 droite` }, { id: `timeline-chrono`, kind: `timeline`, label: `Chronologique`, note: `Dates et faits` }, { id: `events-mois`, kind: `events`, label: `Mois`, note: `Grille du mois` }, { id: `events-semaine`, kind: `events`, label: `Semaine`, note: `Sept jours` }, { id: `events-agenda`, kind: `events`, label: `Agenda`, note: `Les dates \xE0 venir` }, { id: `events-liste`, kind: `events`, label: `Liste`, note: `Les \xE9v\xE9nements du registre` }, { id: `events-vedette`, kind: `events`, label: `Vedette`, note: `Une fiche large, puis les autres` }, { id: `contact-form`, kind: `contact`, label: `Formulaire`, note: `Message local` }, { id: `contact-coords`, kind: `contact`, label: `Coordonn\xE9es`, note: `Le registre` }, { id: `contact-map`, kind: `contact`, label: `Carte`, note: `L'adresse saisie` }, { id: `contact-split`, kind: `contact`, label: `Divis\xE9`, note: `Formulaire et lieu` }, { id: `faq-liste`, kind: `faq`, label: `Liste`, note: `Questions` }, { id: `faq-accordeon`, kind: `faq`, label: `Accord\xE9on`, note: `R\xE9ponses d\xE9pliables` }, { id: `video-plein`, kind: `video`, label: `Plein cadre`, note: `Lecteur large` }, { id: `video-split`, kind: `video`, label: `Divis\xE9`, note: `Texte et lecteur` }, { id: `figures-ligne`, kind: `figures`, label: `Ligne`, note: `Trois chiffres` }, { id: `figures-grille`, kind: `figures`, label: `Grille`, note: `Quatre mesures` }, { id: `quotes-une`, kind: `testimonials`, label: `Une citation`, note: `Un t\xE9moignage` }, { id: `quotes-grille`, kind: `testimonials`, label: `Grille`, note: `Trois citations` }, { id: `booking-form`, kind: `booking`, label: `Formulaire`, note: `Interface locale` }, { id: `booking-split`, kind: `booking`, label: `Divis\xE9`, note: `Texte et formulaire` }, { id: `header-simple`, kind: `header`, label: `Simple`, note: `Nom et pages` }, { id: `header-marque`, kind: `header`, label: `Avec affichage`, note: `Nom, pages, options d'affichage` }, { id: `footer-simple`, kind: `footer`, label: `Simple`, note: `Nom et coordonn\xE9es` }];
function S3(e3) {
  return we.find((t3) => t3.kind === e3)?.id ?? ``;
}
var Ee = (e3) => `${e3}-${Math.random().toString(36).slice(2, 8)}`;
function C2(e3) {
  return { tokenId: e3 };
}
function w3(e3) {
  let t3 = e3 === `heading` || e3 === `quote` || e3 === `stat`;
  return { color: C2(e3 === `button` ? `button.fg` : `color.fg`), bg: C2(e3 === `button` ? `button.bg` : e3 === `card` || e3 === `input` ? `color.bg.subtle` : `color.bg`), font: C2(t3 ? `font.family.display` : `font.family.sans`), size: C2(e3 === `heading` ? `font.size.h1` : e3 === `stat` ? `font.size.h2` : e3 === `quote` ? `font.size.h3` : `font.size.body`), radius: C2(e3 === `button` || e3 === `image` || e3 === `card` ? `radius.md` : `radius.lg`), align: `start`, width: e3 === `image` || e3 === `heading` || e3 === `container` || e3 === `grid` || e3 === `stack` || e3 === `gallery` || e3 === `calendar` || e3 === `form` || e3 === `table` || e3 === `map` || e3 === `timeline` || e3 === `video` ? `full` : `auto` };
}
function T2(e3, t3 = {}) {
  let n3 = Se.find((t4) => t4.kind === e3)?.label ?? e3, r3 = { id: Ee(`el`), kind: e3, name: n3, style: w3(e3), text: e3 === `heading` ? `Habiter autrement.` : e3 === `text` ? `R\xE9sidences basses, pour un jour plus clair.` : e3 === `quote` ? `La pierre d\xE9cide de l'ombre.` : e3 === `button` ? `D\xE9couvrir` : e3 === `link` ? `En savoir plus` : e3 === `stat` ? `18` : e3 === `icon` ? `\u2726` : ``, src: e3 === `image` || e3 === `gallery` ? `/demo/villa.jpg` : e3 === `video` ? `` : void 0, href: e3 === `button` || e3 === `link` ? `` : void 0, columns: e3 === `grid` || e3 === `gallery` ? 3 : void 0, children: e3 === `container` || e3 === `stack` || e3 === `grid` || e3 === `card` ? [] : void 0 };
  return { ...r3, ...t3, id: t3.id ?? r3.id, style: t3.style ?? r3.style };
}
function De(e3) {
  switch (e3) {
    case `header`:
      return [T2(`heading`, { text: `C\xE8dre.`, style: { ...w3(`heading`), size: C2(`font.size.h4`) } }), T2(`menu`, { text: `\xC0 propos \xB7 Visite` })];
    case `footer`:
      return [T2(`text`, { text: `C\xE8dre`, contentKey: `name` }), T2(`text`, { text: `12, rue des Tilleuls`, contentKey: `address` }), T2(`text`, { text: `Architecture / Nature / Gens` })];
    case `hero`:
      return [T2(`text`, { text: `Architecture`, style: { ...w3(`text`), size: C2(`font.size.caption`), color: C2(`color.fg.muted`) } }), T2(`heading`, { text: `Habiter autrement.` }), T2(`text`, { text: `R\xE9sidences basses, pour un jour plus clair.`, contentKey: `description` }), T2(`button`, { text: `D\xE9couvrir`, interaction: { on: `click`, action: `page`, target: `` } }), T2(`image`, { src: `/demo/villa.jpg`, text: `Villa et bassin` })];
    case `presentation`:
      return [T2(`heading`, { text: `La pi\xE8ce, avant le discours.`, style: { ...w3(`heading`), size: C2(`font.size.h2`) } }), T2(`text`, { text: `Une maison basse. La lumi\xE8re entre par le long c\xF4t\xE9.` }), T2(`image`, { src: `/demo/interior.jpg` })];
    case `services`:
      return [T2(`heading`, { text: `Ce que nous tenons.`, style: { ...w3(`heading`), size: C2(`font.size.h2`) } }), T2(`card`, { text: `Maison basse`, children: [T2(`text`, { text: `Lumi\xE8re par le long c\xF4t\xE9.` })] }), T2(`card`, { text: `Atelier`, children: [T2(`text`, { text: `La pierre d\xE9cide de l'ombre.` })] }), T2(`card`, { text: `Visite`, children: [T2(`text`, { text: `Le jeudi, en fin de jour.` })] })];
    case `gallery`:
    case `portfolio`:
      return [T2(`heading`, { text: `Nos r\xE9alisations`, style: { ...w3(`heading`), size: C2(`font.size.h2`) } }), T2(`gallery`, { columns: 3, children: [T2(`image`, { src: `/demo/villa.jpg` }), T2(`image`, { src: `/demo/interior.jpg` }), T2(`image`, { src: `/demo/house.jpg` })] })];
    case `team`:
      return [T2(`heading`, { text: `L'atelier`, style: { ...w3(`heading`), size: C2(`font.size.h2`) } }), T2(`stat`, { text: `06`, name: `Personnes` }), T2(`text`, { text: `Architectes, une jardini\xE8re, un charpentier.` })];
    case `pricing`:
      return [T2(`heading`, { text: `Tarifs`, style: { ...w3(`heading`), size: C2(`font.size.h2`) } }), T2(`table`)];
    case `testimonials`:
      return [T2(`quote`, { text: `On reste pour la lumi\xE8re, pas pour la vue.` }), T2(`text`, { text: `Visite du jeudi`, style: { ...w3(`text`), color: C2(`color.fg.muted`) } })];
    case `timeline`:
      return [T2(`heading`, { text: `Le temps du lieu`, style: { ...w3(`heading`), size: C2(`font.size.h2`) } }), T2(`timeline`)];
    case `events`:
      return [T2(`heading`, { text: `\xC0 venir`, style: { ...w3(`heading`), size: C2(`font.size.h2`) } }), T2(`calendar`), T2(`text`, { text: `Portes ouvertes, le jeudi.` })];
    case `booking`:
      return [T2(`heading`, { text: `R\xE9server une visite`, style: { ...w3(`heading`), size: C2(`font.size.h2`) } }), T2(`form`)];
    case `contact`:
      return [T2(`heading`, { text: `\xC9crire`, style: { ...w3(`heading`), size: C2(`font.size.h2`) } }), T2(`text`, { text: `01 42 00 18 06`, contentKey: `phone` }), T2(`text`, { text: `visite@cedre.studio`, contentKey: `email` }), T2(`map`), T2(`form`)];
    case `faq`:
      return [T2(`heading`, { text: `Questions`, style: { ...w3(`heading`), size: C2(`font.size.h2`) } }), T2(`text`, { text: `Les visites se prennent le jeudi. La maison se visite \xE0 pied.` })];
    case `video`:
      return [T2(`heading`, { text: `Vid\xE9o`, style: { ...w3(`heading`), size: C2(`font.size.h2`) } }), T2(`video`, { text: `` })];
    case `figures`:
      return [T2(`stat`, { text: ``, name: `Mesure` }), T2(`stat`, { text: ``, name: `Mesure` }), T2(`stat`, { text: ``, name: `Mesure` })];
    default:
      return [T2(`text`)];
  }
}
function E2() {
  return { ...w3(`heading`), size: C2(`font.size.h2`) };
}
function D2() {
  return { ...w3(`text`), size: C2(`font.size.caption`), color: C2(`color.fg.muted`) };
}
function O2(e3, t3, n3 = `cover`) {
  return T2(`image`, { src: e3 === `example` ? `/demo/studio.jpg` : ``, text: e3 === `example` ? `Exemple` : ``, style: { ...w3(`image`), ratio: t3, fit: n3, width: `full` } });
}
function k2(e3, t3, n3 = `name`) {
  return e3 === `example` ? T2(`heading`, { text: `Exemple`, style: E2() }) : T2(`heading`, { text: (t3?.[n3] ?? t3?.name ?? ``).trim(), contentKey: `name`, style: E2() });
}
function A2(e3, t3) {
  return e3 === `example` ? T2(`text`, { text: `Exemple. Ce texte se remplace.`, style: { ...w3(`text`), width: `2/3` } }) : T2(`text`, { text: (t3?.description ?? ``).trim(), contentKey: `description`, style: { ...w3(`text`), width: `2/3` } });
}
function Oe(e3, t3) {
  return T2(`timeline`, { flow: t3, children: (e3 === `example` ? [`Exemple \u2014 2019`, `Exemple \u2014 2022`, `Exemple \u2014 2026`] : [``, ``, ``]).map((e4) => T2(`text`, { text: e4, contentKey: void 0 })) });
}
function ke(e3, t3, n3, r3) {
  let i3 = { ...E2(), align: `center` }, a2 = (e4) => T2(`card`, { text: n3 === `example` ? `Exemple \u2014 ${e4}` : ``, children: [T2(`text`, { text: n3 === `example` ? `Exemple. Sans prix invent\xE9.` : ``, contentKey: void 0 })] });
  switch (t3) {
    case `hero-plein`:
      return [O2(n3, `21/9`), k2(n3, r3), A2(n3, r3), T2(`button`, { text: n3 === `example` ? `Exemple` : `Continuer` })];
    case `hero-gauche`:
      return [T2(`grid`, { columns: 2, children: [T2(`stack`, { children: [k2(n3, r3), A2(n3, r3), T2(`button`, { text: n3 === `example` ? `Exemple` : `Continuer` })] }), O2(n3, `4/3`)] })];
    case `hero-centre`:
      return [T2(`heading`, { text: n3 === `example` ? `Exemple` : (r3?.name ?? ``).trim(), contentKey: n3 === `example` ? void 0 : `name`, style: i3 }), A2(n3, r3), O2(n3, `16/9`)];
    case `hero-split`:
      return [T2(`grid`, { columns: 2, children: [O2(n3, `3/4`), T2(`stack`, { children: [k2(n3, r3), A2(n3, r3)] })] })];
    case `hero-video`:
      return [T2(`video`, { src: ``, text: n3 === `example` ? `Exemple` : ``, style: { ...w3(`video`), ratio: `16/9`, fit: `contain`, width: `full` } }), k2(n3, r3)];
    case `hero-bento`:
      return [k2(n3, r3), T2(`grid`, { columns: 2, children: [O2(n3, `1/1`), O2(n3, `1/1`), T2(`card`, { text: n3 === `example` ? `Exemple` : r3?.hours ?? ``, contentKey: n3 === `example` ? void 0 : `hours`, children: [T2(`text`, { text: n3 === `example` ? `Exemple` : r3?.address ?? ``, contentKey: n3 === `example` ? void 0 : `address` })] }), T2(`card`, { text: n3 === `example` ? `Exemple` : r3?.phone ?? ``, contentKey: n3 === `example` ? void 0 : `phone`, children: [T2(`text`, { text: n3 === `example` ? `Exemple` : r3?.email ?? ``, contentKey: n3 === `example` ? void 0 : `email` })] })] })];
    case `hero-intention`:
      return [O2(n3, `16/9`), T2(`text`, { text: n3 === `example` ? `Exemple` : ``, contentKey: n3 === `example` ? void 0 : `name`, style: { ...D2(), color: { tokenId: `color.fg`, detached: `#f4f4f4` } } }), T2(`heading`, { text: n3 === `example` ? `Exemple` : (r3?.name ?? ``).trim(), contentKey: n3 === `example` ? void 0 : `name`, style: { ...E2(), color: { tokenId: `color.fg`, detached: `#f7f7f7` } } }), T2(`text`, { text: n3 === `example` ? `Exemple. Ce texte se remplace.` : (r3?.description ?? ``).trim(), contentKey: n3 === `example` ? void 0 : `description`, style: { ...w3(`text`), color: { tokenId: `color.fg`, detached: `#f0f0f0` }, width: `2/3` } }), T2(`button`, { text: n3 === `example` ? `Exemple` : `Continuer`, style: { ...w3(`button`), color: { tokenId: `button.fg`, detached: `#111111` }, bg: { tokenId: `button.bg`, detached: `#f5f5f5` } } })];
    case `pres-texte`:
      return [k2(n3, r3), A2(n3, r3)];
    case `pres-image`:
      return [T2(`grid`, { columns: 2, children: [O2(n3, `4/3`), T2(`stack`, { children: [k2(n3, r3), A2(n3, r3)] })] })];
    case `pres-editorial`:
      return [T2(`text`, { text: n3 === `example` ? `Exemple` : ``, style: D2() }), k2(n3, r3), A2(n3, r3), O2(n3, `16/9`)];
    case `services-cartes`:
      return [k2(n3, r3), T2(`grid`, { columns: 3, children: [a2(`un`), a2(`deux`), a2(`trois`)] })];
    case `services-grille`:
      return [k2(n3, r3), T2(`grid`, { columns: 2, children: [a2(`un`), a2(`deux`), a2(`trois`), a2(`quatre`)] })];
    case `services-liste`:
      return [k2(n3, r3), ...[1, 2, 3].map(() => T2(`text`, { text: n3 === `example` ? `Exemple \u2014 une ligne` : `` }))];
    case `services-accordeon`:
      return [k2(n3, r3), ...[1, 2, 3].map(() => T2(`card`, { flow: `accordion`, text: n3 === `example` ? `Exemple` : ``, children: [T2(`text`, { text: n3 === `example` ? `Exemple. La r\xE9ponse se remplace.` : `` })] }))];
    case `services-besoins`:
      return [T2(`heading`, { text: n3 === `example` ? `Exemple \u2014 besoins` : `Besoins`, style: E2() }), T2(`grid`, { columns: 2, children: [`Information`, `Acc\xE8s`, `Pratique`, `Question`].map((e4) => T2(`card`, { flow: `accordion`, text: n3 === `example` ? `Exemple \u2014 ${e4}` : e4, children: [T2(`text`, { text: n3 === `example` ? `Exemple. Le d\xE9tail se remplace.` : `` })] })) })];
    case `pricing-cartes`:
      return [T2(`heading`, { text: n3 === `example` ? `Exemple \u2014 tarifs` : `Tarifs`, style: E2() }), T2(`grid`, { columns: 3, children: [a2(`A`), a2(`B`), a2(`C`)] })];
    case `pricing-tableau`:
      return [T2(`heading`, { text: n3 === `example` ? `Exemple \u2014 tarifs` : `Tarifs`, style: E2() }), T2(`table`)];
    case `pricing-liste`:
      return [T2(`heading`, { text: n3 === `example` ? `Exemple \u2014 tarifs` : `Tarifs`, style: E2() }), ...[1, 2, 3].map(() => T2(`card`, { text: n3 === `example` ? `Exemple \u2014 offre` : ``, children: [T2(`text`, { text: n3 === `example` ? `Exemple. Aucun prix n'est invent\xE9.` : `` })] }))];
    case `gallery-grille`:
    case `portfolio-grille`:
      return [k2(n3, r3), T2(`gallery`, { columns: 3, children: [O2(n3, `1/1`), O2(n3, `1/1`), O2(n3, `1/1`)] })];
    case `gallery-mosaique`:
    case `portfolio-mosaique`:
      return [k2(n3, r3), O2(n3, `16/9`), T2(`gallery`, { columns: 2, children: [O2(n3, `4/3`), O2(n3, `4/3`)] })];
    case `gallery-carrousel`:
      return [k2(n3, r3), T2(`gallery`, { flow: `row`, columns: 3, children: [O2(n3, `3/4`), O2(n3, `3/4`), O2(n3, `3/4`)] })];
    case `gallery-asym`:
      return [k2(n3, r3), T2(`grid`, { columns: 3, children: [T2(`image`, { ...O2(n3, `3/4`), span: 2 }), O2(n3, `3/4`)] })];
    case `team-grille`:
      return [k2(n3, r3), T2(`grid`, { columns: 3, children: [a2(`personne`), a2(`personne`), a2(`personne`)] })];
    case `team-liste`:
      return [k2(n3, r3), ...[1, 2, 3].map(() => T2(`text`, { text: n3 === `example` ? `Exemple \u2014 une personne` : `` }))];
    case `timeline-vertical`:
      return [k2(n3, r3), Oe(n3)];
    case `timeline-horizontal`:
      return [k2(n3, r3), Oe(n3, `row`)];
    case `timeline-chrono`:
      return [k2(n3, r3), Oe(n3)];
    case `events-mois`:
      return [T2(`heading`, { text: n3 === `example` ? `Exemple \u2014 calendrier` : `Calendrier`, style: E2() }), T2(`calendar`, { view: `month` })];
    case `events-semaine`:
      return [T2(`heading`, { text: n3 === `example` ? `Exemple \u2014 semaine` : `Semaine`, style: E2() }), T2(`calendar`, { view: `week` })];
    case `events-agenda`:
      return [T2(`heading`, { text: n3 === `example` ? `Exemple \u2014 agenda` : `Agenda`, style: E2() }), T2(`calendar`, { view: `agenda` })];
    case `events-liste`:
      return [T2(`heading`, { text: n3 === `example` ? `Exemple \u2014 dates` : `Dates`, style: E2() }), T2(`calendar`, { view: `list` })];
    case `events-vedette`:
      return [T2(`heading`, { text: n3 === `example` ? `Exemple \u2014 s\xE9lection` : `S\xE9lection`, style: E2() }), T2(`text`, { text: n3 === `example` ? `Exemple. Une collection, trois vues.` : `Une collection. Cartes, liste ou dates.`, style: D2() }), T2(`gallery`, { view: `program`, source: `events`, columns: 2, text: `recherche,intention,cat\xE9gorie`, src: ``, children: [], style: { ...w3(`gallery`), width: `full` } })];
    case `contact-form`:
      return [T2(`heading`, { text: `Contact`, style: E2() }), T2(`form`)];
    case `contact-coords`:
      return [T2(`heading`, { text: `Contact`, style: E2() }), T2(`text`, { text: (r3?.phone ?? ``).trim(), contentKey: `phone` }), T2(`text`, { text: (r3?.email ?? ``).trim(), contentKey: `email` }), T2(`text`, { text: (r3?.address ?? ``).trim(), contentKey: `address` })];
    case `contact-map`:
      return [T2(`heading`, { text: `Lieu`, style: E2() }), T2(`map`)];
    case `contact-split`:
      return [T2(`heading`, { text: `Contact`, style: E2() }), T2(`grid`, { columns: 2, children: [T2(`form`), T2(`stack`, { children: [T2(`text`, { text: (r3?.address ?? ``).trim(), contentKey: `address` }), T2(`map`)] })] })];
    case `faq-liste`:
      return [T2(`heading`, { text: n3 === `example` ? `Exemple \u2014 questions` : `Questions`, style: E2() }), ...[1, 2, 3].map(() => T2(`text`, { text: n3 === `example` ? `Exemple \u2014 une question` : `` }))];
    case `faq-accordeon`:
      return [T2(`heading`, { text: n3 === `example` ? `Exemple \u2014 questions` : `Questions`, style: E2() }), ...[1, 2, 3].map(() => T2(`card`, { flow: `accordion`, text: n3 === `example` ? `Exemple \u2014 question` : ``, children: [T2(`text`, { text: n3 === `example` ? `Exemple \u2014 r\xE9ponse` : `` })] }))];
    case `video-plein`:
      return [T2(`video`, { src: ``, text: n3 === `example` ? `Exemple` : ``, style: { ...w3(`video`), ratio: `16/9`, fit: `contain`, width: `full` } })];
    case `video-split`:
      return [T2(`grid`, { columns: 2, children: [T2(`stack`, { children: [k2(n3, r3), A2(n3, r3)] }), T2(`video`, { src: ``, style: { ...w3(`video`), ratio: `16/9`, fit: `contain`, width: `full` } })] })];
    case `figures-ligne`:
      return [T2(`grid`, { columns: 3, children: [1, 2, 3].map(() => T2(`stat`, { text: n3 === `example` ? `00` : ``, name: n3 === `example` ? `Exemple` : `Mesure` })) })];
    case `figures-grille`:
      return [T2(`grid`, { columns: 2, children: [1, 2, 3, 4].map(() => T2(`stat`, { text: n3 === `example` ? `00` : ``, name: n3 === `example` ? `Exemple` : `Mesure` })) })];
    case `quotes-une`:
      return [T2(`quote`, { text: n3 === `example` ? `Exemple \u2014 une citation, pas un avis r\xE9el.` : `` }), T2(`text`, { text: n3 === `example` ? `Exemple` : ``, style: D2() })];
    case `quotes-grille`:
      return [T2(`grid`, { columns: 3, children: [1, 2, 3].map(() => T2(`quote`, { text: n3 === `example` ? `Exemple \u2014 citation.` : `` })) })];
    case `booking-form`:
      return [T2(`heading`, { text: `R\xE9servation`, style: E2() }), T2(`text`, { text: `Interface locale. Aucun service de r\xE9servation n'est connect\xE9.`, style: D2() }), T2(`form`, { name: `R\xE9servation`, text: `local` })];
    case `booking-split`:
      return [T2(`grid`, { columns: 2, children: [T2(`stack`, { children: [T2(`heading`, { text: `R\xE9servation`, style: E2() }), T2(`text`, { text: `Interface locale. Aucun service de r\xE9servation n'est connect\xE9.`, style: D2() })] }), T2(`form`, { name: `R\xE9servation`, text: `local` })] })];
    case `header-simple`:
      return [T2(`heading`, { text: n3 === `example` ? `Exemple` : (r3?.name ?? ``).trim(), contentKey: n3 === `example` ? void 0 : `name`, style: { ...w3(`heading`), size: C2(`font.size.h4`) } }), T2(`menu`, { text: `` })];
    case `header-marque`:
      return [T2(`heading`, { text: n3 === `example` ? `Exemple` : (r3?.name ?? ``).trim(), contentKey: n3 === `example` ? void 0 : `name`, style: { ...w3(`heading`), size: C2(`font.size.h4`) } }), T2(`menu`, { text: `` }), T2(`button`, { text: `Affichage`, name: `Affichage`, view: `display` })];
    case `footer-simple`:
      return [T2(`text`, { text: n3 === `example` ? `Exemple` : (r3?.name ?? ``).trim(), contentKey: n3 === `example` ? void 0 : `name` }), T2(`text`, { text: (r3?.address ?? ``).trim(), contentKey: `address` }), T2(`text`, { text: (r3?.email ?? ``).trim(), contentKey: `email` })];
    default:
      return ke(e3, S3(e3) || `pres-texte`, n3, r3);
  }
}
function j2(e3, t3, n3) {
  let r3 = Ce.find((t4) => t4.kind === e3)?.label ?? e3, i3 = n3?.variant || (n3?.voice ? S3(e3) : void 0), a2 = !!n3?.voice;
  return { id: Ee(`sec`), kind: e3, name: t3 ?? r3, global: e3 === `header` || e3 === `footer`, variant: i3 || void 0, elements: a2 ? ke(e3, i3 || S3(e3), n3?.voice ?? `personal`, n3?.content) : De(e3) };
}
function M(e3, t3, n3 = []) {
  return { id: Ee(`page`), name: e3, slug: t3, seoTitle: e3, seoDescription: ``, sectionIds: n3 };
}
function Ot(e3, t3) {
  return e3 && t3 ? `both` : e3 ? `create` : t3 ? `design` : `immerse`;
}
function Z(e3) {
  return e3.projects.find((t3) => t3.id === e3.activeId) ?? e3.projects[0];
}
function Mt(e3, t3, n3) {
  return e3.map((e4) => e4.id === t3 ? { ...e4, snapshot: n3, updatedAt: Date.now() } : e4);
}
function createNativeStore() {
  return ge()((e3, t3) => ({ projects: [], activeId: "", selectedIds: [], selectedSectionId: null, editorTheme: "dark", workMode: "both", previewing: false, navOpen: true, inspectorOpen: true, breakpoint: "desktop", instrument: "studio", past: [], future: [], sitePast: [], siteFuture: [], trail: [], futureTrail: [], zoom: 1, setInstrument: (t4) => e3({ instrument: t4 }), setBreakpoint: (t4) => e3({ breakpoint: t4 }), setPreviewing: (t4) => e3({ previewing: t4 }), setLeftPanel: (t4) => e3({ leftPanel: t4 }), setRightTab: (t4) => e3({ rightTab: t4 }), selectElements: (n3) => e3({ selectedIds: n3, selectedSectionId: n3.length ? null : t3().selectedSectionId, inspectorOpen: true }), selectSection: (t4) => e3({ selectedSectionId: t4, selectedIds: [], inspectorOpen: true }), editSite: (t4) => e3((e4) => {
    let n3 = Z(e4), r3 = !n3.site, i3 = n3.site, a2 = x3(i3);
    return t4(a2), { sitePast: [...e4.sitePast, x3(i3)].slice(-40), siteFuture: [], trail: [...e4.trail, `site`].slice(-40), futureTrail: [], projects: e4.projects.map((e5) => e5.id === n3.id ? { ...e5, site: a2, updatedAt: Date.now(), status: r3 ? e5.status : e5.status === `draft` ? `progress` : e5.status } : e5) };
  }), undoSite: () => {
    let n3 = t3(), r3 = n3.sitePast[n3.sitePast.length - 1];
    if (!r3) return;
    let i3 = Z(n3), a2 = i3.site;
    e3({ sitePast: n3.sitePast.slice(0, -1), siteFuture: [...n3.siteFuture, x3(a2)].slice(-40), trail: n3.trail.slice(0, -1), futureTrail: [...n3.futureTrail, `site`].slice(-40), projects: n3.projects.map((e4) => e4.id === i3.id ? { ...e4, site: x3(r3), updatedAt: Date.now() } : e4) });
  }, redoSite: () => {
    let n3 = t3(), r3 = n3.siteFuture[n3.siteFuture.length - 1];
    if (!r3) return;
    let i3 = Z(n3), a2 = i3.site;
    e3({ siteFuture: n3.siteFuture.slice(0, -1), sitePast: [...n3.sitePast, x3(a2)].slice(-40), trail: [...n3.trail, `site`].slice(-40), futureTrail: n3.futureTrail.slice(0, -1), projects: n3.projects.map((e4) => e4.id === i3.id ? { ...e4, site: x3(r3), updatedAt: Date.now() } : e4) });
  }, setEditorTheme: (t4) => e3({ editorTheme: t4 }), setZoom: (t4) => e3({ zoom: Math.min(2, Math.max(0.25, t4)) }), setInspector: (t4) => e3((e4) => ({ inspectorOpen: t4, workMode: Ot(e4.navOpen, t4) })), setNav: (t4) => e3((e4) => ({ navOpen: t4, workMode: Ot(t4, e4.inspectorOpen) })), setWorkMode: (t4) => e3({ workMode: t4, navOpen: t4 === `create` || t4 === `both`, inspectorOpen: t4 === `design` || t4 === `both` }), adopt: (t4) => e3((e4) => ({ projects: [...e4.projects, t4], activeId: t4.id, entered: true, past: [], future: [], draft: {}, live: {}, simulating: false })), renameProject: (t4) => e3((e4) => ({ projects: e4.projects.map((n3) => n3.id === e4.activeId ? { ...n3, name: t4, updatedAt: Date.now() } : n3) })), setProjectFields: (t4, n3) => e3((e4) => ({ projects: e4.projects.map((e5) => e5.id === t4 ? { ...e5, ...n3, updatedAt: Date.now() } : e5) })), duplicateProject: (n3) => {
    let r3 = (n3 ? t3().projects.find((e4) => e4.id === n3) : void 0) ?? Z(t3()), i3 = w2(`${r3.name} copie`, x3(r3.snapshot));
    i3.versions = x3(r3.versions), i3.site = r3.site ? x3(r3.site) : void 0, i3.format = r3.format, i3.brief = r3.brief, i3.folder = r3.folder, i3.sources = r3.sources ? x3(r3.sources) : void 0, i3.identityId = r3.identityId, i3.identityLink = r3.identityLink, i3.localKeys = r3.localKeys ? [...r3.localKeys] : void 0, i3.systemId = r3.systemId, i3.systemLink = r3.systemLink, i3.systemLocal = r3.systemLocal ? [...r3.systemLocal] : void 0, i3.layoutId = r3.layoutId, i3.modelId = r3.modelId, i3.config = r3.config ? x3(r3.config) : void 0, i3.status = r3.status ?? `draft`, i3.example = false, e3((e4) => ({ projects: [...e4.projects, i3], ...n3 ? {} : { activeId: i3.id, past: [], future: [] } }));
  }, archiveProject: (t4, n3 = true) => e3((e4) => ({ projects: e4.projects.map((e5) => e5.id === t4 ? { ...e5, archived: n3, updatedAt: Date.now() } : e5) })), undo: () => {
    let n3 = t3();
    if (n3.trail.at(-1) === `site`) {
      t3().undoSite();
      return;
    }
    let r3 = Z(n3), i3 = n3.past[n3.past.length - 1];
    i3 && e3({ past: n3.past.slice(0, -1), future: [...n3.future, x3(r3.snapshot)].slice(-40), trail: n3.trail.at(-1) === `ds` ? n3.trail.slice(0, -1) : n3.trail, futureTrail: n3.trail.at(-1) === `ds` ? [...n3.futureTrail, `ds`].slice(-40) : n3.futureTrail, projects: Mt(n3.projects, r3.id, i3), live: {} });
  }, redo: () => {
    let n3 = t3();
    if (n3.futureTrail.at(-1) === `site`) {
      t3().redoSite();
      return;
    }
    let r3 = Z(n3), i3 = n3.future[n3.future.length - 1];
    i3 && e3({ future: n3.future.slice(0, -1), past: [...n3.past, x3(r3.snapshot)].slice(-40), trail: n3.futureTrail.at(-1) === `ds` ? [...n3.trail, `ds`].slice(-40) : n3.trail, futureTrail: n3.futureTrail.at(-1) === `ds` ? n3.futureTrail.slice(0, -1) : n3.futureTrail, projects: Mt(n3.projects, r3.id, i3), live: {} });
  } }));
}
var zt = [{ max: 19, id: `fidelite`, label: `Fid\xE9lit\xE9`, line: `La demande est suivie de pr\xE8s. Seul le syst\xE8me AIME s'applique.` }, { max: 39, id: `modernisation`, label: `Modernisation`, line: `M\xEAmes informations. La hi\xE9rarchie et les proportions sont reprises.` }, { max: 59, id: `optimisation`, label: `Optimisation`, line: `L'arborescence se simplifie. Les modules utiles restent.` }, { max: 79, id: `innovation`, label: `Innovation`, line: `D'autres repr\xE9sentations, \xE0 partir des m\xEAmes faits.` }, { max: 100, id: `carte`, label: `Carte blanche`, line: `L'exp\xE9rience est r\xE9organis\xE9e autour de l'intention. Aucun fait n'est ajout\xE9.` }];
function $(e3) {
  let t3 = Math.max(0, Math.min(100, Math.round(e3)));
  return { freedom: t3, ...zt.find((e4) => t3 <= e4.max) ?? zt[2] };
}
function Bt(e3) {
  let t3 = e3.toLowerCase();
  return { works: /réalis|realis|portfolio|galerie|œuvre|oeuvre|projet/.test(t3), listen: /écout|ecout|musique|audio/.test(t3), book: /réserv|reserv/.test(t3), agenda: /agenda|disponib|calendrier/.test(t3), clients: /client/.test(t3), services: /prest|service|activité|activite|carte|menu/.test(t3), events: /spectacle|événement|evenement|program/.test(t3), place: /lieu|adresse|salle/.test(t3), quote: /devis/.test(t3), presence: /mariage|présence|presence/.test(t3), contact: /contact|écrire|ecrire|réserver|reserver/.test(t3), access: /accessib|contraste|besoin|soulign|mouvement|affichage/.test(t3) };
}
function Vt(e3) {
  return e3.split(`
`).map((e4) => e4.match(/^[-•]\s+(.+)/)?.[1]?.trim() ?? ``).filter((e4) => e4.length > 1).slice(0, 8);
}
function Ht(e3, t3, n3) {
  let r3 = $(e3).id;
  return r3 === `fidelite` ? `hero-centre` : r3 === `modernisation` ? `hero-gauche` : r3 === `optimisation` ? t3 || n3 ? `hero-intention` : `hero-gauche` : `hero-intention`;
}
function Ut(e3) {
  let t3 = $(e3).id;
  return t3 === `fidelite` ? `events-liste` : t3 === `modernisation` ? `events-agenda` : `events-vedette`;
}
function Wt(e3, t3, n3) {
  let r3 = Bt(e3), i3 = $(t3).id, a2 = { kind: `hero`, variant: Ht(t3, n3 > 0, r3.events || r3.agenda || r3.access) }, o3 = n3 > 0 ? [{ kind: `gallery`, variant: i3 === `innovation` || i3 === `carte` ? `gallery-mosaique` : `gallery-grille` }] : r3.works ? [{ kind: `presentation`, variant: `pres-texte` }] : [], s3 = r3.agenda || r3.events ? [{ kind: `events`, variant: Ut(t3) }] : [], c3 = r3.book ? [{ kind: `booking`, variant: `booking-form` }] : [], l3 = r3.access ? [{ kind: `services`, variant: `services-besoins` }] : [], u3 = r3.contact || r3.clients || r3.quote || r3.place ? [{ kind: `contact`, variant: r3.place ? `contact-coords` : `contact-form` }] : [];
  if (i3 === `fidelite` || i3 === `modernisation`) return [{ name: `Accueil`, slug: ``, sections: [a2, ...o3, ...s3, ...l3, ...c3, ...u3] }];
  if (i3 === `optimisation`) {
    let e4 = [{ name: `Accueil`, slug: ``, sections: [a2, ...o3, ...l3] }];
    return s3.length && e4.push({ name: `Agenda`, slug: `agenda`, sections: s3 }), (c3.length || u3.length) && e4.push({ name: `Contact`, slug: `contact`, sections: [...c3, ...u3] }), e4;
  }
  if (i3 === `innovation`) {
    let e4 = [{ name: `Accueil`, slug: ``, sections: [a2, ...l3] }];
    return o3.length && e4.push({ name: `R\xE9alisations`, slug: `realisations`, sections: [...o3, { kind: `portfolio`, variant: `portfolio-grille` }] }), (s3.length || c3.length) && e4.push({ name: `Agenda`, slug: `agenda`, sections: [...s3, ...c3] }), u3.length && e4.push({ name: `Contact`, slug: `contact`, sections: u3 }), e4;
  }
  let d3 = u3.length ? u3 : [{ kind: `contact`, variant: `contact-form` }], f3 = o3.length ? o3 : [{ kind: `presentation`, variant: `pres-editorial` }];
  return [{ name: `Accueil`, slug: ``, sections: [a2] }, { name: `D\xE9couvrir`, slug: `decouvrir`, sections: [...f3, ...l3] }, { name: `Agir`, slug: `agir`, sections: [...s3, ...c3, ...d3] }];
}
function Gt(e3) {
  let t3 = /* @__PURE__ */ new Set([`calendar`, `form`, `map`, `menu`, `video`, `table`, `input`, `audio`]);
  return e3.flatMap((e4) => {
    let n3 = e4.children ? Gt(e4.children) : void 0, r3 = { ...e4, children: n3 };
    return t3.has(e4.kind) || e4.source || e4.view === `display` || e4.view === `program` || e4.view === `feature` ? [r3] : (e4.kind === `image` || e4.kind === `gallery`) && !e4.src && !n3?.length || !(e4.text ?? ``).trim() && !n3?.length ? [] : [r3];
  });
}
function Kt(e3, t3) {
  let n3 = 0, r3 = (e4) => {
    for (let i3 of e4) i3.kind === `image` && t3[n3] && (i3.src = t3[n3], i3.text = `Image jointe`, n3 += 1), i3.kind === `button` && (i3.text = ``), i3.children && r3(i3.children);
  };
  r3(e3.elements), e3.elements = Gt(e3.elements);
}
function qt(e3) {
  let t3 = e3.text.trim(), n3 = $(e3.freedom), r3 = e3.extracted?.ok ? e3.extracted : null, i3 = r3?.title?.slice(0, 80) || `Sans titre`, a2 = Vt(t3), o3 = (e3.images ?? []).filter(Boolean).slice(0, 6), s3 = Bt(t3), c3 = Wt(t3, n3.freedom, o3.length), l3 = { name: i3 === `Sans titre` ? `` : i3, description: t3, phone: r3?.phones[0] ?? ``, email: r3?.emails[0] ?? ``, address: ``, hours: `` }, u3 = j2(`header`, `En-t\xEAte`, { voice: `personal`, variant: n3.id === `innovation` || n3.id === `carte` || s3.access ? `header-marque` : `header-simple`, content: l3 }), p3 = j2(`footer`, `Pied de page`, { voice: `personal`, content: l3 }), m3 = [], h3 = c3.map((e4) => {
    let n4 = e4.sections.map((e5) => {
      let t4 = j2(e5.kind, e5.kind, { voice: `personal`, variant: e5.variant, content: l3 });
      return Kt(t4, o3), t4.elements.length === 0 ? `` : (m3.push(t4), t4.id);
    }).filter(Boolean), r4 = M(e4.name, e4.slug, [u3.id, ...n4, p3.id]);
    return r4.seoTitle = i3, r4.seoDescription = t3.slice(0, 160), r4.status = `draft`, r4;
  }), g4 = [...new Set(c3.flatMap((e4) => e4.sections.map((e5) => e5.kind)))], _3 = [...a2.length ? [`services`] : [], ...s3.works ? [`realisations`] : [], ...s3.agenda || s3.events ? [`agenda`] : []], v3 = r2(t3), y4 = [.../* @__PURE__ */ new Set([...s3.agenda ? [`agenda`] : [], ...s3.clients ? [`clients`] : [], ...s3.services ? [`services`] : [], ...s3.book ? [`reservations`] : [], ...s3.works ? [`medias`] : [], ...i2(v3)])], b4 = [...s3.book ? [`La r\xE9servation n'est pas connect\xE9e. Le formulaire enregistre une demande, sans confirmation.`] : [], ...s3.quote ? [`Le devis n'est pas connect\xE9. Aucun envoi.`] : []], ee2 = [...s3.works && o3.length === 0 ? [`Aucune image de r\xE9alisation n'est jointe.`] : [], ...s3.agenda ? [`Aucune date n'est fournie.`] : [], ...s3.services && a2.length === 0 ? [`Aucun service nomm\xE9. La liste reste vide.`] : []], te2 = [...r3 ? [`Titre lu : ${r3.title || `sans titre`}`, ...r3.headings.slice(0, 4).map((e4) => `Titre trouv\xE9 : ${e4}`), ...r3.emails, ...r3.phones] : [], ...e3.documents ? [`${e3.documents} document joint, texte non extrait.`] : []], ne2 = y4.length >= 2 ? `instance` : s3.works ? `portfolio` : t3.length < 40 ? `presentation` : `site`;
  return { plan: { freedom: n3.freedom, level: n3.id, levelLabel: n3.label, line: n3.line, name: i3, brief: t3, format: s3.works ? `portfolio` : `site`, kind: ne2, pages: h3.map((e4) => e4.name), modules: g4, collections: _3, instruments: y4, universes: v3, recovered: te2, missing: ee2, offline: b4, limits: r3 ? `R\xE8gles d\xE9terministes. La page publique a \xE9t\xE9 lue, pas interpr\xE9t\xE9e par un mod\xE8le.` : `R\xE8gles d\xE9terministes. Aucun mod\xE8le d'intelligence n'est connect\xE9. Aucune adresse n'a \xE9t\xE9 invent\xE9e.` }, site: { pages: h3, sections: [u3, ...m3, p3], activePageId: h3[0]?.id ?? ``, content: { ...l3, name: l3.name, socials: [], services: a2.map((e4) => ({ name: e4, note: ``, price: `` })), extras: r3?.links.slice(0, 6).map((e4, t4) => ({ key: `lien-${t4 + 1}`, label: e4, value: e4 })) ?? [], events: [] } } };
}
export {
  ae as activeTheme,
  be as breakpoints,
  qt as compose,
  createNativeStore,
  $ as creativeLevel,
  M as makePage,
  j2 as makeSection,
  S2 as officialSnapshot,
  ne as resolveTokens
};
