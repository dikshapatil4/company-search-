// Company search rules. Works in the browser and in Node.
const LEGAL = new Set(['private', 'limited', 'llp']);

function normalise(s) {
  return String(s || '').toLowerCase()
    .replace(/\bm\/s\b|\bmessrs\b/g, ' ').replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\bpvt\b/g, 'private').replace(/\bltd\b/g, 'limited').trim();
}
function words(s) {
  const all = normalise(s).split(' ').filter(Boolean);
  const main = all.filter(w => !LEGAL.has(w));
  return main.length ? main : all;
}
// Edit distance; two swapped letters count as one mistake.
function distance(a, b) {
  const d = [...Array(a.length + 1)].map((_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] !== b[j-1]));
      if (i > 1 && j > 1 && a[i-1] === b[j-2] && a[i-2] === b[j-1])
        d[i][j] = Math.min(d[i][j], d[i-2][j-2] + 1);
    }
  return d[a.length][b.length];
}
function wordScore(q, w) {
  if (q === w) return 1;
  if (q.length >= 2 && w.startsWith(q)) return 0.9;
  const allowed = q.length >= 7 ? 2 : q.length >= 4 ? 1 : 0;
  if (!allowed || Math.abs(q.length - w.length) > allowed) return 0;
  const d = distance(q, w);
  return d <= allowed ? 0.8 - 0.1 * d : 0;
}
function nameScore(query, name) {
  const q = words(query), n = words(name);
  if (!q.length || !n.length) return 0;
  const qj = q.join(''), nj = n.join('');
  if (qj === nj) return normalise(query) === normalise(name) ? 101 : 100;
  if (qj.length >= 3 && nj.startsWith(qj)) return 95;
  const scores = q.map(x => Math.max(...n.map(w => wordScore(x, w))));
  if (scores.every(s => s > 0))
    return 90 * scores.reduce((a, b) => a + b) / q.length + 4 * Math.min(1, q.length / n.length);
  // Missing or extra spaces, e.g. "blue peak" for "Bluepeak"
  return qj.length >= 6 && distance(qj, nj) <= 2 ? 70 : 0;
}
function numberScore(query, number) {
  // People often paste the label too, e.g. "CIN: U164..."
  const q = query.replace(/^\s*(cin|company (number|no\.?))\b[\s:.-]*/i, '')
    .replace(/[^a-z0-9]/gi, '').toUpperCase();
  if (q.length < 5 || !/\d{3}/.test(q)) return 0;
  if (q === number) return 200;
  if (number.includes(q)) return 150;
  // One wrong or swapped digit in the last six digits
  if (/^\d{6}$/.test(q)) return distance(q, number.slice(-6)) === 1 ? 110 : 0;
  if (q.length < 19) return 0;
  const d = distance(q, number);
  return d <= 2 ? 120 - d : 0;
}
function search(companies, query, { state = '', status = '' } = {}) {
  const pool = companies.filter(c => (!state || c.state === state) && (!status || c.status === status));
  const empty = !String(query || '').trim();
  const text = String(query || '').slice(0, 100); // very long input stays fast
  return pool.map(company => {
    if (empty) return { company, score: 0, matched: 'all' };
    const byNumber = numberScore(text, company.company_number);
    const byName = nameScore(text, company.name);
    const byOld = company.old_name ? nameScore(text, company.old_name) - 0.5 : 0;
    const score = Math.max(byNumber, byName, byOld);
    const matched = score === byNumber ? 'number' : score === byName ? 'name' : 'old name';
    return { company, score, matched };
  }).filter(r => empty || r.score > 0).sort((a, b) =>
    b.score - a.score ||
    (b.company.status === 'Active') - (a.company.status === 'Active') ||
    a.company.name.localeCompare(b.company.name) ||
    b.company.incorporated.localeCompare(a.company.incorporated));
}
// Message to show when the input cannot identify a company, otherwise ''.
function queryHint(query) {
  const raw = String(query || '').trim();
  if (!raw) return '';
  const all = normalise(raw).split(' ').filter(Boolean);
  if (!all.length) return 'Use English letters or numbers.';
  if (all.every(w => LEGAL.has(w))) return 'Type a distinctive part of the name.';
  return all.join('').length < 2 ? 'Type at least 2 characters.' : '';
}
// Handles quoted fields, so a comma inside a name does not break a row.
function parseCSV(text) {
  const rows = [[]];
  let field = '', quoted = false;
  const src = text.replace(/^\uFEFF/, '').trim();
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch !== '"') field += ch;
      else if (src[i+1] === '"') { field += '"'; i++; }
      else quoted = false;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { rows[rows.length-1].push(field); field = ''; }
    else if (ch === '\n') { rows[rows.length-1].push(field); field = ''; rows.push([]); }
    else if (ch !== '\r') field += ch;
  }
  rows[rows.length-1].push(field);
  const [head, ...body] = rows;
  return body.map(r => Object.fromEntries(head.map((h, i) => [h, r[i] || ''])));
}
if (typeof module !== 'undefined') module.exports = { search, parseCSV, queryHint };
