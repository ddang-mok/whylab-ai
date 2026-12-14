import {readFileSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
const manifest=existsSync('.openai/hosting.json')?JSON.parse(readFileSync('.openai/hosting.json','utf8')):{static:{directory:'dist'}},root=path.resolve(manifest.static.directory),seen=new Set();
function verify(name){
 const file=path.resolve(root,name);if(seen.has(file))return;seen.add(file);
 if(!file.startsWith(root+path.sep)||!existsSync(file))throw Error('Missing static dependency: '+name);
 const text=readFileSync(file,'utf8');
 if(/\.(mjs|js)$/.test(file)){
   const result=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});if(result.status!==0)throw Error(result.stderr);
   for(const match of text.matchAll(/from\s+['"](\.\/[^'"]+)['"]/g))verify(path.relative(root,path.resolve(path.dirname(file),match[1])));
 }
 if(file.endsWith('html'))for(const match of text.matchAll(/(?:src|href)="\/([^"#]+)"/g))verify(match[1]);
}
verify('index.html');console.log('Static build verified: '+seen.size+' files. No dependencies required.');
