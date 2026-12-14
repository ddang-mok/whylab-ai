import http from 'node:http';
import {readFile} from 'node:fs/promises';
const files={'/':'index.html','/app.js':'app.js','/core.mjs':'core.mjs','/dashboard.mjs':'dashboard.mjs','/workspace.mjs':'workspace.mjs','/monitor.mjs':'monitor.mjs','/style.css':'style.css','/workspace.css':'workspace.css'};
http.createServer(async(req,res)=>{const file=files[req.url?.split('?')[0]];if(!file){res.writeHead(404);res.end();return;}try{res.writeHead(200,{'Content-Type':file.endsWith('html')?'text/html; charset=utf-8':file.endsWith('css')?'text/css':'text/javascript','Cache-Control':'no-store'});res.end(await readFile(new URL('dist/'+file,import.meta.url)));}catch{res.writeHead(500);res.end();}}).listen(3003,'127.0.0.1',()=>console.log('WhyLab: http://127.0.0.1:3003'));
