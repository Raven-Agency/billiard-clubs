import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const value=process.argv[2]||'3000';
if(!/^\d+$/.test(value) || Number(value)<1 || Number(value)>65535) throw new Error('Use a numeric loopback port between 1 and 65535.');
const child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','-H','127.0.0.1','-p',value],{stdio:'inherit',env:{...process.env,RAVEN_PRIVATE_PREVIEW:'1'}});
for(const event of ['SIGINT','SIGTERM'])process.on(event,()=>child.kill(event));
child.on('exit',(code)=>process.exit(code??0));
