import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const directory = new URL('../public/art/', import.meta.url);
const digest = createHash('sha256');
for (const name of readdirSync(directory).filter(name => /^[a-z0-9-]+[.]webp$/.test(name)).sort()) {
  digest.update(name + '\0');
  digest.update(createHash('sha256').update(readFileSync(new URL(name, directory))).digest());
}
const revision = digest.digest('hex').slice(0, 20);
writeFileSync(new URL('../app/art-revision.json', import.meta.url), JSON.stringify(revision) + '\n');
console.log('Public art revision: ' + revision);
