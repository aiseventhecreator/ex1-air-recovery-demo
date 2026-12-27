(() => {
'use strict';const $=id=>document.getElementById(id), key='ex1-air-demo-v1';let state=AIR.initial();
function say(message){$('notice').textContent=message;}
try{const saved=localStorage.getItem(key);if(saved)state=AIR.restore(saved);}catch(e){say('Saved checkpoint could not be verified. Started a fresh simulation.');}
function save(){try{localStorage.setItem(key,JSON.stringify(AIR.checkpoint(state)));}catch(e){say('Browser storage unavailable. Export a checkpoint before closing.');}}
function render(){
 $('status').textContent=state.status.toUpperCase();$('device').textContent=state.device;
 $('progress').textContent=state.committed+' / '+AIR.tasks.length;$('fill').style.width=(state.committed/AIR.tasks.length*100)+'%';
 $('interruptions').textContent=state.interruptions;$('recoveries').textContent=state.recoveries;$('count').textContent=state.events.length;$('hash').textContent=AIR.checkpoint(state).checksum;
 $('tasks').replaceChildren(...AIR.tasks.map((task,i)=>{const li=document.createElement('li');li.className='step'+(i<state.committed?' done':i===state.committed&&state.staged?' staged':'');const b=document.createElement('b'),span=document.createElement('span'),em=document.createElement('em');b.textContent='0'+(i+1);span.textContent=task;em.textContent=i<state.committed?'COMMITTED':i===state.committed&&state.staged?'STAGED':i===state.committed&&state.status==='interrupted'?'REQUIRES RECOVERY':'PENDING';li.append(b,span,em);return li;}));
 const labels={stage:'Step staged',commit:'Checkpoint committed',interrupt:'Interrupted; staged work discarded',recover:'Recovered on alternate device'};
 $('events').replaceChildren(...(state.events.length?state.events.map((ev,i)=>{const li=document.createElement('li'),b=document.createElement('b'),span=document.createElement('span');b.textContent=String(i+1).padStart(2,'0');span.textContent=labels[ev.type]+(ev.device?' · '+ev.device:'');li.append(b,span);return li;}).reverse():[Object.assign(document.createElement('li'),{textContent:'No events yet. Stage the first step to begin.',className:'empty'})]));
 const full=state.events.length>=AIR.MAX;
 $('stage').disabled=full||state.status!=='ready';$('commit').disabled=full||state.status!=='running';$('interrupt').disabled=full||state.status!=='running';$('recover').disabled=full||state.status!=='interrupted';
 $('recover').textContent='Recover on '+AIR.alternate(state);
}
function act(type,device){try{state=AIR.apply(state,type==='recover'?{type,device}:{type});say({stage:'Step staged. Commit it, or simulate an interruption.',commit:state.status==='complete'?'Mission complete. All four steps committed.':'Checkpoint committed. Continue to the next step.',interrupt:'Interruption simulated. Uncommitted work was discarded; completed steps remain.',recover:'Recovery complete. Resume from the last committed step.'}[type]);save();render();}catch(e){say(e.message);}}
for(const id of ['stage','commit','interrupt'])$(id).addEventListener('click',()=>act(id));
$('recover').addEventListener('click',()=>act('recover',AIR.alternate(state)));
$('export').addEventListener('click',()=>{const obj=new Blob([JSON.stringify(AIR.checkpoint(state),null,2)],{type:'application/json'}),url=URL.createObjectURL(obj),a=document.createElement('a');a.href=url;a.download='ex1-air-checkpoint.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);say('Checkpoint export requested.');});
$('restoreFile').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>50000)throw new Error('Checkpoint too large');const next=AIR.restore(await f.text());state=next;say('Checkpoint verified and restored.');save();render();}catch(err){say('Restore rejected; current state unchanged. '+err.message);}finally{e.target.value='';}});
$('reset').addEventListener('click',()=>{if(!confirm('Reset this fictional simulation? Export any checkpoint you want to keep first.'))return;state=AIR.initial();say('Simulation reset.');save();render();});render();
})();
