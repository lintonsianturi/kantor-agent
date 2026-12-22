import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../lib/node/config.mjs';
import { buildState } from '../lib/node/office.mjs';
import { writeFixture } from './fixture.mjs';

const RUNTIME = fileURLToPath(new URL('..', import.meta.url));
const NOW = Date.now();

function state(t, jobs) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'kantor-test-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const { project, claude } = writeFixture(root, NOW, jobs);
  process.env.CLAUDE_CONFIG_DIR = claude;
  return buildState({ projectDir: project, storageDir: null, cfg: loadConfig(RUNTIME, project), now: NOW });
}
const states = (s) => s.team.map((m) => m.state);

test('BOQ sendirian → Agus, yang lain santai', (t) => {
  const s = state(t, [{ id: 'a', desc: 'Hitung BOQ', segs: [[-100, null]] }]);
  assert.deepEqual(states(s), ['santai', 'santai', 'bekerja', 'santai', 'santai']);
  assert.deepEqual(s.team.map((m) => m.role), ['3D Designer', 'Drafter', 'Estimator', 'Project Support', 'Engineer MEP']);
  assert.equal(s.runs[0].role, 'Estimator');
});
test('tiga tugas Estimator → Agus + dua freelancer Estimator', (t) => {
  const s = state(t, ['a', 'b', 'c'].map((id, i) => ({ id, desc: 'Hitung RAB', segs: [[-100 + i, null]] })));
  assert.deepEqual(states(s), ['santai', 'santai', 'bekerja', 'santai', 'santai']);
  assert.deepEqual(s.freelancers.map((f) => f.role), ['Estimator', 'Estimator']);
  assert.equal(new Set(s.freelancers.map((f) => f.name)).size, 2);
  assert.ok(s.runs.every((r) => r.role === 'Estimator'));
});
test('tugas tak dikenal → Rina', (t) => {
  assert.equal(state(t, [{ id: 'a', desc: 'Balas email', segs: [[-100, null]] }]).team[3].state, 'bekerja');
});
test('perhitungan AC → Bayu', (t) => {
  const s = state(t, [{ id: 'a', desc: 'Hitung kebutuhan AC', segs: [[-100, null]] }]);
  assert.deepEqual(states(s), ['santai', 'santai', 'santai', 'santai', 'bekerja']);
  assert.equal(s.team[4].name, 'Bayu');
});
test('subagent yang dilanjutkan tetap dikerjakan Agus', (t) => {
  const s = state(t, [{ id: 'a', desc: 'Hitung BOQ', segs: [[-500, -400], [-100, null]] }]);
  assert.equal(s.team[2].run.segment, 2);
  assert.equal(s.freelancers.length, 0);
});
for (const [gap, freelancers] of [[30, 1], [61, 0]]) {
  test(`tugas baru ${gap} detik setelah selesai → ${freelancers ? 'freelancer' : 'Agus'}`, (t) => {
    const s = state(t, [{ id: 'a', desc: 'Hitung BOQ', segs: [[-500, -300]] }, { id: 'b', desc: 'Hitung BOM', segs: [[-300 + gap, null]] }]);
    assert.equal(s.freelancers.length, freelancers);
    assert.equal(s.team[2].run.id, freelancers ? 'a' : 'b');
  });
}
test('subagent tanpa pesan yang bisa dibaca tidak menjatuhkan server', (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'kantor-test-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const { project, claude } = writeFixture(root, NOW, [{ id: 'a', desc: 'Hitung BOQ', segs: [[-100, null]] }, { id: 'b', desc: 'Render', segs: [[-90, null]] }]);
  process.env.CLAUDE_CONFIG_DIR = claude;
  const sub = path.join(claude, 'projects', project.replace(/[^a-zA-Z0-9]/g, '-'), 'sesi-demo', 'subagents');
  fs.writeFileSync(path.join(sub, 'agent-b.jsonl'), `${JSON.stringify({ type: 'user', timestamp: new Date(NOW).toISOString() })}\n`);
  const s = buildState({ projectDir: project, storageDir: null, cfg: loadConfig(RUNTIME, project), now: NOW });
  assert.deepEqual(states(s), ['santai', 'santai', 'bekerja', 'santai', 'santai']);
});
