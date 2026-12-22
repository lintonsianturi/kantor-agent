// Transkrip sintetis di folder sementara (dipakai office.test.mjs dan untuk mencoba halaman secara manual):
//   node test/fixture.mjs <folder>   → menulis project + konfigurasi Claude demo ke <folder>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// jobs: [{ id, desc, type?, segs: [[mulaiDetik, selesaiDetik|null], …] }] — detik relatif terhadap now
export function writeFixture(root, now, jobs) {
  const project = path.join(root, 'proyek-demo');
  const claude = path.join(root, 'claude');
  fs.mkdirSync(project, { recursive: true });
  const dir = path.join(claude, 'projects', fs.realpathSync(project).replace(/[^a-zA-Z0-9]/g, '-'));
  const sub = path.join(dir, 'sesi-demo', 'subagents');
  fs.mkdirSync(sub, { recursive: true });
  const at = (s) => new Date(now + s * 1000).toISOString();
  const row = (s, type, content, stop = null) => `${JSON.stringify({ type, timestamp: at(s), message: { content, stop_reason: stop } })}\n`;
  const read = [{ type: 'tool_use', name: 'Read', input: { file_path: 'contoh.md' } }];
  fs.writeFileSync(path.join(dir, 'sesi-demo.jsonl'), row(-20, 'assistant', read, 'tool_use'));
  for (const j of jobs) {
    let out = '';
    for (const [a, b] of j.segs) {
      out += row(a, 'user', 'mulai') + row(a + 1, 'assistant', read, 'tool_use');
      if (b !== null) out += row(b, 'assistant', [{ type: 'text', text: 'selesai' }], 'end_turn');
    }
    fs.writeFileSync(path.join(sub, `agent-${j.id}.jsonl`), out);
    fs.writeFileSync(path.join(sub, `agent-${j.id}.meta.json`), JSON.stringify({ agentType: j.type ?? 'general-purpose', description: j.desc }));
  }
  return { project: fs.realpathSync(project), claude };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { project, claude } = writeFixture(path.resolve(process.argv[2]), Date.now(), [
    { id: 'lama', desc: 'Render interior unit contoh', segs: [[-900, -700]] },
    { id: 'gambar', desc: 'Shop drawing pintu geser', segs: [[-120, null]] },
    { id: 'boq1', desc: 'Hitung BOQ unit contoh', segs: [[-110, null]] },
    { id: 'boq2', desc: 'Kalkulasi AC per ruang', segs: [[-100, null]] },
    { id: 'boq3', desc: 'Estimasi biaya finishing', segs: [[-90, null]] },
  ]);
  console.log(`CLAUDE_CONFIG_DIR=${claude}\nKANTOR_PROJECT=${project}`);
}
