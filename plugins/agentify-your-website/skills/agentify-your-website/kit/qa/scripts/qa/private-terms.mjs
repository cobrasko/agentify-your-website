// Looks for words that must never appear in this repository, such as a home address or an employer.
// The words are in the GitHub secret QA_PRIVATE_TERMS, one per line, and are never printed.
// Usage: node private-terms.mjs <output.json> <file>...
import { readFileSync, writeFileSync } from 'node:fs';

const simplify = (text) => text.toLowerCase().normalize('NFKC').replaceAll('ß', 'ss').replace(/\s+/g, ' ');
const [output, ...files] = process.argv.slice(2);
const terms = (process.env.QA_PRIVATE_TERMS ?? '').split('\n').map((term) => simplify(term.trim())).filter((term) => term.length > 2);

const hits = [];
for (const file of files) {
  let place = file.split('/').at(-1);
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (line.startsWith('+++ b/')) place = line.slice(6);
    // Removing a private word is fine, although it stays in the history.
    if (line.startsWith('-')) continue;
    if (terms.some((term) => simplify(line).includes(term))) hits.push(place);
  }
}
writeFileSync(output, JSON.stringify({ checked: terms.length > 0, hits: [...new Set(hits)] }, null, 2));
console.log(terms.length ? `${terms.length} private terms checked, ${hits.length} lines contain one` : 'QA_PRIVATE_TERMS is not set, nothing checked');
