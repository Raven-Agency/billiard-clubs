import {readdir,readFile,writeFile} from 'node:fs/promises';
const make=s=>s.replace(/"/g,'\\"');
const dirs=(await readdir('clients',{withFileTypes:true})).filter(x=>x.isDirectory()).map(x=>x.name).sort((a,b)=>parseInt(b)-parseInt(a));
const lines=[], ids=[];
for(const name of dirs){const val=JSON.parse(await readFile('clients/'+name+'/profile.json','utf8'));if(val.key!==name||!/^\d+$/.test(val.id)||!(name.startsWith(val.id+' — ')||new RegExp('^'+val.id+'-[a-z0-9]+(?:-[a-z0-9]+)*$').test(name))||ids.includes('c'+val.id))throw Error('Profile key or ID conflict: '+name);ids.push('c'+val.id);lines.push('import c'+val.id+' from "../clients/'+make(name)+'/profile.json";')}
lines.push('import type { Demo } from "./demo";','const list = ['+ids.join(',')+'] as Demo[];','export const keys=list.map(x=>x.key);','export const resolveClub=(key:string): Demo|undefined=>list.find(x=>x.key===key || x.id===key);');
await writeFile('app/club-registry.ts',lines.join('\n')+'\n');
console.log('Prepared '+ids.length+' client profiles.');
