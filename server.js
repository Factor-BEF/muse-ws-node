const fs=require('fs');const https=require('https');const {spawn,execFileSync}=require('child_process');
const port=parseInt(process.env.PORT||'8080',10);
function run(){
  const cfg={log:{level:'error'},inbounds:[{type:'vless',listen:'::',listen_port:port,users:[{uuid:process.env.UUID}],transport:{type:'ws',path:process.env.WS_PATH||'/ws'}}],outbounds:[{type:'direct'}]};
  fs.writeFileSync('/tmp/node.json',JSON.stringify(cfg));
  const p=spawn('./sing-box',['run','-c','/tmp/node.json'],{stdio:'inherit'});
  p.on('exit',c=>process.exit(c||0));
}
if(fs.existsSync('./sing-box')){run();}
else{
  const url='https://github.com/SagerNet/sing-box/releases/download/v1.14.7/sing-box-1.14.7-linux-amd64-musl.tar.gz';
  const f=fs.createWriteStream('/tmp/sb.tgz');
  (function get(u){https.get(u,r=>{if(r.statusCode>=300&&r.statusCode<400){get(r.headers.location);return;}r.pipe(f);f.on('finish',()=>{f.close();execFileSync('tar',['xzf','/tmp/sb.tgz','-C','/tmp']);fs.copyFileSync('/tmp/sing-box-1.14.7-linux-amd64-musl/sing-box','./sing-box');fs.chmodSync('./sing-box',0o755);run();});});})(url);
}
