import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { roleOf } from '../lib/node/roles.mjs';

const RUNTIME = fileURLToPath(new URL('..', import.meta.url));
const { roles } = JSON.parse(fs.readFileSync(`${RUNTIME}/defaults.json`, 'utf8'));
const CASES = [
  ['Render interior unit', '', 0], ['Buat model 3D dari denah', '', 0],
  ['Shop-Drawing pintu', '', 1], ['CUTTING_LIST dari IFC', '', 1],
  ['Hitung BOQ dari shop drawing', '', 2], ['Kalkulasi AC per ruang', '', 4],
  ['Menghitung kebutuhan lampu', '', 4], ['Layout titik stop kontak', '', 1], ['Titik lampu dan saklar', '', 4],
  ['Hitung BOQ MEP', '', 2], ['Hitung panel dari denah', '', 2], ['', 'amoda-ac-calculation', 4],
  ['Teks bombastis', '', 3], ['Balas email vendor', '', 3],
  ['Café — denah lantai é', '', 1],
  ['', 'shop-drawing', 1], ['Bantu saya', 'estimasi', 2], ['', 'general-purpose', 3], ['', '', 3],
];

test('nama peran', () => {
  assert.deepEqual(roles.map((r) => r.name), ['3D Designer', 'Drafter', 'Estimator', 'Project Support', 'Engineer MEP']);
});
for (const [desc, type, want] of CASES) {
  test(`node: "${desc}" / "${type}" → ${roles?.[want]?.name}`, () => assert.equal(roleOf(roles, desc, type), want));
}
test('posisi sama: kata kunci terpanjang menang', () => {
  assert.equal(roleOf([{ name: 'a', keywords: ['gambar'] }, { name: 'b', keywords: ['gambar kerja'] }, { name: 'c', keywords: [] }], 'Gambar kerja', ''), 1);
});
test('PHP memberi hasil yang sama', (t) => {
  let out;
  try {
    out = execFileSync('php', ['-r', 'require $argv[1] . "/lib/php/Roles.php"; [$r, $c] = json_decode($argv[2], true); echo json_encode(array_map(fn($x) => KRoles::of($r, $x[0], $x[1]), $c));', RUNTIME, JSON.stringify([roles, CASES])], { encoding: 'utf8' });
  } catch (e) {
    if (e.code === 'ENOENT') return t.skip('PHP tidak terpasang');
    throw e;
  }
  assert.deepEqual(JSON.parse(out), CASES.map((c) => c[2]));
});
