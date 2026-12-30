// Lire et écrire un fichier Excel (.xlsx) sans bibliothèque. Un .xlsx est une archive zip qui contient des fichiers XML.
// Testé par tests/listes.test.mjs.

const LIMITE = 30e6; // un fichier qui gonfle au-delà n'est pas une liste de mots
const code = (s) => new TextEncoder().encode(s);
export class ErreurTableur extends Error { constructor(raison) { super(raison); this.raison = raison; } }
export const estZip = (o) => o[0] === 0x50 && o[1] === 0x4b;
export const estAncienExcel = (o) => o[0] === 0xd0 && o[1] === 0xcf && o[2] === 0x11 && o[3] === 0xe0; // .xls, ou .xlsx protégé par un mot de passe

// ---------- lire ----------
async function degonfler(octets) {
  const lecteur = new Blob([octets]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), morceaux = []; let n = 0;
  for (;;) { const { done, value } = await lecteur.read(); if (done) break; n += value.length; if (n > LIMITE) { lecteur.cancel().catch(() => {}); throw new ErreurTableur('gros'); } morceaux.push(value); }
  return new Blob(morceaux).text();
}
function sommaire(o) {
  const v = new DataView(o.buffer, o.byteOffset, o.byteLength); let fin = o.length - 22; const bas = Math.max(0, fin - 65535);
  while (fin >= bas && v.getUint32(fin, true) !== 0x06054b50) fin--;
  if (fin < bas) throw new ErreurTableur('illisible');
  const f = new Map(); let p = v.getUint32(fin + 16, true);
  for (let n = v.getUint16(fin + 10, true); n > 0 && v.getUint32(p, true) === 0x02014b50; n--) {
    const nom = v.getUint16(p + 28, true), plus = v.getUint16(p + 30, true), note = v.getUint16(p + 32, true);
    f.set(new TextDecoder().decode(o.subarray(p + 46, p + 46 + nom)), { type: v.getUint16(p + 10, true), taille: v.getUint32(p + 20, true), ou: v.getUint32(p + 42, true) }); p += 46 + nom + plus + note;
  }
  return async (nom) => {
    const e = f.get(nom); if (!e) return null;
    const d = e.ou + 30 + v.getUint16(e.ou + 26, true) + v.getUint16(e.ou + 28, true), brut = o.subarray(d, d + e.taille);
    const xml = e.type === 0 ? new TextDecoder().decode(brut) : e.type === 8 ? await degonfler(brut) : null; if (xml === null) throw new ErreurTableur('illisible');
    return xml.replace(/<(\/?)[A-Za-z][\w.-]*:(?=[A-Za-z])/g, '<$1'); // certains logiciels préfixent les balises
  };
}
const ENTITES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const clair = (s) => s.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (m, x, d, n) => (x || d ? String.fromCodePoint(Math.min(0x10ffff, parseInt(x || d, x ? 16 : 10))) : ENTITES[n] ?? m)).replace(/_x000D_/g, '');
const attribut = (t, nom) => clair(t.match(new RegExp(`(?:^|\\s)(?:\\w+:)?${nom}="([^"]*)"`))?.[1] ?? '');
const textes = (xml) => clair([...xml.replace(/<rPh\b[\s\S]*?<\/rPh>/g, '').matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => m[1]).join(''));
const colonne = (ref) => { let n = 0; for (const c of ref.match(/^[A-Z]+/)?.[0] || '') n = n * 26 + c.charCodeAt(0) - 64; return n - 1; };
function cases(xml, partages) {
  const lignes = [];
  for (const [, l] of xml.matchAll(/<row\b[^>]*?(?:\/>|>([\s\S]*?)<\/row>)/g)) {
    const r = []; let k = -1;
    for (const [, a, c = ''] of (l || '').matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const ref = attribut(a, 'r'), t = attribut(a, 't'); k = ref ? colonne(ref) : k + 1; if (k > 50) continue;
      const v = c.match(/<v(?:\s[^>]*)?>([\s\S]*?)<\/v>/)?.[1] ?? '';
      r[k] = t === 's' ? partages[+v] ?? '' : t === 'inlineStr' ? textes(c) : t === 'e' ? '' : clair(v);
    }
    lignes.push(Array.from(r, (x) => x ?? ''));
  }
  return lignes;
}
// Rend les cases de la première feuille qui contient quelque chose.
export async function lireXlsx(tampon) {
  const o = new Uint8Array(tampon); if (estAncienExcel(o)) throw new ErreurTableur('ancien'); if (!estZip(o)) throw new ErreurTableur('illisible');
  const lire = sommaire(o), classeur = await lire('xl/workbook.xml'); if (!classeur) throw new ErreurTableur('illisible');
  const liens = new Map([...((await lire('xl/_rels/workbook.xml.rels')) || '').matchAll(/<Relationship\b([^>]*)>/g)].map(([, a]) => [attribut(a, 'Id'), attribut(a, 'Target')]));
  const partages = [...((await lire('xl/sharedStrings.xml')) || '').matchAll(/<si\b[^>]*?(?:\/>|>([\s\S]*?)<\/si>)/g)].map(([, x]) => textes(x || ''));
  for (const [, a] of classeur.matchAll(/<sheet\b([^>]*)>/g)) {
    const cible = liens.get(attribut(a, 'id')); if (!cible) continue;
    const xml = await lire(cible.startsWith('/') ? cible.slice(1) : `xl/${cible}`), l = xml ? cases(xml, partages) : []; if (l.some((r) => r.some((x) => x.trim()))) return l;
  }
  return [];
}

// ---------- écrire ----------
const TABLE = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = (o) => { let c = 0xffffffff; for (const x of o) c = TABLE[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function archiver(fichiers) {
  const corps = [], index = []; let ou = 0;
  for (const [nom, texte] of Object.entries(fichiers)) {
    const n = code(nom), d = code(texte), tete = new DataView(new ArrayBuffer(30)), fiche = new DataView(new ArrayBuffer(46)), s = crc(d);
    tete.setUint32(0, 0x04034b50, true); fiche.setUint32(0, 0x02014b50, true); fiche.setUint16(4, 20, true);
    for (const [v, p] of [[tete, 4], [fiche, 6]]) { v.setUint16(p, 20, true); v.setUint16(p + 2, 0x800, true); v.setUint16(p + 8, 0x21, true); v.setUint32(p + 10, s, true); v.setUint32(p + 14, d.length, true); v.setUint32(p + 18, d.length, true); v.setUint16(p + 22, n.length, true); }
    fiche.setUint32(42, ou, true); corps.push(new Uint8Array(tete.buffer), n, d); index.push(new Uint8Array(fiche.buffer), n); ou += 30 + n.length + d.length;
  }
  const taille = index.reduce((a, x) => a + x.length, 0), fin = new DataView(new ArrayBuffer(22)), nb = Object.keys(fichiers).length;
  fin.setUint32(0, 0x06054b50, true); fin.setUint16(8, nb, true); fin.setUint16(10, nb, true); fin.setUint32(12, taille, true); fin.setUint32(16, ou, true);
  const tout = [...corps, ...index, new Uint8Array(fin.buffer)], r = new Uint8Array(tout.reduce((a, x) => a + x.length, 0)); let p = 0; for (const x of tout) { r.set(x, p); p += x.length; } return r;
}
const sur = (s) => String(s ?? '').replace(/[^\t\n\r\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// titres : numéro de la ligne d'en-têtes (à partir de 1). choix : valeurs proposées dans la dernière colonne.
export function ecrireXlsx(lignes, { feuille = 'Mots', titres = 1, largeurs = [], choix = [] } = {}) {
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', S = 'http://schemas.openxmlformats.org', lettre = (i) => String.fromCharCode(65 + i), n = Math.max(...lignes.map((l) => l.length));
  const nom = sur(feuille.replace(/[[\]:*?/\\]/g, ' ').replace(/^'+|'+$/g, '').trim().slice(0, 31) || 'Mots');
  const rangs = lignes.map((l, y) => `<row r="${y + 1}">${l.map((c, x) => (c === '' || c === null || c === undefined ? '' : `<c r="${lettre(x)}${y + 1}" t="inlineStr" s="${y + 1 === titres ? 2 : y + 1 < titres && !x ? 1 : 0}"><is><t xml:space="preserve">${sur(c)}</t></is></c>`)).join('')}</row>`).join('');
  return archiver({
    '[Content_Types].xml': `${X}<Types xmlns="${S}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    '_rels/.rels': `${X}<Relationships xmlns="${S}/package/2006/relationships"><Relationship Id="rId1" Type="${S}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `${X}<workbook xmlns="${S}/spreadsheetml/2006/main" xmlns:r="${S}/officeDocument/2006/relationships"><sheets><sheet name="${nom}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `${X}<Relationships xmlns="${S}/package/2006/relationships"><Relationship Id="rId1" Type="${S}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${S}/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': `${X}<styleSheet xmlns="${S}/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFC31F"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="49" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="49" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
    'xl/worksheets/sheet1.xml': `${X}<worksheet xmlns="${S}/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="${titres}" topLeftCell="A${titres + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${Array.from({ length: n }, (_, i) => `<col min="${i + 1}" max="${i + 1}" width="${largeurs[i] || 20}" customWidth="1"/>`).join('')}</cols><sheetData>${rangs}</sheetData>${choix.length ? `<dataValidations count="1"><dataValidation type="list" allowBlank="1" sqref="${lettre(n - 1)}${titres + 1}:${lettre(n - 1)}1000"><formula1>"${sur(choix.join(','))}"</formula1></dataValidation></dataValidations>` : ''}</worksheet>`,
  });
}
