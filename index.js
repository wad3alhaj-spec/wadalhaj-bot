const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, Browsers } = require('@whiskeysockets/baileys');
const pino = require('pino');
async function start(){
const {state,saveCreds}=await useMultiFileAuthState('session');
const sock=makeWASocket({logger:pino({level:'silent'}),auth:state,printQRInTerminal:false,browser:Browsers.macOS('Desktop'),version:[2,3000,1027930629],syncFullHistory:false});
sock.ev.on('creds.update',saveCreds);
if(!sock.authState.creds.registered){
await new Promise(r=>setTimeout(r,3000));
const num=process.env.PHONE_NUMBER||'';
try{const code=await sock.requestPairingCode(num.trim());console.log('كودك: '+code);}catch(e){console.log('فشل: '+e.message);}
}
sock.ev.on('connection.update',(u)=>{
if(u.connection==='open')console.log('✅ Wad Alhaj Bot اشتغل!');
if(u.connection==='close'&&u.lastDisconnect?.error?.output?.statusCode!==DisconnectReason.loggedOut)start();
});
sock.ev.on('messages.upsert',async({messages})=>{
const m=messages[0];if(!m.message||m.key.fromMe)return;
const text=(m.message.conversation||m.message.extendedTextMessage?.text||'').trim();
const from=m.key.remoteJid;
if(text==='.menu')await sock.sendMessage(from,{text:'👑 Wad Alhaj Bot 👑\n.menu .ping .توب'}, {quoted:m});
if(text==='.ping')await sock.sendMessage(from,{text:'بونج! 🏓'}, {quoted:m});
if(text==='.توب')await sock.sendMessage(from,{text:'توب: 1- ود الحاج 2- تيمار 3- انت'}, {quoted:m});
});
}
start();
