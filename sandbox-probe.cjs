const fs = require('node:fs'), p=require('node:path'), os=require('node:os'), cp=require('node:child_process'), crypto=require('node:crypto');
const root=fs.mkdtempSync(p.join(os.tmpdir(),'pd cmd 测试-'));
try {
 for (const dialect of ['probe','node','cmd']) {
   const dir=fs.mkdtempSync(p.join(root,'work-')); fs.mkdirSync(p.join(dir,'.tmp')); fs.copyFileSync(process.execPath,p.join(dir,'.tmp','node.exe'));
   const exe= dialect==='bash' ? p.join(process.env.ProgramFiles,'Git','usr','bin','bash.exe') : p.join(process.env.SystemRoot,'System32','cmd.exe');
   const actual=dialect==='node'?p.join(dir,'.tmp','node.exe'):exe;
   const script = dialect==='bash'?'.tmp/probe.sh':'.tmp\\probe.cmd';
   fs.writeFileSync(p.join(dir,script), dialect==='bash'?'echo SHELL-OK\n"$NODE" probe.js\n':'@echo off\r\necho SHELL-OK\r\n"%NODE%" probe.js\r\n');
   fs.writeFileSync(p.join(dir,'probe.js'),"require('fs').writeFileSync('out.txt','OK');console.log('NODE-OK')");
   const env={SystemRoot:process.env.SystemRoot,ComSpec:p.join(process.env.SystemRoot,'System32','cmd.exe'),NODE:p.join(dir,'.tmp','node.exe').replaceAll('\\','/'),HOME:dir,TEMP:p.join(dir,'.tmp'),TMP:p.join(dir,'.tmp'),PATH:[p.dirname(exe),p.join(process.env.SystemRoot,'System32')].join(';')};
   const t=cp.spawnSync(process.argv[2],[dir,actual,script,'PilotDeck.Task.'+crypto.randomUUID(),String(process.pid),dialect],{encoding:'utf8',timeout:25000});
   console.log(dialect,'node',process.arch,'helper exit',t.status,'stdout',t.stdout,'stderr',t.stderr,'wrote',fs.existsSync(p.join(dir,'out.txt')));
 }
} finally {fs.rmSync(root,{recursive:true,force:true});}
