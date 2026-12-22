// Peran sebuah subagent, dikenali dari kata kunci di defaults.json ("roles").
// Port PHP: lib/php/Roles.php (harus identik — dicek test/roles.test.mjs dan bin/parity.mjs).
// Deskripsi tugas dicek dulu, lalu jenis subagent; tanpa kecocokan → peran terakhir (Project Support).
// Kata utuh; yang muncul paling awal menang, posisi sama → kata kunci terpanjang.

const norm = (s) => ` ${s.replace(/[A-Z]/g, (c) => c.toLowerCase()).replace(/[^a-z0-9]+/g, ' ')} `.replace(/ +/g, ' ');

export function roleOf(roles, description, agentType) {
  for (const source of [description, agentType]) {
    const text = norm(source);
    let best = -1;
    let bestPos = 0;
    let bestLen = 0;
    roles.forEach((role, i) => {
      for (const keyword of role.keywords) {
        const k = norm(keyword);
        const pos = text.indexOf(k);
        if (k === ' ' || pos < 0) continue;
        if (best < 0 || pos < bestPos || (pos === bestPos && k.length > bestLen)) {
          best = i;
          bestPos = pos;
          bestLen = k.length;
        }
      }
    });
    if (best >= 0) return best;
  }
  return roles.length - 1;
}
