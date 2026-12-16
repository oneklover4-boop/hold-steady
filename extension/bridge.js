const SITE_ORIGIN='https://oneklover4-boop.github.io';
window.addEventListener('message',event=>{
  if(event.source!==window||event.origin!==SITE_ORIGIN||event.data?.source!=='hold-steady-v2-site')return;
  if(!['start','status','stop'].includes(event.data.type))return;
  chrome.runtime.sendMessage({type:event.data.type,until:event.data.until},response=>{
    if(chrome.runtime.lastError||!response?.ok)return;
    window.postMessage({source:'hold-steady-v2-extension',until:response.until},SITE_ORIGIN);
  });
});
