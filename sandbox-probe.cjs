const fs=require('node:fs'), os=require('node:os'), p=require('node:path');
const {pathToFileURL}=require('node:url'),{execFileSync}=require('node:child_process');
const temp=fs.mkdtempSync(p.join(os.tmpdir(),'PD 打包 smoke-'));
try {
  const runtime=p.join(temp,'resources','runtime');
  const output=p.join(runtime,'dist','src','agent','collaboration','check.js');
  const helper=p.join(runtime,'resources','command-sandbox','pilotdeck-command-sandbox.exe');
  const node=p.join(temp,'resources','node','node.exe');
  for(const name of [helper,output,node]) fs.mkdirSync(p.dirname(name),{recursive:true});
  fs.copyFileSync('resources/command-sandbox/pilotdeck-command-sandbox.exe',helper);
  fs.copyFileSync(process.execPath,node);
  fs.copyFileSync('sandbox-bundle.mjs',output);
  fs.writeFileSync(p.join(runtime,'package.json'),JSON.stringify({type:'module'}));
  const body='const {runIsolatedCommand}=await import(process.argv[1]); const r=await runIsolatedCommand(new Map(),\'node -p "6*7"\'); if(!r.passed) throw Error(r.log);console.log(r.log)';
  const text=execFileSync(node,['--input-type=module','-e',body,pathToFileURL(output).href],{encoding:'utf8',timeout:30000});
  require('node:assert/strict').match(text,/^Exit 0\r?\n42/m);
  console.log('Packaged layout, native broker and copied Node: passed.');
} finally {fs.rmSync(temp,{recursive:true,force:true,maxRetries:12,retryDelay:50});}
