/* Pembaca model 3D padat (tools/dunia-kyoto/padat.py): selisih antar titik per bidang byte → larik siap pakai GPU. */
export function urai(b, o, n, segi) {
  const u = new Uint8Array(b, o), pos = new Int16Array(n * 4), nor = new Int8Array(n * 4), idx = new Uint32Array(segi * 3), m = segi * 3; let p = 0;
  for (let k = 0; k < 3; k++, p += n * 2) for (let i = 0, a = 0; i < n; i++) { const z = u[p + i] | u[p + n + i] << 8; a += z & 1 ? -(z + 1 >> 1) : z >> 1; pos[i * 4 + k] = a; }
  for (let k = 0; k < 3; k++, p += n) for (let i = 0, a = 0; i < n; i++) nor[i * 4 + k] = a += u[p + i];
  const warna = u.slice(p, p + n * 4); p += n * 4;
  for (let i = 0, puncak = 0; i < m; i++) { const v = puncak - (u[p + i] | u[p + m + i] << 8 | u[p + m * 2 + i] << 16 | u[p + m * 3 + i] << 24); idx[i] = v; if (v === puncak) puncak++; }
  return { pos, nor, warna, idx };
}
