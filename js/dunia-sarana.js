/* DUNIA — sarana masyarakat di selatan Sendagi (Nezu, kantor kelurahan, kawasan sekolah), pachinko, dan diskotik.
 * Menggabungkan empat berkas data; bentuknya: SCENES = peta & ruangan, JP = papan nama, KOSA = kartu, KOTAK & LAIN = kotak benda, URUSAN = percakapan langkah demi langkah (dunia-kota.js). */
import { NEZU } from "./dunia-nezu.js?v=20261235a";
import { DARURAT } from "./dunia-darurat.js?v=20261235a";
import { WARGA_PETA } from "./dunia-warga-peta.js?v=20261235a";
import { HIBURAN } from "./dunia-hiburan.js?v=20261235a";

const gabung = (k) => Object.assign({}, ...[NEZU, DARURAT, WARGA_PETA, HIBURAN].map(d => d[k]));
export const SARANA = Object.fromEntries(["SCENES", "JP", "KOSA", "KOTAK", "LAIN", "URUSAN"].map(k => [k, gabung(k)]));
