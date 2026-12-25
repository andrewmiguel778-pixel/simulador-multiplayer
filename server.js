const http=require('http');const{WebSocketServer}=require('ws');
const rooms=new Map();
const server=http.createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/plain'});res.end('Simulador de Voo multiplayer OK');});
const wss=new WebSocketServer({server});
function room(code){if(!rooms.has(code))rooms.set(code,new Map());return rooms.get(code);}
function send(ws,obj){if(ws.readyState===1)ws.send(JSON.stringify(obj));}
function broadcast(code,obj,except){const r=rooms.get(code);if(!r)return;for(const[ws]of r)if(ws!==except)send(ws,obj);}
wss.on('connection',ws=>{let code=null,id=Math.random().toString(36).slice(2,10);
 ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch{return}
  if(m.type==='join'){code=String(m.room||'geral').slice(0,20);const r=room(code);r.set(ws,{id,name:String(m.name||'Piloto').slice(0,30),profile:m.profile||{}});
   send(ws,{type:'welcome',id,players:[...r.values()]});
   broadcast(code,{type:'joined',player:r.get(ws)},ws);return;}
  if(!code)return;
  if(m.type==='state')broadcast(code,{type:'state',id,state:m.state},ws);
  if(m.type==='chat')broadcast(code,{type:'chat',id,name:room(code).get(ws)?.name,text:String(m.text||'').slice(0,300)});
 });
 ws.on('close',()=>{if(code&&rooms.has(code)){rooms.get(code).delete(ws);broadcast(code,{type:'left',id});}});
});
server.listen(process.env.PORT||10000,()=>console.log('online'));
