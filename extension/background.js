const RULE_ID=1, ALARM='hold-steady-v2-pause', MAX=600000;
const SITE='https://oneklover4-boop.github.io/hold-steady/';
let queue=Promise.resolve();
function sequential(fn){let p=queue.then(fn,fn);queue=p.catch(()=>{});return p}
async function reconcile(){
  let {until=0}=await chrome.storage.local.get('until');
  if(until<=Date.now()){
    await chrome.declarativeNetRequest.updateDynamicRules({removeRuleIds:[RULE_ID]});
    await chrome.storage.local.remove('until');await chrome.alarms.clear(ALARM);return 0;
  }
  const rules=await chrome.declarativeNetRequest.getDynamicRules();
  if(!rules.some(x=>x.id===RULE_ID)){
    await chrome.declarativeNetRequest.updateDynamicRules({removeRuleIds:[RULE_ID],addRules:[makeRule(until)]});
  }
  await chrome.alarms.create(ALARM,{when:until});return until;
}
function makeRule(until){return {id:RULE_ID,priority:1,action:{type:'redirect',redirect:{url:SITE+'#pause-'+new Date(until).toISOString()}},condition:{urlFilter:'||tradingview.com^',resourceTypes:['main_frame']}}}
async function start(requested){
  const now=Date.now(),current=await reconcile();
  if(current>now)return current;
  const until=Math.min(Math.max(Number(requested)||0,now),now+MAX);
  if(until<=now)return 0;
  await chrome.declarativeNetRequest.updateDynamicRules({removeRuleIds:[RULE_ID],addRules:[makeRule(until)]});
  await chrome.storage.local.set({until});await chrome.alarms.create(ALARM,{when:until});return until;
}
async function stop(){await chrome.storage.local.remove('until');return reconcile()}
chrome.runtime.onMessage.addListener((msg,sender,respond)=>{
  if(!sender.url?.startsWith(SITE)||!['start','status','stop'].includes(msg?.type))return false;
  sequential(()=>msg.type==='start'?start(msg.until):msg.type==='stop'?stop():reconcile()).then(until=>respond({ok:true,until}),()=>respond({ok:false,until:0}));
  return true;
});
chrome.alarms.onAlarm.addListener(alarm=>{if(alarm.name===ALARM)sequential(reconcile)});
chrome.runtime.onStartup.addListener(()=>sequential(reconcile));
chrome.runtime.onInstalled.addListener(()=>sequential(reconcile));
