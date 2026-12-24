import { readdir, readFile, writeFile } from 'node:fs/promises';

const dirs = (await readdir('clients', { withFileTypes: true }))
  .filter(x => x.isDirectory()).map(x => x.name).sort((a,b) => parseInt(b)-parseInt(a));
const lines = [], ids = new Set(), keys = new Set(dirs);
for (const name of dirs) {
  const val = JSON.parse(await readFile('clients/'+name+'/profile.json','utf8'));
  if (!/^\d+$/.test(val.id) || !new RegExp('^'+val.id+'-[a-z0-9]+(?:-[a-z0-9]+)*$').test(name)
    || name !== val.key || name.length > 100 || ids.has('c'+val.id)) {
    throw Error('Profile key or ID conflict: '+name);
  }
  ids.add('c'+val.id);
  lines.push('import c'+val.id+' from "../clients/'+name+'/profile.json";');
}
const aliases = JSON.parse(await readFile('app/legacy-client-routes.json','utf8'));
for (const [from,to] of Object.entries(aliases)) {
  if (keys.has(from) || !keys.has(to) || !from.startsWith(to.split('-')[0]+' — ')
    || /[/%?#\\]/.test(from)) throw Error('Invalid legacy alias: '+from);
}
lines.push('import type { Demo } from "./demo";','const list = ['+[...ids].join(',')+'] as Demo[];',
  'export const keys=list.map(x=>x.key);','export const resolveClub=(key:string): Demo|undefined=>list.find(x=>x.key===key || x.id===key);');
await writeFile('app/club-registry.ts',lines.join('\n')+'\n');
console.log('Prepared '+ids.size+' client profiles and '+Object.keys(aliases).length+' legacy redirects.');
