/* EX1 AIR — simulated recovery engine. No real device or filesystem operations. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AIR=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const tasks=Object.freeze(['Validate input','Process synthetic records','Run quality checks','Prepare handoff']);
const devices=Object.freeze(['Workstation A','Laptop B']);
const MAX=100;
function initial(){return {device:devices[0],status:'ready',committed:0,staged:false,interruptions:0,recoveries:0,events:[]};}
function assert(ok,msg){if(!ok)throw new Error(msg);}
function apply(s,event){
 assert(event&&typeof event==='object'&&!Array.isArray(event),'Invalid event');
 assert(Object.keys(event).every(k=>k==='type'||k==='device'),'Unexpected event field');
 assert(event.type==='recover'?Object.keys(event).length===2:Object.keys(event).length===1,'Invalid event shape');
 assert(s.events.length<MAX,'Journal full; export before reset');
 const n={...s,events:[...s.events,{...event}]};
 switch(event.type){
 case 'stage':assert(s.status==='ready'&&!s.staged&&s.committed<tasks.length,'No step available');n.status='running';n.staged=true;break;
 case 'commit':assert(s.status==='running'&&s.staged,'Nothing staged');n.committed++;n.staged=false;n.status=n.committed===tasks.length?'complete':'ready';break;
 case 'interrupt':assert(s.status==='running'&&s.staged,'Stage work before simulating interruption');n.status='interrupted';n.staged=false;n.interruptions++;break;
 case 'recover':assert(s.status==='interrupted','No interrupted run');assert(devices.includes(event.device)&&event.device!==s.device,'Choose the alternate simulated device');n.device=event.device;n.status='ready';n.recoveries++;break;
 default:throw new Error('Unknown event');
 }return n;
}
function replay(events){assert(Array.isArray(events)&&events.length<=MAX,'Invalid journal length');return events.reduce(apply,initial());}
function checksum(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return(h>>>0).toString(16).padStart(8,'0');}
function checkpoint(state){const canonical=replay(state.events);const payload={schema:1,events:canonical.events};return {...payload,checksum:checksum(JSON.stringify(payload))};}
function restore(input){const cp=typeof input==='string'?JSON.parse(input):input;assert(cp&&typeof cp==='object'&&!Array.isArray(cp)&&Object.keys(cp).length===3&&cp.schema===1&&Array.isArray(cp.events)&&typeof cp.checksum==='string','Invalid checkpoint format');assert(cp.checksum===checksum(JSON.stringify({schema:cp.schema,events:cp.events})),'Checkpoint checksum mismatch');return replay(cp.events);}
function alternate(s){return devices.find(d=>d!==s.device);}
return {tasks,devices,initial,apply,replay,checkpoint,restore,checksum,alternate,MAX};
});
