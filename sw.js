/* 달토끼 서바이벌 알림: 게임이 꺼져 있어도 야시장 소식을 보여 준다. 게임 파일은 저장하지 않는다 */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(_){}
  e.waitUntil(self.registration.showNotification(String(d.t||'달밤 야시장'),{body:String(d.b||'새 물건이 들어왔어요!'),icon:'app2-192.png',badge:'badge.png',tag:'ym',renotify:true,data:{go:d.g==='lob'?'':'ym'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const g=e.notification.data&&e.notification.data.go;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{const c=L[0];if(c){if(g)c.postMessage({go:g});return c.focus()}return self.clients.openWindow('./'+(g?'#ym':''))}))});
