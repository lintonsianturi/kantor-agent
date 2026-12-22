// Peran sebuah subagent, dikenali dari kata kunci di defaults.json ("roles").
// Port PHP: lib/php/Roles.php (harus identik — dicek test/roles.test.mjs dan bin/parity.mjs).
// Deskripsi tugas dicek dulu, lalu jenis subagent; tanpa kecocokan → peran tanpa kata kunci (Project Support).
// Kata utuh; yang muncul paling awal menang, posisi sama → kata kunci terpanjang.
// "over": kata umum peran lain yang kalah bila kata kunci peran ini juga ada ("Hitung kebutuhan AC" → MEP),
// kecuali peran lain itu juga punya kata kunci yang khusus ("Hitung BOQ MEP" → Estimator).

const norm = (s) => ` ${s.replace(/[A-Z]/g, (c) => c.toLowerCase()).replace(/[^a-z0-9]+/g, ' ')} `.replace(/ +/g, ' ');

export function roleOf(roles, description, agentType) {
  for (const source of [description, agentType]) {
    const text = norm(source);
    let best = -1;
    let bestPos = 0;
    let bestLen = 0;
    let bestKey = '';
    const hits = roles.map((role) => role.keywords.filter((keyword) => norm(keyword) !== ' ' && text.includes(norm(keyword))));
    roles.forEach((role, i) => {
      for (const keyword of role.keywords) {
        const k = norm(keyword);
        const pos = text.indexOf(k);
        if (k === ' ' || pos < 0) continue;
        if (best < 0 || pos < bestPos || (pos === bestPos && k.length > bestLen)) {
          best = i;
          bestPos = pos;
          bestLen = k.length;
          bestKey = keyword;
        }
      }
    });
    if (best >= 0) {
      const over = roles.findIndex((role, i) => hits[i].length > 0 && role.over?.includes(bestKey) && hits[best].every((keyword) => role.over.includes(keyword)));
      return over >= 0 ? over : best;
    }
  }
  const umum = roles.findIndex((role) => role.keywords.length === 0);
  return umum >= 0 ? umum : roles.length - 1;
}
