import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const mime={mjs:'text/javascript',html:'text/html',css:'text/css',png:'image/png',zip:'application/zip'};
createServer(async(req,res)=>{
  try{
    const path=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
    if(!/^[a-z0-9_-]+\.(?:mjs|html|css|png|zip)$/.test(path))throw Error();
    const bytes=await readFile(new URL('dist/'+path,import.meta.url));
    res.writeHead(200,{'Content-Type':mime[path.split('.').pop()],'Cache-Control':'no-store'});res.end(bytes);
  }catch{res.writeHead(404);res.end('Not found')}
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173'));
