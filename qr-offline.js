// qr-offline.js — gerador de QR Code 100% offline (ISO/IEC 18004, modo Byte, EC-L, v1..v6)
// Suporta links de até 134 bytes (cobre com folga URLs de sala do Party Games) em SVG vetorial.
(function () {
  'use strict';
  const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  for (let i = 0, x = 1; i < 255; i++) {
    EXP[i] = x; LOG[x] = i;
    x <<= 1; if (x & 256) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  function gfMul(a, b) { return a && b ? EXP[LOG[a] + LOG[b]] : 0; }
  function rsGen(deg) {
    let p = [1];
    for (let i = 0; i < deg; i++) {
      const nxt = new Array(p.length + 1).fill(0);
      for (let j = 0; j < p.length; j++) {
        nxt[j] ^= p[j];
        nxt[j + 1] ^= gfMul(p[j], EXP[i]);
      }
      p = nxt;
    }
    return p;
  }
  function rsEncode(data, ecLen) {
    const gen = rsGen(ecLen), out = data.concat(new Array(ecLen).fill(0));
    for (let i = 0; i < data.length; i++) {
      const f = out[i];
      if (!f) continue;
      for (let j = 0; j < gen.length; j++) out[i + j] ^= gfMul(gen[j], f);
    }
    return out.slice(data.length);
  }

  // [version, size, dataCodewords, ecPerBlock, blocks, alignCenters]
  const SPECS = [
    [1, 21, 19, 7, 1, []],
    [2, 25, 34, 10, 1, [6, 18]],
    [3, 29, 55, 15, 1, [6, 22]],
    [4, 33, 80, 20, 1, [6, 26]],
    [5, 37, 108, 26, 1, [6, 30]],
    [6, 41, 136, 18, 2, [6, 34]]
  ];

  function utf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') return Array.from(new TextEncoder().encode(str));
    const s = unescape(encodeURIComponent(str)), arr = [];
    for (let i = 0; i < s.length; i++) arr.push(s.charCodeAt(i));
    return arr;
  }

  function makeCodewords(bytes, dataCap, ecLen, blocks) {
    const bits = [];
    const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, 8); // v1..v9 uses 8-bit count
    for (const b of bytes) pushBits(b, 8);
    const maxBits = dataCap * 8;
    pushBits(0, Math.min(4, maxBits - bits.length));
    while (bits.length % 8) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let v = 0; for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
      data.push(v);
    }
    for (let pad = 0; data.length < dataCap; pad++) data.push(pad % 2 ? 0x11 : 0xec);

    const bSize = Math.floor(dataCap / blocks);
    const dataBlocks = [], ecBlocks = [];
    for (let i = 0; i < blocks; i++) {
      const slice = data.slice(i * bSize, (i + 1) * bSize);
      dataBlocks.push(slice);
      ecBlocks.push(rsEncode(slice, ecLen));
    }
    const result = [];
    for (let i = 0; i < bSize; i++) for (let b = 0; b < blocks; b++) result.push(dataBlocks[b][i]);
    for (let i = 0; i < ecLen; i++) for (let b = 0; b < blocks; b++) result.push(ecBlocks[b][i]);
    return result;
  }

  function formatBits(mask) {
    // EC-L = 01
    const data = (0b01 << 3) | mask;
    let rem = data << 10;
    for (let i = 14; i >= 10; i--) if ((rem >>> i) & 1) rem ^= 0x537 << (i - 10);
    return ((data << 10) | rem) ^ 0x5412;
  }

  function buildQrMatrix(text) {
    const bytes = utf8Bytes(String(text || ''));
    const spec = SPECS.find(s => bytes.length + 2 <= s[2]) || SPECS[SPECS.length - 1];
    const [ver, size, dataCap, ecLen, blocks, align] = spec;
    // Se exceder v6 (134 bytes), preserva a query ?sala=... no fim da URL em vez de cortar o codigo!
    let clipped = bytes;
    if (bytes.length > dataCap - 2) {
      const str = String(text || '');
      const qi = str.indexOf('?sala=');
      if (qi >= 0) {
        const suf = utf8Bytes(str.slice(qi));
        const pref = utf8Bytes(str.slice(0, qi)).slice(0, Math.max(0, dataCap - 2 - suf.length));
        clipped = pref.concat(suf).slice(0, dataCap - 2);
      } else clipped = bytes.slice(0, dataCap - 2);
    }
    const codewords = makeCodewords(clipped, dataCap, ecLen, blocks);

    const mat = Array.from({ length: size }, () => new Int8Array(size)); // 0 empty, 1 dark, -1 light
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));
    const setFunc = (r, c, dark) => {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      mat[r][c] = dark ? 1 : -1;
      isFunc[r][c] = 1;
    };
    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) for (let dc = -1; dc <= 7; dc++) {
        const d = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
        setFunc(r0 + dr, c0 + dc, d === 0 || d === 1 || d === 3);
      }
    };
    drawFinder(0, 0); drawFinder(0, size - 7); drawFinder(size - 7, 0);
    for (let i = 8; i < size - 8; i++) {
      setFunc(6, i, i % 2 === 0);
      setFunc(i, 6, i % 2 === 0);
    }
    for (const ar of align) for (const ac of align) {
      if (isFunc[ar][ac]) continue;
      for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++)
        setFunc(ar + dr, ac + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
    }
    // Reserve format areas (leaving dark module at [size-8][8] intact)
    for (let i = 0; i < 9; i++) { if (!isFunc[8][i]) setFunc(8, i, false); if (!isFunc[i][8]) setFunc(i, 8, false); }
    for (let i = size - 8; i < size; i++) setFunc(8, i, false);
    for (let i = size - 7; i < size; i++) setFunc(i, 8, false);
    setFunc(size - 8, 8, true); // dark module obrigatorio (ISO/IEC 18004)

    // Place data bits (mask 0: (r + c) % 2 === 0)
    const mask = 0;
    let bitIdx = 0;
    const totalBits = codewords.length * 8;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      const upward = ((right + 1) & 2) === 0;
      for (let v = 0; v < size; v++) {
        const r = upward ? size - 1 - v : v;
        for (let k = 0; k < 2; k++) {
          const c = right - k;
          if (isFunc[r][c]) continue;
          let bit = 0;
          if (bitIdx < totalBits) bit = (codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
          bitIdx++;
          const invert = ((r + c) % 2) === 0 ? 1 : 0;
          mat[r][c] = (bit ^ invert) ? 1 : -1;
        }
      }
    }

    // Write format info
    const fmt = formatBits(mask);
    for (let i = 0; i < 6; i++) setFunc(8, i, (fmt >>> (14 - i)) & 1);
    setFunc(8, 7, (fmt >>> 8) & 1);
    setFunc(8, 8, (fmt >>> 7) & 1);
    setFunc(7, 8, (fmt >>> 6) & 1);
    for (let i = 0; i < 6; i++) setFunc(5 - i, 8, (fmt >>> (5 - i)) & 1);
    for (let i = 0; i < 7; i++) setFunc(size - 1 - i, 8, (fmt >>> (14 - i)) & 1);
    for (let i = 0; i < 8; i++) setFunc(8, size - 8 + i, (fmt >>> (7 - i)) & 1);

    return { version: ver, size, mat };
  }

  function gerarQrSvg(texto) {
    const qr = buildQrMatrix(texto), q = 4, total = qr.size + q * 2;
    let d = '';
    for (let r = 0; r < qr.size; r++) {
      for (let c = 0; c < qr.size; c++) {
        if (qr.mat[r][c] === 1) d += 'M' + (c + q) + ',' + (r + q) + 'h1v1h-1z';
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total + '" shape-rendering="crispEdges">'
      + '<rect width="' + total + '" height="' + total + '" fill="#ffffff"/>'
      + '<path d="' + d + '" fill="#111827"/></svg>';
  }

  function gerarQrDataUrl(texto) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(gerarQrSvg(texto));
  }

  if (typeof globalThis !== 'undefined') {
    globalThis.gerarQrSvg = gerarQrSvg;
    globalThis.gerarQrDataUrl = gerarQrDataUrl;
    globalThis.buildQrMatrix = buildQrMatrix;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { gerarQrSvg, gerarQrDataUrl, buildQrMatrix };
  }
})();
