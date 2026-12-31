// 야시장이 바뀔 때 알림을 켠 사람들에게 보낸다. 받을 주소는 암호로 적혀 있어서 PUSH_KEY 가 있어야 읽을 수 있다
import {webcrypto as c} from 'node:crypto';
import wp from 'web-push';
const raw=process.env.PUSH_KEY,test=process.env.MODE==='workflow_dispatch';
if(!raw){console.log('PUSH_KEY 가 아직 없어서 보내지 않았어요');process.exit(0)}
const K=JSON.parse(Buffer.from(raw.trim(),'base64').toString()),h=new Date(Date.now()+324e5).getUTCHours();
if(!test&&(h>=22||h<7)){console.log('밤이라 보내지 않아요');process.exit(0)}
const ek=await c.subtle.importKey('jwk',K.ek,{name:'ECDH',namedCurve:'P-256'},false,['deriveBits']);
const U=s=>Buffer.from(s,'base64url'),OK=/^https:\/\/(fcm\.googleapis\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)\//;
async function open(e){const[p,i,t]=e.split('.').map(U),pk=await c.subtle.importKey('raw',p,{name:'ECDH',namedCurve:'P-256'},false,[]),b=await c.subtle.deriveBits({name:'ECDH',public:pk},ek,256),k=await c.subtle.importKey('raw',b,'AES-GCM',false,['decrypt']);return JSON.parse(Buffer.from(await c.subtle.decrypt({name:'AES-GCM',iv:i},k,t)).toString())}
const B=process.env.FS_BASE||'https://firestore.googleapis.com/v1/projects/moonrabbit-de594/databases/(default)/documents',D=[];
for(let t='';;){const r=await fetch(`${B}/push?pageSize=300${t?'&pageToken='+encodeURIComponent(t):''}`);if(!r.ok){console.log('명단을 읽지 못했어요',r.status);process.exit(r.status===403?0:1)}const j=await r.json();D.push(...(j.documents||[]));t=j.nextPageToken;if(!t)break}
wp.setVapidDetails('https://asred12o-stack.github.io/',K.vp,K.vk);
const M=JSON.stringify({t:'달밤 야시장',b:'새 물건이 들어왔어요! 한정 테두리가 있을지 구경 오세요 🏮',g:'ym'}),old=Date.now()-60*864e5;
let ok=0,no=0;const go=async d=>{try{const f=d.fields;if(+f.at.integerValue<old)return;const s=await open(f.e.stringValue);if(!OK.test(s.endpoint))return;await wp.sendNotification(s,M,{TTL:3*3600,topic:'ym',urgency:'normal',timeout:15000});ok++}catch(e){no++;if(no<4)console.log('못 보냄',e.statusCode||e.name)}};
for(let i=0;i<D.length;i+=20)await Promise.all(D.slice(i,i+20).map(go));
console.log(`적힌 사람 ${D.length}, 보냄 ${ok}, 못 보냄 ${no}`);
