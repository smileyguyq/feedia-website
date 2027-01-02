'use strict';
let managerFilter={};
const imURL='/api/ingestion/';
const imBrandOptions=()=>enums.brands.map(b=>`<option value="${esc(b.brand_id)}">${esc(b.name)} · ${esc(b.brand_id)}</option>`).join('');
const imNotice=()=>'<p class="lab-notice">Shared Supabase registry · acquired evidence import. Live FSQ download, paid AI execution, and generic menu acquisition are not connected. Accepted canonical records are shared. Remote reset is refused.</p>';
const imBind=(id,fn)=>{const f=document.getElementById(id);if(f)f.onsubmit=async e=>{e.preventDefault();const button=f.querySelector('button');button.disabled=true;try{await fn(Object.fromEntries(new FormData(f)));}catch(error){toast(error.message,true);}finally{button.disabled=false;}};};
async function managerPage(){
 shell('Ingestion','<h1>Ingestion Manager</h1><p>Loading ingestion information…</p>');
 const historyRequest=api('/api/runs').then(value=>({value})).catch(error=>({error}));
 let d;
 try{d=await api(imURL+'jobs?'+new URLSearchParams(managerFilter));}
 catch(error){
  shell('Ingestion',`<div class="heading"><h1>Ingestion Manager</h1><button id="im-refresh">Retry</button></div><p role="alert">Job information is unavailable: ${esc(error.message)}</p><section class="panel"><h2>Existing ingestion history</h2><div id="im-history">Loading history…</div></section>`);
  document.getElementById('im-refresh').onclick=managerPage;
  const target=document.getElementById('im-history');historyRequest.then(result=>{if(target?.isConnected)target.innerHTML=result.error?`<p role="alert">History unavailable: ${esc(result.error.message)}</p>`:runTable(result.value.items);});return;
 }
 const admin=user.role==='ADMIN';
 shell('Ingestion',`<div class="heading"><div><h1>Ingestion Manager</h1><p>Register acquisitions, resolve identity blocks and continue saved work.</p></div><button id="im-refresh">Refresh</button></div>${imNotice()}<p class="muted">Worker: ${esc(d.worker?.state||'Unknown')} · ${esc(d.worker?.error||'Checkpoint worker available while the server is running')}</p><p id="im-execution-health" class="muted" aria-live="polite"></p>
 <div class="cards">${Object.entries(d.counts).map(([state,n])=>`<div class="card"><span class="muted">${esc(nice(state))}</span><strong>${n}</strong></div>`).join('')||'<p>No manager jobs registered.</p>'}</div>
 <form id="im-filter" class="filters"><label>Status<select name="state">${opts(['QUEUED','RUNNING','PAUSED','BLOCKED_BY_BURP','COMPLETED','COMPLETED_WITH_ISSUES','FAILED','CANCELED'],managerFilter.state,'All')}</select></label><label>Search<input name="q" value="${esc(managerFilter.q||'')}" placeholder="Job, Brand or Business ID"></label><button>Filter</button></form>
 <p>${d.total} matching jobs · <button id="im-prev" ${d.offset===0?'disabled':''}>Previous</button> <button id="im-next" ${d.offset+d.limit>=d.total?'disabled':''}>Next</button></p><section class="panel flush"><table><thead><tr><th>Job</th><th>State</th><th>Progress</th><th>Last update</th></tr></thead><tbody>${d.items.map(j=>`<tr><td><a href="#ingestion/${esc(j.id)}">${esc(j.label)}</a><br>${esc(nice(j.kind))}</td><td>${badge(j.state)}</td><td>${j.processed} / ${j.total} processed · ${j.blocked} blocked</td><td>${esc(dateLabel(j.updated_at))}<br>${esc(j.error||'')}</td></tr>`).join('')||'<tr><td colspan="4">No matching jobs.</td></tr>'}</tbody></table></section>
 ${admin?`<section class="panel"><h2>Start targeted ingestion</h2><p>Import acquired restaurant evidence. Missing identity will create a linked review case before Business creation.</p><form id="im-create" class="account-form">
 <label class="stack">Operation<select name="kind"><option value="BUSINESS">Specific Business</option><option value="NEW_BRAND">New Brand</option><option value="BRAND_EXPANSION">Expand existing Brand</option><option value="RECOVERY">Recover acquired records</option></select></label>
 <label class="stack">Existing Brand (optional)<select name="brand_id"><option value="">Identity needs review / new Brand</option>${imBrandOptions()}</select></label>
 <label class="stack">Provider<select name="provider"><option>FIRST_PARTY</option><option>FSQ</option><option>OWNER_SUBMISSION</option><option>USER_REPORT</option></select></label>
 <label class="stack">Restaurant / job name<input name="name" maxlength="200"></label>
 <label class="stack">Source or FSQ Place ID<input name="id" maxlength="200"></label>
 <label class="stack">Street address<input name="street"></label><label class="stack">Suite / terminal<input name="street2"></label>
 <label class="stack">City<input name="city"></label><label class="stack">State<input name="state" maxlength="2"></label><label class="stack">Postal code<input name="postcode"></label>
 <label class="stack">Official evidence URL<input name="url" type="url" placeholder="https://official.example/location"></label>
 <label class="stack">Acquired evidence / identity support<textarea name="evidence_text"></textarea></label>
 <details><summary>Batch import / scheduling / spending limit</summary><label class="stack">Normalized acquired records (optional JSON array, up to 100)<textarea name="records" placeholder="Leave blank to use the fields above"></textarea></label>
 <label class="stack">Schedule (optional ISO timestamp with timezone)<input name="scheduled_at" placeholder="2026-11-01T09:00:00-07:00"></label>
 <label class="stack">Maximum processing expense, USD<input name="budget" type="number" value="0" min="0" max="100" step="0.01"></label></details>
 <button class="primary">Review and start job</button></form></section>
 <section class="panel"><h2>FSQ update inbox</h2><p>Upload authorized source changes. This inbox does not download provider datasets.</p><form id="im-release"><label class="stack">Release / partition ID<input name="release_id" required></label><label class="stack">Changes (JSON array)<textarea name="events" required placeholder='[{"action":"add","record":{"id":"fsq-id","name":"Restaurant","street":"10 Main St","city":"Denver","state":"CO","postcode":"80202"}}]'></textarea></label><button>Stage source update</button></form>
 ${d.releases.map(r=>`<p><a href="#source-release/${encodeURIComponent(r.id)}">${esc(r.id)}</a> · ${esc(r.state)} ${r.job_id?`<a href="#ingestion/${esc(r.job_id)}">View job</a>`:`<button data-process-release="${esc(r.id)}">Process staged update</button>`}</p>`).join('')||'<p>No source updates staged.</p>'}</section>
 <section class="panel"><h2>Recurring inbox processing</h2><p>The scheduler checks staged source releases through scheduled PostgreSQL checkpoints. Empty coverage prevents new automatic acquisition. Known Business changes still enter review.</p>
 <form id="im-settings"><label class="stack">Enabled<select name="enabled"><option value="0">Off</option><option value="1" ${d.settings.enabled?'selected':''}>On</option></select></label>
 <label class="stack">Interval in seconds<input name="interval_seconds" type="number" min="30" value="${d.settings.interval_seconds}"></label>
 <label class="stack">Coverage states, separated by commas<input name="coverage_states" value="${esc(JSON.parse(d.settings.coverage_states).join(','))}" placeholder="CO,CT"></label>
 <label class="stack">Maximum candidates per update<input name="max_candidates" type="number" min="1" max="100" value="${d.settings.max_candidates}"></label>
 <label class="stack">Automatically queue eligible new candidates<select name="auto_acquire"><option value="0">Off</option><option value="1" ${d.settings.auto_acquire?'selected':''}>On — unresolved identity remains blocked</option></select></label>
 <label class="stack">Reviewed closure automation policy<select name="closure_automation"><option value="0">Off</option><option value="1" ${d.settings.closure_automation?'selected':''}>Allow explicit independent official evidence reviewed by administrator</option></select></label>
 <label class="stack">Maximum USD per automated job<input name="budget" type="number" min="0" max="100" step="0.01" value="${d.settings.budget_microusd/1000000}"></label><button>Save processing policy</button></form>
 <p>Last check: ${esc(dateLabel(d.settings.last_check))} · Next check: ${esc(dateLabel(d.settings.next_check))}</p></section>
 <section class="panel"><h2>Approved first-party Brand rules</h2><p>Rules require an exact official hostname and acquired supporting text. Names and FSQ chain hints do not authorize Brand association.</p><form id="im-rule"><label class="stack">Brand<select name="brand_id" required>${imBrandOptions()}</select></label><label class="stack">Official hostname<input name="host" required placeholder="locations.example.com"></label><label class="stack">Verification reason<textarea name="reason" required></textarea></label><button>Approve host rule</button></form>${d.brand_rules.map(r=>`<p>${esc(r.host)} → ${esc(r.brand_id)} · ${esc(r.reason)}</p>`).join('')}</section>`:''}
 <details class="panel"><summary>Existing ingestion history</summary><div id="im-history">Loading history…</div></details>`);
 document.getElementById('im-refresh').onclick=managerPage;
 const historyTarget=document.getElementById('im-history');historyRequest.then(result=>{if(historyTarget?.isConnected)historyTarget.innerHTML=result.error?`<p role="alert">History unavailable: ${esc(result.error.message)}</p>`:runTable(result.value.items);});
 if(window.FeediaHosted){const target=document.getElementById('im-execution-health');api('/api/ingestion-worker-health').then(h=>{if(target?.isConnected)target.textContent=`Execution: ${h.status||'Unknown'} · last outcome: ${h.last_outcome||'Unknown'} · last processed: ${h.processed??'Unknown'} · consecutive failures: ${h.consecutive_failures??0}${h.category?' · '+h.category:''}${h.retry_at?' · retry '+dateLabel(h.retry_at):''}`;}).catch(()=>{if(target?.isConnected)target.textContent='Execution health unavailable.';});}
 document.getElementById('im-prev').onclick=()=>{managerFilter.offset=Math.max(0,d.offset-d.limit);managerPage();};
 document.getElementById('im-next').onclick=()=>{managerFilter.offset=d.offset+d.limit;managerPage();};
 imBind('im-filter',async b=>{managerFilter=b;await managerPage();});
 imBind('im-create',async b=>{
  const budget=Math.round(Number(b.budget)*1000000);
  if(!window.confirm(`Start ${nice(b.kind)} using imported evidence? Maximum API/AI authorization: $${(budget/1000000).toFixed(2)}. Identity may require review.`))return;
  const records=b.records.trim()?JSON.parse(b.records):[{id:b.id,name:b.name,street:b.street,street2:b.street2||null,city:b.city,state:b.state.toUpperCase(),postcode:b.postcode,source:{url:b.url||undefined,type:b.provider==='FIRST_PARTY'?'FIRST_PARTY':b.provider,evidence_text:b.evidence_text,observed_at:new Date().toISOString()}}];
  const d=await api(imURL+'jobs',{operation_id:crypto.randomUUID(),kind:b.kind,label:b.name,provider:b.provider,brand_id:b.brand_id||null,records,scheduled_at:b.scheduled_at||null,budget_microusd:budget,confirm_budget:true});location.hash='ingestion/'+d.id;
 });
 imBind('im-release',async b=>{await api(imURL+'releases',{release_id:b.release_id,events:JSON.parse(b.events)});await managerPage();});
 imBind('im-settings',async b=>{const budget=Math.round(Number(b.budget)*1000000);if(!confirm('Apply this automation policy with a maximum of $'+(budget/1000000).toFixed(2)+' per job?'))return;await api(imURL+'settings',{enabled:Number(b.enabled),interval_seconds:Number(b.interval_seconds),max_candidates:Number(b.max_candidates),auto_acquire:Number(b.auto_acquire),closure_automation:Number(b.closure_automation),coverage_states:b.coverage_states.split(',').map(x=>x.trim().toUpperCase()).filter(Boolean),budget_microusd:budget,confirm_budget:true});await managerPage();});
 imBind('im-rule',async b=>{await api(imURL+'settings',{action:'brand_rule',...b});await managerPage();});
 document.querySelectorAll('[data-process-release]').forEach(button=>button.onclick=async()=>{button.disabled=true;try{await api(imURL+'process-release',{release_id:button.dataset.processRelease});await managerPage();}catch(error){toast(error.message,true);button.disabled=false;}});
}

async function managerDetail(id){
 const d=await api(imURL+'jobs/'+encodeURIComponent(id));const admin=user.role==='ADMIN';
 // Refresh Brand choices after an identity decision establishes a new Brand.
 enums=await api('/api/enums');
 const counts=d.candidates.reduce((a,c)=>(a[c.outcome||c.state]=(a[c.outcome||c.state]||0)+1,a),{});
 shell('Ingestion',`<a href="#Ingestion">← Ingestion Manager</a><div class="heading"><div><h1>${esc(d.label)}</h1><p>${badge(d.state)} · ${esc(nice(d.kind))} · ${esc(d.id)}</p></div><button id="im-detail-refresh">Refresh</button></div>${imNotice()}
 <div class="cards">${Object.entries(counts).map(([k,v])=>`<div class="card"><span class="muted">${esc(nice(k))}</span><strong>${v}</strong></div>`).join('')}</div>
 <section class="panel"><h2>Job controls</h2><p>${esc(d.error||'No job-level error.')}</p><p>Maximum authorized expense: $${(d.budget_microusd/1000000).toFixed(2)} · ${d.usage.length} usage reservations. Menu Items: not acquired; no reuse or creation count is claimed.</p>${admin?['pause','resume','retry','cancel'].map(action=>`<button data-im-action="${action}" ${action==='pause'?!['QUEUED','RUNNING','BLOCKED_BY_BURP','FAILED'].includes(d.state)?'disabled':'':action==='cancel'?['COMPLETED','COMPLETED_WITH_ISSUES','CANCELED'].includes(d.state)?'disabled':'':!['PAUSED','FAILED','BLOCKED_BY_BURP'].includes(d.state)?'disabled':''}>${action==='resume'?'Resume Ingestion':nice(action)}</button>`).join(' '):'<p>Administrator access is required for ingestion actions.</p>'}</section>
 ${d.candidates.map(c=>`<section class="panel"><h2>${esc(c.payload.name)} · ${badge(c.state)}</h2><p>${esc([c.payload.street,c.payload.street2,c.payload.city,c.payload.state].filter(Boolean).join(', '))}</p><p>Source: ${esc(c.provider)} · ${esc(c.external_id)}<br>Checkpoint: ${esc(c.checkpoint)} · Attempts: ${c.attempts}<br>Business: ${esc(c.business_id||'Not established')} · Brand: ${esc(c.brand_id||'Unresolved')}</p><p>${esc(c.error||c.outcome||'Awaiting processing')}</p>
 ${c.cases.map(link=>`<p>${badge(link.priority)} <a href="#case/${esc(link.case_id)}">${esc(link.issue_summary)}</a> · ${esc(nice(link.status))}<br>${esc(link.required_decision)}</p>`).join('')}
 ${c.decision?'<p>Identity approved. Use Resume Ingestion when the affected candidates are ready.</p>':''}
 ${admin&&['BLOCKED','FAILED'].includes(c.state)?`<form data-identity="${esc(c.id)}"><h3>Approve identity / split this candidate</h3><label class="stack">Existing Brand<select name="brand_id"><option value="">Establish a distinct new Brand</option>${imBrandOptions()}</select></label><label class="stack">New distinct Brand name (if selected)<input name="new_brand_name" value="${esc(c.payload.name)}"></label><label class="stack">Existing Business ID (only when identity evidence establishes the same Business)<input name="business_id"></label><label class="stack">Acquisition correction (optional complete normalized JSON record)<textarea name="corrected_record"></textarea></label><label class="stack">Identity evidence / decision reason<textarea name="reason" required></textarea></label><button>Approve identity; keep ingestion paused</button></form>`:''}
 <details><summary>Acquired evidence / saved decision</summary><pre>${esc(pretty(c.payload))}</pre><pre>${esc(c.decision||'No authorized identity decision')}</pre></details></section>`).join('')}
 ${d.lifecycle.map(l=>`<section class="panel"><h2>Closure investigation · ${esc(l.decision)}</h2><p>${esc(l.business_id)} · <a href="#case/${esc(l.case_id)}">Verification case</a></p><p>A dated FSQ closure marks a Business closed pending review. Permanent closure and reopening require independent evidence. Preserve identity, Items and history.</p>${admin?`<form data-closure="${esc(l.id)}" data-business="${esc(l.business_id)}"><label class="stack">Action<select name="action"><option value="approve">Approve independently corroborated permanent closure</option><option value="automate">Apply enabled reviewed automation policy</option><option value="reopen">Verify reopening after a dated FSQ closure</option><option value="reverse">Reverse this applied closure decision</option></select></label><label class="stack">Independent evidence type<select name="kind"><option>OFFICIAL_CLOSURE_ANNOUNCEMENT</option><option>CORPORATE_EXPLICIT_CLOSURE</option><option>OFFICIAL_REOPENING</option></select></label><label class="stack">Official status announcement URL<input name="url" type="url"></label><label class="stack">Explicit closure or reopening statement<textarea name="quote"></textarea></label><label><input name="independent" type="checkbox"> I inspected independent official evidence, rather than a republication of the FSQ signal</label><br><label><input name="no_contradiction" type="checkbox"> No unresolved material contradiction with stronger evidence</label><label class="stack">Decision / reversal justification<textarea name="reason" required></textarea></label><button>Record authorized lifecycle decision</button></form>`:''}</section>`).join('')}
 <section class="panel"><h2>Usage and expense</h2><pre>${esc(pretty(d.usage))}</pre>${admin?`<form id="im-budget"><label class="stack">New maximum authorized USD<input name="budget" type="number" min="0" max="100" step="0.01" value="${d.budget_microusd/1000000}"></label><label class="stack">Spending authorization reason<textarea name="reason" required></textarea></label><button>Review spending authorization</button></form>`:''}</section>
 <section class="panel"><h2>Operational audit</h2>${d.audit.map(a=>`<div class="audit-entry"><strong>${esc(nice(a.action))}</strong> · ${esc(a.actor_id||'System')} · ${esc(dateLabel(a.at))}<pre>${esc(a.detail)}</pre></div>`).join('')}</section>`);
 document.getElementById('im-detail-refresh').onclick=()=>managerDetail(id);
 imBind('im-budget',async b=>{const budget=Math.round(Number(b.budget)*1000000);if(!confirm('Authorize up to $'+(budget/1000000).toFixed(2)+' for this job?'))return;await api(imURL+'control',{job_id:id,version:d.version,action:'budget',budget_microusd:budget,confirm_budget:true,reason:b.reason});await managerDetail(id);});
 document.querySelectorAll('[data-im-action]').forEach(button=>button.onclick=async()=>{if(button.dataset.imAction==='cancel'&&!confirm('Cancel remaining work? Already created records and evidence will be retained.'))return;button.disabled=true;try{await api(imURL+'control',{job_id:id,version:d.version,action:button.dataset.imAction});await managerDetail(id);}catch(error){toast(error.message,true);await managerDetail(id);}});
 document.querySelectorAll('[data-identity]').forEach((f,index)=>{f.id='im-identity-'+index;imBind(f.id,async b=>{await api(imURL+'identity',{job_id:id,version:d.version,candidate_id:f.dataset.identity,brand_id:b.brand_id||null,new_brand_name:b.new_brand_name,business_id:b.business_id||null,reason:b.reason,...(b.corrected_record.trim()?{corrected_record:JSON.parse(b.corrected_record)}:{})});await managerDetail(id);});});
 document.querySelectorAll('[data-closure]').forEach((f,index)=>{f.id='im-closure-'+index;imBind(f.id,async b=>{if(!confirm('Apply this lifecycle decision to the Business status? Identity and historical relationships will be retained.'))return;await api(imURL+'lifecycle',{id:f.dataset.closure,business_version:d.business_versions[f.dataset.business],action:b.action,reason:b.reason,corroboration:{kind:b.kind,url:b.url,quote:b.quote,observed_at:new Date().toISOString(),independent:b.independent==='on',contradiction:b.no_contradiction!=='on'}});await managerDetail(id);});});
}

async function managerRelease(id){
 const d=await api(imURL+'release?'+new URLSearchParams({id}));
 shell('Ingestion',`<a href="#Ingestion">← Ingestion Manager</a><h1>Source update · ${esc(d.id)}</h1><p>${badge(d.state)} · ${esc(dateLabel(d.created_at))}</p>${imNotice()}${d.job_id?`<p><a href="#ingestion/${esc(d.job_id)}">Inspect resulting ingestion job</a></p>`:''}<section class="panel"><h2>Source changes and processing decisions</h2>${d.events.map(e=>`<article class="audit-entry"><strong>${esc(e.action)} · ${esc(e.external_id)}</strong><p>${esc(nice(e.disposition||'Awaiting processing'))}<br>Existing Business: ${esc(e.business_id||'Unmapped')}</p><details><summary>Acquired change evidence</summary><pre>${esc(pretty(e.payload))}</pre></details></article>`).join('')}</section><section class="panel"><h2>Release audit</h2>${d.audit.map(a=>`<p>${esc(nice(a.action))} · ${esc(dateLabel(a.at))}<br>${esc(a.detail)}</p>`).join('')}</section>`);
}

/* Campaign coordination uses the existing hosted BURP Auth, receipts and checkpoints. */
const ingestionV01Page=managerPage;
const ingestionV01Route=route;
const iv2='/api/ingestion/v02/';
const ivMoney=v=>v==null?'Unavailable':new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:4}).format(v/1000000);
const ivCards=rows=>'<div class="cards">'+rows.map(([label,value])=>`<div class="card"><span class="muted">${esc(label)}</span><strong>${esc(value)}</strong></div>`).join('')+'</div>';
const ivNav=()=>'<a href="#Ingestion">Ingestion</a> · <a href="#ingestion-queue/import/FSQ_UPDATE">Process FSQ Update</a> · <a href="#ingestion-v02/brands">Brand readiness</a> · <a href="#ingestion-v02/advanced">Advanced</a>';
const ivBrandOptions=selected=>enums.brands.map(b=>`<option value="${esc(b.brand_id)}" ${selected===b.brand_id?'selected':''}>${esc(b.name)} · ${esc(b.brand_id)}</option>`).join('');
const ivStrategies=['BUSINESS_FIRST','CHAINS_FIRST','INDEPENDENTS_FIRST','GEOGRAPHY','INCOMPLETE_FIRST'];
function ivForm(id,fn){imBind(id,fn);}
async function ivPost(path,body){return api(iv2+path,{...body,operation_id:crypto.randomUUID()});}
function ivCampaignTable(items){return `<section class="panel flush"><table><thead><tr><th>Campaign</th><th>Status</th><th>Business candidates</th><th>Menus / source work</th><th>Cost</th><th>Last activity</th></tr></thead><tbody>${items.map(c=>`<tr><td><a href="#ingestion-v02/campaign/${esc(c.id)}">${esc(c.label)}</a><br>${esc(nice(c.strategy))}</td><td>${badge(c.state)}${c.menu_paused?'<br>Menus paused':''}${c.ai_paused?'<br>AI paused':''}</td><td>${Object.values(c.businesses).reduce((a,b)=>a+b,0)} records<br>${c.physical_businesses_created} physical Businesses created<br>${c.businesses.BLOCKED||0} blocked</td><td>${Object.values(c.menus).reduce((a,b)=>a+b,0)} menu sources<br>${c.source_work.length} nutrition/other sources</td><td>${ivMoney(c.known_spend_microusd)} known<br>${ivMoney(c.reserved_microusd)} reserved</td><td>${esc(dateLabel(c.last_checkpoint||c.updated_at))}</td></tr>`).join('')||'<tr><td colspan="6">No campaigns yet. Create an objective, then add acquired source work.</td></tr>'}</tbody></table></section>`;}
managerPage=async function(){
 const [campaigns,jobs]=await Promise.all([api(iv2+'campaigns'),api(imURL+'jobs')]);
 shell('Ingestion',`<div class="heading"><div><h1>Ingestion</h1><p>Set the objective. Monitor progress, spending and exceptions.</p></div><button id="iv-refresh">Refresh</button></div>
 <div class="cards">${[['Campaigns','Plan initial or expansion work that survives restarts.','campaigns','View Campaigns'],['Source Updates','Upload an acquired FSQ change file, preview and process.','upload','Upload Source Update'],['Brands','Use saved engineering knowledge and supported actions.','brands','Ingest / Update Brand']].map(([title,text,link,action])=>`<section class="card"><h2>${title}</h2><p>${text}</p><a class="button-link" href="#ingestion-v02/${link}">${action}</a></section>`).join('')}</div>
 <h2>Campaigns</h2>${ivCampaignTable(campaigns.items)}
 <section class="panel"><h2>Active Work</h2><p>${esc(jobs.worker.state)} · ${esc(jobs.worker.error||'')}</p>${jobs.items.filter(j=>['QUEUED','RUNNING','BLOCKED_BY_BURP','PAUSED'].includes(j.state)).map(j=>`<p><a href="#ingestion/${esc(j.id)}">${esc(j.label)}</a> ${badge(j.state)} · ${j.processed}/${j.total} source records processed · ${j.blocked} blocked</p>`).join('')||'<p>No active work.</p>'}</section>
 <section class="panel"><h2>Recent Runs</h2>${jobs.items.filter(j=>['COMPLETED','COMPLETED_WITH_ISSUES','FAILED','CANCELED'].includes(j.state)).slice(0,10).map(j=>`<p><a href="#ingestion/${esc(j.id)}">${esc(j.label)}</a> ${badge(j.state)}</p>`).join('')||'<p>No recent finished jobs.</p>'}<a href="#ingestion-v02/history">Historical Runs</a></section>
 <section class="panel"><h2>Advanced</h2><a href="#ingestion-v02/advanced">Targeted Ingestion / Developer Tools</a><p>One restaurant, recovery, raw evidence and technical rules.</p></section><section class="panel"><h2>Settings</h2><a href="#ingestion-v02/automation">Automation Settings</a><p>Coverage, candidate limits, interval and authorized cost.</p></section>`);
 document.querySelector('#iv-refresh').onclick=managerPage;
};
async function ivCampaigns(){
 const d=await api(iv2+'campaigns?'+new URLSearchParams({offset:ivOffset}));shell('Ingestion',`${ivNav()}<div class="heading"><h1>Campaigns</h1>${user.role==='ADMIN'?'<a class="button-link" href="#ingestion-v02/new">New Campaign</a>':''}</div><p>Long-running objectives contain separate acquired-evidence workstreams. ${d.total} campaigns.</p>${ivCampaignTable(d.items)}<p><button id="iv-prev" ${ivOffset===0?'disabled':''}>Previous</button> <button id="iv-next" ${ivOffset+50>=d.total?'disabled':''}>Next</button></p>`);
 document.querySelector('#iv-prev').onclick=()=>{ivOffset=Math.max(0,ivOffset-50);ivCampaigns();};document.querySelector('#iv-next').onclick=()=>{ivOffset+=50;ivCampaigns();};
}
let ivOffset=0;
async function ivNew(){shell('Ingestion',`${ivNav()}<h1>New Campaign</h1><section class="panel"><p>Start with Business establishment. Menus and AI begin paused. Creating a campaign does not acquire source data.</p><form id="iv-new" class="account-form"><label class="stack">Campaign name<input name="label" required maxlength="200" placeholder="Initial U.S. Database — Phase 1"></label><label class="stack">Objective<textarea name="objective" required></textarea></label><label class="stack">Processing strategy<select name="strategy">${opts(ivStrategies,'BUSINESS_FIRST')}</select></label><label class="stack">Focus geography (when prioritizing geography)<input name="focus_geography" placeholder="CO"></label><label class="stack">Authorized total budget, USD<input name="budget" type="number" min="0" step="0.01" value="0" required></label><button class="primary">Create Campaign</button></form></section>`);ivForm('iv-new',async b=>{if(!confirm(`Authorize a campaign ceiling of $${b.budget}? No paid provider is connected.`))return;const d=await ivPost('campaigns',{label:b.label,objective:b.objective,strategy:b.strategy,focus_geography:b.focus_geography,budget_microusd:Math.round(Number(b.budget)*1e6),confirm_budget:true});location.hash='ingestion-v02/campaign/'+d.id;});}
let ivWorkOffset=0,ivWorkQuery='',ivActiveCampaign=null;
async function ivCampaign(id){
 if(ivActiveCampaign!==id){ivWorkOffset=0;ivWorkQuery='';ivActiveCampaign=id;}
 const [c,menu]=await Promise.all([api(iv2+'campaign?'+new URLSearchParams({id,offset:ivWorkOffset,filter:ivWorkQuery})),api(iv2+'menus?'+new URLSearchParams({campaign:id}))]);if(!c)throw Error('Campaign not found');
 const admin=user.role==='ADMIN',count=c.businesses;
 shell('Ingestion',`${ivNav()}<div class="heading"><div><h1>${esc(c.label)}</h1><p>${badge(c.state)} · ${esc(c.objective)}</p></div><button id="iv-refresh">Refresh progress</button></div>
 ${typeof iqExecutorPanel==='function'?iqExecutorPanel(c.executor):''}
 ${ivCards([['Source records',Object.values(count).reduce((a,b)=>a+b,0)],['Physical Businesses created',c.physical_businesses_created],['Queued',count.QUEUED||0],['Established / recognized records',count.DONE||0],['Needs evidence / BURP',count.BLOCKED||0],['Failed',count.FAILED||0]])}
 <section class="panel"><h2>Processing</h2><p>${esc(nice(c.strategy))} · Menu processing ${c.menu_paused?'paused':'enabled'} · AI ${c.ai_paused?'paused':'enabled'}</p><p>${esc(c.worker)}. Last checkpoint: ${esc(dateLabel(c.last_checkpoint))}. Last worker tick: ${esc(dateLabel(c.worker_last_tick))}. ${c.source_records_last_hour} source records completed in the last hour; no future throughput estimate.</p>${admin?['start','pause','resume','cancel','complete'].map(a=>`<button data-iv-control="${a}" ${['CANCELED','COMPLETED'].includes(c.state)?'disabled':''}>${nice(a)}</button>`).join(' '):''}<p>Cancel preserves established data and evidence. Identity blocks affect their own candidates; resolve through the linked workstream.</p></section>
 <section class="panel"><h2>Workstreams</h2><form id="iv-filter" class="filters"><label>Brand / source / geography / state<input name="q" value="${esc(ivWorkQuery)}" placeholder="Filter by Brand, source, geography or state"></label><button>Filter</button></form><div id="iv-workstreams">${c.workstreams.map(w=>`<article data-iv-workstream="${esc([w.brand,w.source,w.geography,w.state,w.label].join(' ').toLowerCase())}"><p><a href="#ingestion/${esc(w.job)}">${esc(w.label)}</a> ${badge(w.state)} · ${w.processed}/${w.total} source records<br>${esc([w.brand,w.geography,w.source].filter(Boolean).join(' · '))}<br>${esc(w.error||'')}<br>Workstream ceiling: ${ivMoney(w.budget_microusd)}</p>${admin?`<button data-iv-work-budget="${esc(w.id)}">Adjust budget</button>`:''}</article>`).join('')||'<p>No acquired source work added yet.</p>'}</div><p>${c.workstream_total} workstreams · <button id="iv-work-prev" ${ivWorkOffset===0?'disabled':''}>Previous</button> <button id="iv-work-next" ${c.workstreams.length<50?'disabled':''}>Next</button></p>${admin?`<a href="#ingestion-v02/work/${esc(id)}">Add acquired Business work</a>`:''}</section>
 <section class="panel"><h2>Menu evaluation / processing</h2><p>Business establishment continues independently. Each source is evaluated before paid processing. ${c.executor?'The scheduled executor processes supported factual menus; local availability and prices retain exact Store context.':'No source executor is configured for this campaign.'}</p>${ivCards(Object.entries(c.menus).map(([k,v])=>[nice(k),v]))}<p>Showing ${menu.items.length} of ${menu.total??menu.items.length} source results.</p>${menu.items.map(m=>`<article class="audit-entry"><strong>${esc(m.source_url)}</strong> ${badge(m.state)}<p>${esc(m.decision||'Awaiting evaluation')}<br>Business: ${esc(m.business)} · Configuration: ${esc(m.configuration||'Unknown')} · Expected cost: ${ivMoney(m.expected_cost_microusd)}</p>${admin&&m.state==='NOT_EVALUATED'?`<button data-iv-evaluate="${esc(m.id)}">Evaluate source</button>`:''}</article>`).join('')||'<p>No menu sources discovered in this campaign.</p>'}</section>
 <section class="panel"><h2>Nutrition / Allergen / Ingredient sources</h2><p>Sources preserve distinct kinds and the existing ItemFactProfile contract. Exact Item, variant, serving and provenance are required. ${c.executor?'Factual sources use the scheduled canonical processor. Retained records and unavailable sources remain distinguishable.':'No source executor is configured for this campaign.'}</p>${c.source_work.map(s=>`<p>${esc(s.kind)} · ${badge(s.state)}${s.resources?' · '+esc(s.resources)+' resources':''} · ${esc(s.source_reference)}</p>`).join('')||'<p>No source work registered. Counts of Items with these facts are unavailable.</p>'}</section>
 <section class="panel"><h2>Budget / Cost</h2>${ivCards([['Authorized ceiling',ivMoney(c.budget_microusd)],['Known receipt spend',ivMoney(c.known_spend_microusd)],['Reserved',ivMoney(c.reserved_microusd)],['Projected remaining spend','Unavailable']])}<p>${esc(c.billing_coverage)}</p>${admin?`<form id="iv-policy" data-version="${c.version}" class="account-form"><label class="stack">Campaign ceiling, USD<input name="budget" required type="number" min="0" step="0.01" value="${c.budget_microusd/1e6}"></label><label class="stack">Menu ceiling, USD<input name="menu_budget" required type="number" min="0" step="0.01" value="${c.menu_budget_microusd/1e6}"></label><label class="stack">AI reasoning ceiling, USD<input name="ai_budget" required type="number" min="0" step="0.01" value="${c.reasoning_budget_microusd/1e6}"></label><label class="stack">Menus<select name="menu_paused"><option value="true" ${c.menu_paused?'selected':''}>Paused — continue Businesses</option><option value="false" ${!c.menu_paused?'selected':''}>Enabled when executor exists</option></select></label><label class="stack">AI assistance<select name="ai_paused"><option value="true" ${c.ai_paused?'selected':''}>Paused — continue deterministic work</option><option value="false" ${!c.ai_paused?'selected':''}>Enabled within budget when provider exists</option></select></label><label class="stack">Strategy<select name="strategy">${opts(ivStrategies,c.strategy)}</select></label><label class="stack">Focus geography<input name="focus_geography" value="${esc(c.focus_geography)}"></label><label class="stack">Processing priority (0–100)<input name="priority" required type="number" min="0" max="100" value="${c.priority}"></label><label class="stack">Authorization reason<textarea name="reason" required></textarea></label><button>Approve policy and budget</button></form>`:''}</section>
 <section class="panel"><h2>BURP exceptions</h2>${ivCards(['CRITICAL','HIGH','NORMAL','LOW'].map(k=>[k,c.burps[k]||0]))}<a href="#Cases">Open BURP Queue</a></section><details class="panel"><summary>Operator audit</summary>${(c.audit||[]).map(a=>`<p>${esc(a.action)} · ${esc(a.actor||a.actor_id)} · ${esc(dateLabel(a.at))}</p>`).join('')}</details>`);
 if(c.executor&&typeof iqBindExecutor==='function')iqBindExecutor(c.executor,()=>ivCampaign(id));
 document.querySelector('#iv-refresh').onclick=()=>ivCampaign(id);
 ivForm('iv-filter',async b=>{ivWorkQuery=b.q;ivWorkOffset=0;await ivCampaign(id);});
 document.querySelector('#iv-work-prev').onclick=()=>{ivWorkOffset=Math.max(0,ivWorkOffset-50);ivCampaign(id);};document.querySelector('#iv-work-next').onclick=()=>{ivWorkOffset+=50;ivCampaign(id);};
 document.querySelectorAll('[data-iv-control]').forEach(b=>b.onclick=async()=>{const reason=prompt('Reason for '+b.dataset.ivControl);if(!reason)return;try{await ivPost('campaign-control',{id,version:c.version,action:b.dataset.ivControl,reason});await ivCampaign(id);}catch(e){toast(e.message,true);}});
 document.querySelectorAll('[data-iv-work-budget]').forEach(b=>b.onclick=async()=>{const value=prompt('New workstream ceiling, USD');if(value===null)return;const budget=Number(value);if(!Number.isFinite(budget)||budget<0){toast('Enter a valid nonnegative amount',true);return;}const reason=prompt('Spending authorization reason');if(!reason||!confirm('Authorize this workstream ceiling of $'+budget+'?'))return;try{await ivPost('workstream-budget',{id:b.dataset.ivWorkBudget,budget_microusd:Math.round(budget*1e6),confirm_budget:true,reason});await ivCampaign(id);}catch(e){toast(e.message,true);}});
 document.querySelectorAll('[data-iv-evaluate]').forEach(b=>b.onclick=async()=>{try{await ivPost('menu-evaluate',{id:b.dataset.ivEvaluate});await ivCampaign(id);}catch(e){toast(e.message,true);}});
 ivForm('iv-policy',async b=>{if(!confirm('Approve these spending ceilings and processing controls?'))return;await ivPost('campaign-control',{id,version:c.version,action:'policy',budget_microusd:Math.round(Number(b.budget)*1e6),menu_budget_microusd:Math.round(Number(b.menu_budget)*1e6),reasoning_budget_microusd:Math.round(Number(b.ai_budget)*1e6),menu_paused:b.menu_paused==='true',ai_paused:b.ai_paused==='true',strategy:b.strategy,focus_geography:b.focus_geography,priority:Number(b.priority),confirm_budget:true,reason:b.reason});if(location.hash==='#ingestion-v02/campaign/'+id)await ivCampaign(id);});
}
async function ivUpload(){
 shell('Ingestion',`${ivNav()}<h1>Upload Source Update</h1><section class="panel"><p>Select an acquired FSQ delta file (native fields or normalized acquired records). JSON arrays and NDJSON are supported, up to 100 events / 180 KB per file. Portal, Iceberg, Parquet, CSV and ZIP require engineering adapters.</p><label class="stack">Source file<input id="iv-file" type="file" accept=".json,.jsonl,.ndjson"></label><p id="iv-file-error" role="status"></p><div id="iv-preview"></div></section><section class="panel"><h2>Staged source updates</h2><div id="iv-releases"></div></section>`);
 const d=await api(imURL+'jobs');document.querySelector('#iv-releases').innerHTML=d.releases.map(r=>`<p><a href="#source-release/${encodeURIComponent(r.id)}">${esc(r.id)}</a> ${badge(r.state)} ${user.role==='ADMIN'&&r.state==='STAGED'?`<button data-iv-process="${esc(r.id)}">Process update</button>`:''}</p>`).join('')||'<p>No updates staged.</p>';
 document.querySelectorAll('[data-iv-process]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{const r=await api(imURL+'process-release',{release_id:b.dataset.ivProcess});location.hash=r.id?'ingestion/'+r.id:'source-release/'+encodeURIComponent(b.dataset.ivProcess);}catch(e){toast(e.message,true);b.disabled=false;}});
 document.querySelector('#iv-file').onchange=async e=>{const file=e.target.files[0];if(!file)return;const preview=document.querySelector('#iv-preview');preview.innerHTML='';try{
  if(file.size>180000)throw Error('Split this file into source files under 180 KB / 100 events.');
  const body={filename:file.name,format:/\.json$/i.test(file.name)?'JSON':'NDJSON',content:await file.text()};const p=await ivPost('file-preview',body);
  preview.innerHTML=`<h2>File preview · ${esc(file.name)}</h2>${ivCards([...Object.entries(p.actions).map(([k,v])=>[nice(k),v]),['Invalid records',p.invalid_records.length],['Needs acquired Place details',p.requires_acquisition],['Mapped source records',p.known_source_records],['Potential new source candidates',p.unmapped_source_records]])}<p>Source records are not physical Business counts. Removes/merges enter lifecycle review; they never close or merge canonical Businesses automatically.</p><p>Processing uses Automation Settings for new-candidate coverage/authorization; unmapped records may remain awaiting authorization.</p>${p.invalid_records.map(r=>`<p>Row ${r.row}: ${esc(r.reason)}</p>`).join('')}<label class="stack">Provider release/version (optional)<input id="iv-release-version" value="${esc(p.release_id)}"></label><button id="iv-stage" ${p.invalid_records.length?'disabled':''}>Stage validated update</button>`;
  document.querySelector('#iv-stage').onclick=async()=>{try{const r=await ivPost('file-stage',{...body,release_id:document.querySelector('#iv-release-version').value||undefined});location.hash='source-release/'+encodeURIComponent(r.id);}catch(error){toast(error.message,true);}};
 }catch(error){document.querySelector('#iv-file-error').textContent=error.message;}};
}
async function ivBrands(key){
 const d=await api(iv2+'profiles');const p=d.items.find(p=>p.key===key);
 if(!p){shell('Ingestion',`${ivNav()}<h1>Ingest / Update Brand</h1><p>Saved profiles distinguish historical adapter knowledge from executable manager actions.</p><div class="cards">${d.items.map(p=>`<section class="card"><h2>${esc(p.display_name)}</h2><p>${p.enabled?'Enabled':'Not activated'} · Profile v${p.version}</p>${p.capabilities.map(c=>`<p>${esc(nice(c.capability))}: ${esc(nice(c.status))}</p>`).join('')}<a href="#ingestion-v02/brand/${esc(p.key)}">Open Brand Profile</a></section>`).join('')}</div><section class="panel"><h2>Other Brands</h2><p>Needs Engineering. Establish source ownership, adapter, focused tests and an approved profile before normal operations.</p></section>`);return;}
 shell('Ingestion',`${ivNav()}<h1>${esc(p.display_name)}</h1><p>Brand Ingestion Profile · v${p.version} · ${p.enabled?'Enabled':'Not activated'} · Last successful manager ingestion: ${esc(dateLabel(p.last_success))}</p><section class="panel"><h2>Capabilities</h2>${p.capabilities.map(c=>`<article class="audit-entry"><strong>${esc(nice(c.capability))}</strong> ${badge(c.status)}<p>${esc(c.detail)}</p></article>`).join('')}<p>Items with nutrition / allergens / ingredients: <strong>${p.item_counts?`${p.item_counts.items} Items · ${p.item_counts.nutrition} nutrition · ${p.item_counts.allergens} allergens · ${p.item_counts.ingredients} ingredients`:'Unavailable'}</strong>.</p></section><section class="panel"><h2>Supported actions</h2>${p.enabled&&p.brand?`<a class="button-link" href="#ingestion-v02/brand-work/${esc(p.key)}">Process acquired Businesses</a>`:'<p>Activate and bind to the exact canonical Brand before starting a Brand run.</p>'}${p.source_plan&&p.enabled&&user.role==='ADMIN'?'<button id="iv-discover">Create source acquisition campaign</button><p>Discovery runs durably from the configured public source plan. The full universe remains held until bounded preflight validation passes.</p>':'<p>Source acquisition requires an enabled, validated engineering profile.</p>'}</section><section class="panel"><h2>Menu learning</h2>${p.learning?`${ivCards([['Locations discovered',p.learning.locations_discovered],['Location checkpoints',p.learning.location_checkpoints],['Store menu roots processed',p.learning.menu_root_checkpoints],['Category resources processed',p.learning.category_checkpoints],['Observed listing configurations',p.learning.configurations],['New product definition probes',p.learning.definition_probes]])}<a href="#ingestion-queue/run/${esc(p.learning.run)}">View current acquisition run</a><p>Store roots retain observed product/availability context. Equivalent configurations reuse definitions; new configurations and unresolved product codes receive representative category inspection. Local prices require their own source observation.</p>`:'<p>No current source execution is recorded for this profile.</p>'}</section>${user.role==='ADMIN'?`<section class="panel"><h2>Profile activation</h2><form id="iv-profile"><label class="stack">Exact canonical Brand<select name="brand" required><option value="">Select evidenced identity</option>${ivBrandOptions(p.brand)}</select></label><label class="stack">Profile<select name="enabled"><option value="true" ${p.enabled?'selected':''}>Enabled</option><option value="false" ${!p.enabled?'selected':''}>Disabled</option></select></label><label class="stack">Identity / activation reason<textarea name="reason" required></textarea></label><button>Save profile activation</button></form></section>`:''}<details class="panel"><summary>Engineering Details</summary><p>${esc(p.limitations)}</p><p>Adapter: ${esc(p.adapter)} · Evidence: ${esc(p.evidence_artifact)}</p>${p.sources.map(s=>`<p>${esc(s.kind)} · ${esc(s.reference)}<br>${esc(s.provenance)}</p>`).join('')}${p.rules.map(r=>`<p>${esc(r.category)} / ${esc(r.name)}: ${esc(r.value)}</p>`).join('')}</details>`);
 document.querySelector('#iv-discover')?.addEventListener('click',async()=>{try{const d=await api('/api/ingestion/executor/create',{profile:p.key,label:p.display_name+' — public source discovery — '+new Date().toISOString(),operation_id:crypto.randomUUID()});location.hash='ingestion-queue/run/'+d.run;}catch(e){toast(e.message,true);}});
 ivForm('iv-profile',async b=>{await ivPost('profile-control',{key:p.key,brand:b.brand,enabled:b.enabled==='true',reason:b.reason});await ivBrands(key);});
}
async function ivWork(campaign,profileKey){
 const profiles=await api(iv2+'profiles'),p=profiles.items.find(p=>p.key===profileKey);const campaigns=await api(iv2+'campaigns');
 shell('Ingestion',`${ivNav()}<h1>${p?'Update '+esc(p.display_name):'Add acquired Business work'}</h1><section class="panel"><p>Import already acquired normalized records. No network acquisition runs inside the canonical transaction. Select a bulk file once. Intake saves a server cursor; reselect the same file after interruption to resume. Bounded jobs are created automatically.</p><form id="iv-work"><label class="stack">Campaign<select name="campaign" required>${campaigns.items.filter(c=>!['CANCELED','COMPLETED'].includes(c.state)).map(c=>`<option value="${esc(c.id)}" ${campaign===c.id?'selected':''}>${esc(c.label)}</option>`).join('')}</select></label><label class="stack">Workstream name<input name="label" required value="${esc(p?p.display_name+' acquired update':'Acquired Business evidence')}"></label><label class="stack">Brand<select name="brand_id"><option value="">Identity needs review</option>${ivBrandOptions(p?.brand)}</select></label><label class="stack">Source<select name="provider"><option>FIRST_PARTY</option><option>FSQ</option><option>OWNER_SUBMISSION</option><option>USER_REPORT</option></select></label><label class="stack">Workstream scope (scheduling only)<select name="classification"><option value="UNSPECIFIED">Mixed / unspecified</option><option value="CHAIN">Chain locations</option><option value="INDEPENDENT">Independent Businesses</option></select></label><label class="stack">Geography<input name="geography" placeholder="Utah / Salt Lake City"></label><label class="stack">Acquired Business file (normalized JSON array or NDJSON, up to 32 MB)<input id="iv-work-file" type="file" accept=".json,.jsonl,.ndjson" required></label><label class="stack">Authorized workstream ceiling, USD<input name="budget" type="number" min="0" step="0.01" value="0" required></label><button>Queue Business work</button><p id="iv-import-status" role="status"></p></form><p>No campaign yet? <a href="#ingestion-v02/new">Create Campaign</a>.</p></section>`);
 ivForm('iv-work',async b=>{
  const file=document.querySelector('#iv-work-file').files[0];if(file.size>32*1024*1024)throw Error('Maximum 32 MB per bulk acquired file; engineering feeders may append further work');
  const content=await file.text(),records=/\.json$/i.test(file.name)?JSON.parse(content):content.split(/\r?\n/).filter(x=>x.trim()).map(x=>JSON.parse(x));
  if(!Array.isArray(records)||!records.length||records.length>1000000)throw Error('A nonempty acquired-record array or NDJSON file is required');
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(content)),sha256=[...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('');
  const progress=await api(iv2+'import-progress?'+new URLSearchParams({campaign:b.campaign,sha256}));
  if(!confirm('Queue '+records.length+' source records with a per-workstream ceiling of $'+b.budget+'? The campaign ceiling also applies.'))return;
  let offset=progress?.completed_records||0;const status=document.querySelector('#iv-import-status');
  while(offset<records.length){
   const batch=records.slice(offset,offset+100);
   if(new TextEncoder().encode(JSON.stringify(batch)).length>220000)throw Error('One acquired chunk is too large; engineering must reduce source record size. Completed chunks remain saved.');
   status.textContent='Saving acquired records '+(offset+1)+'–'+(offset+batch.length)+' of '+records.length+'…';
   await ivPost('import-work',{campaign:b.campaign,label:b.label,brand_id:b.brand_id||null,provider:b.provider,geography:b.geography,classification:b.classification,records:batch,budget_microusd:Math.round(Number(b.budget)*1e6),confirm_budget:true,...(p?{profile:p.key}:{}),sha256,filename:file.name,total_records:records.length,ordinal:offset});offset+=batch.length;
  }
  status.textContent='All source records queued. Business establishment uses the saved candidate checkpoints.';location.hash='ingestion-v02/campaign/'+b.campaign;
 });
}
async function ivLegacy(mode){
 if(mode==='history'){const r=await api('/api/runs');const historical=r.items.filter(x=>!/^[-a-f0-9]{36}$/i.test(x.run_id));shell('Ingestion',ivNav()+'<h1>Historical Runs</h1><p>Historical LAB script artifacts remain separate. No resumable campaign checkpoints have been fabricated or migrated.</p>'+(historical.length?runTable(historical):'<section class="panel">No historical script runs imported. Recent manager jobs remain under Recent Runs.</section>'));return;}
 await ingestionV01Page();const content=document.querySelector('.content');content.insertAdjacentHTML('afterbegin',ivNav());

 // Retain original bound forms, validators and callbacks; show only the selected technical workspace.
 for(const el of [...content.children]){if(el.tagName==='A')continue;const keep=mode==='automation'?el.querySelector?.('#im-settings'):el.querySelector?.('#im-create')||el.querySelector?.('#im-rule')||el.querySelector?.('#im-release');if(!keep)el.hidden=true;}
 const title=document.createElement('h1');title.textContent=mode==='automation'?'Automation Settings':'Advanced / Targeted Ingestion';content.insertBefore(title,content.children[1]);
 if(mode==='automation'){const form=document.querySelector('#im-settings');form.closest('section').querySelector('h2').textContent='Automatically process newly staged source updates';form.closest('section').querySelector('p').textContent='On/Off, geographic coverage, candidate and cost limits, and processing interval. This processes staged files, not the FSQ Portal.';}
}
route=async function(){const raw=decodeURIComponent(location.hash.slice(1));if(!raw.startsWith('ingestion-v02/'))return ingestionV01Route();try{const parts=raw.split('/'),view=parts[1],id=parts.slice(2).join('/');if(view==='campaigns')return await ivCampaigns();if(view==='new')return await ivNew();if(view==='campaign')return await ivCampaign(id);if(view==='upload')return await ivUpload();if(view==='brands'||view==='brand')return await ivBrands(id);if(view==='work')return await ivWork(id);if(view==='brand-work')return await ivWork(null,id);if(['advanced','automation','history'].includes(view))return await ivLegacy(view);throw Error('Unknown ingestion workspace');}catch(error){showError(error);}};
const ivOriginalRelease=managerRelease;
managerRelease=async function(id){await ivOriginalRelease(id);const release=await api(imURL+'release?'+new URLSearchParams({id}));if(user.role==='ADMIN'&&release.state==='STAGED'){const panel=document.createElement('section');panel.className='panel';panel.innerHTML='<h2>Process source update</h2><p>New candidates follow the coverage, candidate and budget limits in Automation Settings. Known changes enter review. Removes and merges remain evidence.</p><button id="iv-process-release">Process validated update</button><p><a href="#ingestion-v02/automation">Review Automation Settings</a></p>';document.querySelector('.content').append(panel);document.querySelector('#iv-process-release').onclick=async()=>{try{const r=await api(imURL+'process-release',{release_id:id});if(r.id)location.hash='ingestion/'+r.id;else await managerRelease(id);}catch(e){toast(e.message,true);}};}};
window.removeEventListener('hashchange',ingestionV01Route);
window.addEventListener('hashchange',route);

/* Run/candidate operator surface; legacy campaign tools remain under Advanced. */
const iqURL='/api/ingestion/queue/';
const iqPost=(path,body)=>api(iqURL+path,{...body,operation_id:crypto.randomUUID()});
async function* iqNativeRows(file){
 const reader=file.stream().pipeThrough(new TextDecoderStream()).getReader();let pending='';
 try{while(true){const {done,value}=await reader.read();if(done)break;pending+=value;let newline;while((newline=pending.indexOf('\n'))>=0){const line=pending.slice(0,newline).trim();pending=pending.slice(newline+1);if(line)yield JSON.parse(line);}if(pending.length>1000000)throw Error('Native source row exceeds 1 MB');}if(pending.trim())yield JSON.parse(pending);}finally{reader.releaseLock();}
}
const iqReference=f=>[f.name,f.size,f.lastModified].join(':');
async function iqChunkRows(records,save){let batch=[],ordinal=0;for await(const row of records){batch.push(row);if(batch.length===50){await save(batch,ordinal++);batch=[];}}if(batch.length)await save(batch,ordinal);}
function iqExecutorPanel(e){
 if(!e)return '';
 const rows=e.source_counts||[],sum=(kind,states)=>rows.filter(r=>(!kind||r.kind===kind)&&(!states||states.includes(r.state))).reduce((n,r)=>n+Number(r.n),0);
 return `<section class="panel"><h2>Source acquisition</h2><p>${esc(nice(e.phase))} · ${esc(e.full_scope)} · Last worker checkpoint: ${esc(dateLabel(e.worker_tick))}</p>${ivCards([['Locations discovered',e.discovered_locations],['Locations processed',sum('LOCATION',['DONE','SKIPPED'])],['Location review',sum('LOCATION',['REVIEW','UNAVAILABLE'])],['Locations pending',sum('LOCATION',['QUEUED','RETRY','LEASED','ACQUIRED','WAITING'])],['Physical Businesses',e.physical_businesses],['Menus processed',sum('MENU_ROOT',['DONE'])+sum('MENU_CATEGORY',['DONE'])],['Acquisition attempts',e.requests?.count||0],['AI tokens',e.ai_tokens]])}<p>Network requests and canonical writes run as separate saved checkpoints. Routine Verification remains separate from BURP intervention. Source restrictions retain an explicit unavailable outcome.</p><a href="#ingestion-v02/campaign/${esc(e.campaign)}">Open acquisition campaign</a>${user.role==='ADMIN'&&e.phase==='DISCOVERY'?'<button data-executor-action="preflight">Start bounded preflight</button>':''}${user.role==='ADMIN'&&e.phase==='PREFLIGHT'?'<button data-executor-action="validate">Validate preflight</button><button data-executor-action="release">Release validated full universe</button>':''}<details><summary>Source progress and accounting</summary><table><thead><tr><th>Source</th><th>State</th><th>Resources</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(nice(r.kind))}</td><td>${esc(nice(r.state))}</td><td>${esc(r.n)}</td></tr>`).join('')}</tbody></table><p>Transferred bytes: ${esc(e.requests?.bytes||0)} · Canonical server milliseconds: ${esc(Math.round(e.canonical_ms||0))}. Total infrastructure cost: unavailable.</p></details></section>`;
}
function iqBindExecutor(e,reload){
 for(const button of document.querySelectorAll('[data-executor-action]'))button.onclick=async()=>{try{const result=await api('/api/ingestion/executor/'+button.dataset.executorAction,{run:e.run.id,operation_id:crypto.randomUUID()});toast(result.passed===false?'Preflight needs attention':result.passed?'Preflight passed':'Checkpoint saved',result.passed===false);await reload();}catch(error){toast(error.message,true);}};
}
// The monitor replaces this to place the page beneath itself.
let iqShow=html=>shell('Ingestion',html);
async function iqHome(id){
 const runs=await api(iqURL+'runs');const chosen=id||runs.items.find(r=>r.state!=='COMPLETED')?.id||runs.items[0]?.id;
 const run=chosen?await api(iqURL+'run?'+new URLSearchParams({id:chosen})):null;
 const initialBrand=run?.kind==='INITIAL_US'&&run?.source?.initial_brand_path===true;
 const initialStatus=initialBrand?await window.FeediaHosted.rpc('fd_initial_brand_status',{run_id:chosen}).catch(()=>null):null;
 const executor=run?.source?.profile?await api('/api/ingestion/executor/run?'+new URLSearchParams({id:chosen})):null;
 const counts=run?.counts||{},total=Object.values(counts).reduce((a,b)=>a+b,0);
 iqShow(`<div class="heading"><div><h1>Ingestion</h1><p>Brand source acquisition and Foursquare release updates</p></div><button id="iq-refresh">Refresh</button></div>
 <p><a href="#ingestion-brand-index">Browse Foursquare Brand queue</a> · <a href="#ingestion-queue/import/INITIAL_US">Ingest FSQ Update</a> · <a href="#ingestion-queue/import/FSQ_UPDATE">Process FSQ Update</a> · <a href="#ingestion-v02/brands">Brand readiness</a></p>
 ${iqExecutorPanel(executor)}
 ${run?`<section class="panel"><h2>${run.kind==='INITIAL_US'?'Initial U.S. Ingestion':'FSQ Update'}</h2><p>${esc(run.release)} · ${badge(run.state)}</p>${ivCards([['Candidates',total],['Processed',counts.DONE||0],['Queued',counts.QUEUED||0],['Processing',counts.LEASED||0],['Waiting on incidents',counts.WAITING||0],['Data review',counts.REVIEW||0],['BURPs',run.burps],['Known spend',ivMoney(run.known_spend_microusd)]])}
 ${initialStatus?`<p>Initial Brand workflow: <strong>${esc(nice(initialStatus.stage))}</strong>${initialStatus.reason?' · '+esc(nice(initialStatus.reason)):''}${initialStatus.source_run?` · <a href="#ingestion-queue/run/${esc(initialStatus.source_run)}">View source acquisition</a>`:''}</p>`:''}
 ${user.role==='ADMIN'&&initialStatus&&(['WITNESSES','FSQ','PROBING','PROBE_RETRY','SOURCE'].includes(initialStatus.stage)||initialStatus.can_resume_after_review)?`<button id="iq-initial-control">${initialStatus.can_resume_after_review?'Retry after review':initialStatus.paused||['FSQ_PAUSED','SOURCE_PAUSED'].includes(initialStatus.reason)?'Resume initial Brand ingestion':'Pause initial Brand ingestion'}</button>`:''}
 ${user.role==='ADMIN'&&!initialStatus&&['READY','PAUSED','RUNNING'].includes(run.state)?`<button id="iq-control">${initialBrand&&run.state==='READY'?'Start initial Brand ingestion':run.state==='RUNNING'?'Pause':'Start / Resume'}</button>`:''}<p>Saved workers continue when this browser closes. Unknown spend remains unavailable.</p></section>
 <section class="panel"><h2>Currently Processing</h2>${executor?'<p>Current source progress is shown above. Candidate counts describe destinations that have reached canonical processing.</p>':run.groups.map(g=>`<p>${esc(g.grouping.replace(/^brand:/,''))}: ${g.processed}/${g.locations} processed</p>`).join('')||'<p>No groups queued.</p>'}</section>
 <section class="panel"><h2>Needs Attention</h2>${run.incidents.map(i=>`<article><h3>${esc(i.scope)}</h3><p>${esc(nice(i.signature))} · ${i.waiting} waiting · ${i.state==='FIX_AVAILABLE'?'Fix validated':'Needs engineering'}</p>${i.state==='FIX_AVAILABLE'&&user.role==='ADMIN'?`<button data-iq-resume="${esc(i.id)}">Resume affected candidates</button>`:''}</article>`).join('')||'<p>No systemic incidents.</p>'}</section>
 <details class="panel"><summary>Source and queue details</summary><p>Excluded non-target places: ${run.import.excluded}; invalid/unusable: ${run.import.invalid}; duplicate rows: ${run.import.duplicates}. Known Brand candidates: ${run.known_brand_candidates}; known Brands: ${run.known_brands}.</p><p>Largest established Brands first, then high-leverage suspected groups, smaller Brands and independents. Suspected groups do not authorize shared Brand enrichment.</p><pre>${esc(JSON.stringify(run.source,null,2))}</pre></details>`:'<section class="panel">No source universe has been imported. Building a queue does not create canonical Businesses.</section>'}
 <section class="panel"><h2>Recent Runs</h2>${runs.items.map(r=>`<p><a href="#ingestion-queue/run/${esc(r.id)}">${r.kind==='INITIAL_US'?'Initial U.S. Ingestion':'FSQ Update'} · ${esc(r.release)}</a> ${badge(r.state)}</p>`).join('')||'<p>No runs.</p>'}</section>
 <details class="panel"><summary>Advanced / Technical Details</summary><p><a href="#ingestion-v02/campaigns">Previous campaign records</a> · <a href="#ingestion-v02/advanced">Targeted tools</a> · <a href="#ingestion-v02/automation">Previous staged-file settings</a></p><p>Parquet and authenticated Iceberg source import use the engineering feeder. Brand rules, adapters, memory promotion and incident fix validation remain engineering operations.</p></details>`);
 iqBindExecutor(executor,()=>iqHome(chosen));
 document.querySelector('#iq-refresh').onclick=()=>iqHome(chosen);
 document.querySelector('#iq-control')?.addEventListener('click',async()=>{try{if(initialBrand&&run.state==='READY')await window.FeediaHosted.rpc('fd_initial_brand_start',{run_id:run.id});else await iqPost(run.state==='RUNNING'?'pause':'start',{run:run.id});await iqHome(run.id);}catch(e){toast(e.message,true);}});
 document.querySelector('#iq-initial-control')?.addEventListener('click',async()=>{try{const requested_action=initialStatus.can_resume_after_review||initialStatus.paused||['FSQ_PAUSED','SOURCE_PAUSED'].includes(initialStatus.reason)?'resume':'pause';await window.FeediaHosted.rpc('fd_initial_brand_control',{run_id:run.id,requested_action});await iqHome(run.id);}catch(e){toast(e.message,true);}});
 for(const button of document.querySelectorAll('[data-iq-resume]'))button.onclick=async()=>{try{await iqPost('resume-incident',{id:button.dataset.iqResume});await iqHome(run.id);}catch(e){toast(e.message,true);}};
}
async function iqImport(kind){
 shell('Ingestion',`<a href="#Ingestion">Ingestion</a><h1>${kind==='INITIAL_US'?'Ingest FSQ Update':'Process FSQ Update'}</h1><section class="panel"><p>Import a new Foursquare release using native source files. The Brand index is staged separately; preparing this queue does not start processing. No manually transformed candidates are required. This browser imports NDJSON/JSONL; the engineering feeder also streams Parquet and the authenticated Iceberg catalog.</p><form id="iq-import" class="account-form"><label class="stack">FSQ release / export version<input name="release" required maxlength="200"></label><label class="stack">Native Categories file<input id="iq-categories" type="file" accept=".ndjson,.jsonl" required></label><label class="stack">Native U.S. Places files<input id="iq-places" type="file" accept=".ndjson,.jsonl" multiple required></label>${kind==='FSQ_UPDATE'?'<label class="stack">Native Delta files<input id="iq-deltas" type="file" accept=".ndjson,.jsonl" multiple required></label>':''}<button>Import source and prepare queue</button><p id="iq-status" role="status"></p></form><p>After an interruption, reselect the same files and release. Saved chunks are replay-safe. Processing begins only after queue preparation and Start / Resume.</p></section>`);
 ivForm('iq-import',async values=>{
  const category=document.querySelector('#iq-categories').files[0],places=[...document.querySelector('#iq-places').files],deltas=kind==='FSQ_UPDATE'?[...document.querySelector('#iq-deltas').files]:[];
  const status=document.querySelector('#iq-status');
  const source={catalog:'FSQ OS native export',files:[category,...places,...deltas].map(f=>({name:f.name,size:f.size,last_modified:f.lastModified}))};
  const {id:run}=await iqPost('create',{kind,release:values.release,source});status.textContent='Importing source into saved run '+run;
  const existing=await api(iqURL+'run?'+new URLSearchParams({id:run}));if(existing.state!=='IMPORTING'){location.hash='ingestion-queue/run/'+run;return;}
  await iqChunkRows(iqNativeRows(category),records=>iqPost('categories',{run,records}));
  const save=(file)=>(records,ordinal)=>{status.textContent='Saving '+file.name+' · chunk '+ordinal;return iqPost('import',{run,reference:iqReference(file)+':'+ordinal,records});};
  if(kind==='INITIAL_US'){
   for(const file of places)await iqChunkRows(iqNativeRows(file),save(file));
  }else{
   // Disk-backed native Places lookup for Delta hydration; never enumerate the population in UI.
   const name='incredible-fsq-hydration-'+crypto.randomUUID();
   const db=await new Promise((resolve,reject)=>{const req=indexedDB.open(name,1);req.onupgradeneeded=()=>req.result.createObjectStore('places',{keyPath:'fsq_place_id'});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
   try{
    for(const file of places)await iqChunkRows(iqNativeRows(file),records=>new Promise((resolve,reject)=>{const tx=db.transaction('places','readwrite');for(const row of records)tx.objectStore('places').put(row);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);}));
    for(const file of deltas){
     async function* hydrated(){for await(const event of iqNativeRows(file)){if(['add','update'].includes(event.action)){const row=await new Promise((resolve,reject)=>{const req=db.transaction('places').objectStore('places').get(event.fsq_place_id);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});if(!row)throw Error('Delta needs matching native Places row: '+event.fsq_place_id);yield {...row,action:event.action};}else yield event;}}
     await iqChunkRows(hydrated(),save(file));
    }
   }finally{db.close();indexedDB.deleteDatabase(name);}
  }
  await iqPost('finalize',{run});location.hash='ingestion-queue/run/'+run;
 });
}
const iqPreviousRoute=route;
managerPage=()=>iqHome();
route=async function(){const raw=decodeURIComponent(location.hash.slice(1));if(!raw.startsWith('ingestion-queue/'))return iqPreviousRoute();try{const [,view,id]=raw.split('/');if(view==='run')return await iqHome(id);if(view==='import'&&['INITIAL_US','FSQ_UPDATE'].includes(id))return await iqImport(id);throw Error('Unknown ingestion page');}catch(e){showError(e);}};
window.removeEventListener('hashchange',iqPreviousRoute);
window.addEventListener('hashchange',route);
const iqBrandDiagnostics=ivBrands;
ivBrands=async function(id){await iqBrandDiagnostics(id);const form=document.querySelector('#iv-profile');if(form){const section=form.closest('section'),details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Engineering profile activation';details.className='panel';section.before(details);details.append(summary,section);}};

/* Ingestion status monitor. Reads fd_ingestion_monitor; every change goes
   through fd_brand_queue or fd_initial_brand_control. The earlier Ingestion
   page is kept whole underneath, in #iq-previous. */
const monSteps=[
 ['loading','Loading','Collecting records from each source'],
 ['normalizing','Normalizing addresses','Parsing street, unit, city and postcode'],
 ['geocoding','Geocoding','Resolving each address to a point'],
 ['grouping','Grouping','Deciding which records are the same place'],
 ['promoting','Promoting','Writing the stores, then preparing their addresses'],
 ['burping','Burping','Raising questions for review'],
 ['cleanup','Cleanup','Releasing the workspace']];
const monPasses=['LOADING_NAMES','LOADING_FSQ','LOADING_ATP','LOADING_OSM'];
const mon={tab:null,picked:null,data:null,hits:null,term:'',show:5,timer:0,tick:0,seq:0,busy:false,skew:0,at:0,error:'',set:false,view:'set',draft:null,past:null,pastRun:'',pastWith:''};
const monNum=n=>Number(n||0).toLocaleString('en-US');
const monNow=()=>Date.now()+mon.skew;
function monTime(seconds){
 const s=Math.max(0,Math.round(seconds)),m=Math.floor(s/60),h=Math.floor(m/60);
 return s<60?s+'s':m<60?m+'m':h<48?h+'h '+(m%60)+'m':Math.floor(h/24)+' days';
}
const monAgo=at=>at?monTime((monNow()-Date.parse(at))/1000)+' ago':'';
const monClock=at=>at?new Date(at).toLocaleString([],{...(monNow()-Date.parse(at)>72e6?{month:'short',day:'numeric'}:{}),hour:'numeric',minute:'2-digit'}):'';
const monRecords=run=>Object.values(run.counts||{}).reduce((a,b)=>a+Number(b),0);
const monWorked=(run,step)=>Number(run.step_times?.[step]?.seconds||0)+(run.step===step&&run.step_since?(monNow()-Date.parse(run.step_since))/1000:0);
const monTotal=run=>Object.keys(run.step_times||{}).filter(k=>k!=='waiting').reduce((n,k)=>n+monWorked(run,k),0);
// From finished runs only. Nothing is shown until there is one to measure.
const monEstimate=(run,step)=>{const pace=mon.data.pace?.[step],n=monRecords(run);return pace&&n?pace*n:null;};

// One brand loads its records at a time, and one groups at a time.
function monWaiting(run){
 if(run.state!=='running')return null;
 const others=mon.data.runs.filter(r=>r.id!==run.id&&r.state==='running');
 if(run.step==='waiting')return others.find(r=>['grouping','promoting','burping','cleanup'].includes(r.step))||null;
 if(run.stage==='IMPORTING'&&!run.reason)return others.find(r=>monPasses.includes(r.reason))||null;
 return null;
}
const monStatus=run=>monWaiting(run)?'waiting':run.state;
const monChips={running:'Running',waiting:'Waiting',pausing:'Pausing',paused:'Paused',parked:'Parked',returned:'Queued',queued:'Queued',done:'Finished'};
const monStepName=step=>(monSteps.find(s=>s[0]===(step==='waiting'?'grouping':step))||[])[1]||'Loading';

const monReasons=[
 [/^NO_PROGRESS/,'NO_PROGRESS','No progress for an hour','The brand website stopped moving, so the run was parked.','Check that the website opens, then restart.'],
 [/^PROBE_(REQUEST_FAILED|DID_NOT_CONCLUDE)/,'SITE_UNREACHABLE','Could not reach the website','It did not answer in three tries.','Check that the website opens, then restart.'],
 [/^PROBE_REQUIRES_REVIEW/,'PROBE_REVIEW','The website needs a look','Its pages were found but could not be set up for loading.','Restart to try again.'],
 [/^PREFLIGHT_NOT_PASSED/,'TRIAL_FAILED','The trial stores did not pass','A few stores are read first. Not enough of them could be read, so the rest of the website was not started.','Restart to try them again.'],
 [/^LOCATOR_INCOMPLETE/,'STORE_FINDER','The store finder did not finish','The brand\'s own store finder returned errors.','Restart to continue where it stopped.'],
 [/^CENSUS_NO_PROGRESS/,'GEOCODING','Geocoding did not finish','The address service gave no result in five tries. Addresses already placed are kept.','Restart to continue with the rest.'],
 [/^INITIAL_IDENTITY_REVIEW/,'BRAND_REVIEW','The brand needs review','Its records could not be tied to one brand.','Review the brand, then restart.'],
 [/^NEW_ADDRESSES_NOT_READY/,'ADDRESSES','The new stores’ addresses were not prepared','Every store is written, but some addresses were still not ready after 10 minutes. Burping has not started.','Restart to check them again. If it stops here again, it needs a fix.'],
 [/^INITIATOR_INACTIVE/,'ADMIN_INACTIVE','The administrator is no longer active','A run belongs to the administrator who started it.','Reactivate that account, then restart.'],
 [/^No Foursquare records/,'NO_RECORDS','No Foursquare records match this brand','Nothing in the Foursquare data uses this name or its aliases.','Check the brand name and aliases, then restart.'],
 [/statement timeout/,'STAGE_TIMEOUT','The step took too long','It passed the time limit and was stopped.','Restart to run the step again.'],
 [/^LIFECYCLE_SQLSTATE/,'RUN_FAILED','The step failed three times','The database refused the step three times in a row.','Restart to try again. If it parks again, it needs a fix.']];

// Why a store page could not be read, in words. The structured-data reader says the most.
const monWhy={RELIABLE_STORE_ID_MISSING:'The pages have no store number we recognize.',EXPLICIT_BRAND_RELATIONSHIP_MISSING:'The pages don’t name the brand in a way we recognize.',LOCATION_SCHEMA_CHANGED:'The store details are not where we look for them.',LOCATION_MULTIPLE_NODES:'Each page lists more than one store.',LOCATION_JSONLD_MALFORMED:'The store details on the pages are broken.',LOCATION_PAGE_EMPTY:'The pages came back empty.',LOCATION_INCOMPLETE:'The addresses on the pages are incomplete.',NOT_US:'The pages we tried are not in the US.'};
function monUnread(run){
 const u=run.unread;if(!u)return 'The brand’s store pages were found, but none could be read.';
 return 'Found '+monNum(u.count)+' store pages on '+u.host+' and tried '+monNum((u.pages||[]).length)+'. None could be read. '+(monWhy[u.why?.jsonld_location_page]||'')+' Going on without them leaves out the brand’s own list.';
}
function monAlert(run){
 const status=monStatus(run),at=monStepName(run.step),kept=' Its workspace is untouched.';
 if(status==='parked'){
  if(run.reason==='STORE_PAGES_UNREADABLE')return {tone:'red',icon:'!',code:'STORE_PAGES',title:'Its store pages can’t be read yet',body:monUnread(run)+kept,action:'Wait for a fix and restart to read them again, or go on without them.',since:'since '+monClock(run.updated_at)};
  const known=monReasons.find(r=>r[0].test(run.reason||'')),detail=/^NO_PROGRESS:(.+)/.exec(run.reason||'')?.[1];
  const [,code,title,body,action]=known||[,'RUN_FAILED','Stopped during '+at.toLowerCase(),'The step reported: '+(run.reason||'no reason was recorded'),'Restart to run the step again.'];
  return {tone:/NO_PROGRESS|UNREACHABLE/.test(code)?'amber':'red',icon:'!',code:detail?code+' · '+detail:code,title,body:body+kept,action,since:'since '+monClock(run.updated_at)};
 }
 if(status==='returned')return {tone:'idle',icon:'○',title:'Back in the queue',body:'It continues where it stopped, in '+at.toLowerCase()+', when its turn comes.'};
 if(status==='done')return {tone:'plain',icon:'✓',title:'Finished',body:'Its businesses are live. See the Brands page for the results.'};
 if(status==='paused')return {tone:'info',icon:'⏸',title:mon.data.ingesting||monLive().some(r=>r.state==='pausing')?'Paused':'Everything is paused',body:'It continues from the same place when you resume.'+kept};
 if(status==='pausing')return {tone:'info',icon:'⋯',title:'Pausing',body:'It stops at the next safe point. During grouping or promoting that can take a few minutes.'};
 const other=monWaiting(run);
 if(other)return {tone:'info',icon:'⋯',title:'Waiting for '+other.name,body:'Only one brand does this step at a time. Waiting does not count toward being parked.'};
 if(run.reason==='NO_PROGRESS_WARNING'){
  const from=run.last_progress_at||run.updated_at;
  return {tone:'amber',icon:'!',code:'NO_PROGRESS',title:'No progress for '+monTime((monNow()-Date.parse(from))/1000),body:'The brand website has stopped moving. It may have stopped answering.',action:'Nothing to do yet. It parks if nothing moves for 60 minutes.',since:'since '+monClock(from)};
 }
 if(run.stage==='LOCATOR'&&run.reason==='FINDER_WAITING')return {tone:'info',icon:'●',title:'The store finder isn’t answering',body:'It is asked again after a few minutes, up to half an hour. If it stays down, the run goes on without it and the brand log says how far it got.'};
 if(run.stage==='PROBE_RETRY')return {tone:'info',icon:'●',title:'Trying the website again',body:'It did not answer the last try. It parks after three.'};
 const estimate=monEstimate(run,run.step),worked=monWorked(run,run.step);
 if(estimate&&worked>120&&worked>estimate*1.5)return {tone:'info',icon:'●',code:'OVER_ESTIMATE',title:'Running longer than expected',body:at+' has taken '+monTime(worked)+'. Past runs suggest about '+monTime(estimate)+'. It is still moving.'};
 return {tone:'plain',icon:'✓',title:'Running normally',body:'Nothing is stalled. The scheduler last checked '+monAgo(mon.data.checked)+'.'};
}

function monSources(run){
 const c=run.counts||{},stage=run.state==='parked'||run.state==='returned'?run.resume_stage:run.stage,importing=stage==='IMPORTING';
 const loaded=run.step!=='loading'||run.state==='done',pass=monPasses.indexOf(run.reason),stopped=run.state==='parked'||run.state==='returned';
 const rows=[['Foursquare','FSQ',1],['AllThePlaces','ATP',2],['OpenStreetMap','OSM',3]].map(([name,key,at])=>{
  if(!importing||loaded||(stopped?c[key]:pass>at))return {name,state:'done',pct:100,meta:monNum(c[key])+' records'};
  return pass===at?{name,state:'live',pct:50,meta:'loading'}:{name,state:'wait',pct:0,meta:stopped?'not loaded':'waiting'};
 });
 const skipped={NO_WEBSITE:'skipped · no website',TURNED_OFF:'skipped · test mode',BLOCKED:'skipped · site blocks us',NO_STORE_PAGES:'skipped · no store pages',UNREADABLE:'skipped · store pages can’t be read'}[run.website_skipped],w=run.website,name='Brand website';
 let site;
 if(skipped)site={state:'skip',pct:0,meta:skipped};
 else if(loaded)site={state:'done',pct:100,meta:c.BRAND?monNum(c.BRAND)+' records':w?monNum(w.done)+' pages':'done'};
 else if(importing)site={state:'wait',pct:0,meta:run.offline?'skipped · test mode':'waiting'};
 else if(stage==='LOCATOR')site={state:'live',pct:97,meta:'checking the store finder'};
 else if(!w)site={state:'live',pct:4,meta:'finding store pages'};
 else{
  const all=w.done+w.left,ready=w.listed&&all>0,left=w.left*Number(w.interval_ms||0)/1000;
  site={state:'live',pct:ready?Math.max(4,Math.round(w.done/all*100)):4,
   meta:!ready?'reading the store list':w.phase==='PREFLIGHT'?'trying a few stores first':monNum(w.done)+' of '+monNum(all)+(monStatus(run)==='running'&&left>=60?' · at least '+monTime(left)+' left':'')};
 }
 return [...rows,{name,...site}];
}

// Promoting has two parts. Burping starts once both are done.
function monPromote(run){
 const p=run.promote,stopped=['parked','returned'].includes(run.state);if(!p||!p.all)return null;
 const ready=p.all-Math.min(p.all,p.addresses_left),wrote=p.written>=p.all,part=(name,n,live)=>({name,state:n>=p.all&&live?'done':live?'live':'wait',pct:live?Math.round(n/p.all*100):0,meta:!live?(stopped?'not started':'waiting'):monNum(n)+' of '+monNum(p.all)});
 return [part('Stores',p.written,true),part('Addresses',ready,wrote)];
}
const monParts=rows=>`<div class="mon-sources">${rows.map(r=>`<div class="mon-source ${r.state}"><span class="mon-source-name">${esc(r.name)}</span><span class="mon-track"><span style="width:${r.pct}%"></span></span><span class="mon-source-meta">${esc(r.meta)}</span></div>`).join('')}</div>`;

function monStages(run){
 const status=run?monStatus(run):'queued',done=status==='done',step=run?.step==='waiting'?'grouping':run?.step,cur=done?99:monSteps.findIndex(s=>s[0]===step);
 return monSteps.map(([key,name,detail],i)=>{
  const state=i<cur?'done':i===cur?'live':'pending',estimate=run?monEstimate(run,key):null;let meta='Not started',kids='';
  if(run){
   const worked=monWorked(run,key);
   if(state==='done')meta=worked?'Done · '+monTime(worked):'Done';
   else if(state==='pending')meta=cur<0?'Not started':'Waiting'+(estimate?' · ~'+monTime(estimate):'');
   else if(status==='waiting')meta='Waiting its turn';
   else if(status==='parked'||status==='returned')meta='Stopped here';
   else if(status==='paused')meta='Paused';
   else meta=monTime(worked)+(estimate&&estimate>worked?' · ~'+monTime(estimate-worked)+' left':' so far');
   if(state==='live'&&key==='loading'&&run.reason==='LOADING_NAMES')detail='Checking what else this brand is called';
   if(key==='loading'&&cur>=0){
    const rows=monSources(run);
    if(state==='live'&&!['parked','returned','paused','waiting'].includes(status))meta=rows.filter(r=>['done','skip'].includes(r.state)).length+' of 4 sources · '+meta;
    kids=monParts(rows);
   }
   const parts=key==='promoting'&&state!=='pending'&&monPromote(run);
   if(parts){
    kids=monParts(parts);
    if(state==='live'&&!['parked','returned','paused','waiting'].includes(status))meta='Part '+(parts[0].state==='done'?2:1)+' of 2 · '+meta;
   }
  }
  return `<li class="mon-stage ${state}${state==='live'&&status==='waiting'?' held':''}"${state==='live'?' aria-current="step"':''}><div class="mon-stage-row"><span class="mon-stage-num">${i+1}</span><div class="mon-stage-text"><strong>${esc(name)}</strong><span>${esc(detail)}</span></div><span class="mon-stage-meta">${esc(meta)}</span></div>${kids}</li>`;
 }).join('');
}

const monButton=(act,label,kind='',extra='')=>`<button type="button" class="mon-btn ${kind}" data-do="${esc(act)}" ${extra}>${label}</button>`;
const monParked=()=>mon.data.runs.filter(r=>r.state==='parked');
const monLive=()=>mon.data.runs.filter(r=>['running','paused','pausing'].includes(r.state));

const monBrands=n=>monNum(n)+(n===1?' brand':' brands');
// How many brands the next press of the queue button runs. Nothing means all of them.
const monCount=()=>mon.data.count?Math.min(mon.data.count,mon.data.queued):0;
const monList=names=>names.length>1?names.slice(0,-1).join(', ')+' and '+names[names.length-1]:names[0]||'';
const monSite=()=>mon.data.offline?'Test mode: no brand website is visited.':'Normal mode: brand websites are visited.';

function monSettings(){
 const d=mon.data,typed=mon.draft??String(d.count||''),n=Number(typed)||0,first=d.queue.slice(0,n).map(q=>q.name);
 const chip=(act,label,on)=>`<button type="button" class="mon-pick ${on?'sel':''}" data-do="${act}" aria-pressed="${on}">${label}</button>`,row=(label,html)=>`<div class="mon-set-row"><span class="mon-set-lab">${label}</span><div>${html}</div></div>`;
 return row('Mode',`<div class="mon-seg" role="group" aria-label="Mode">${[['false','Normal'],['true','Test (offline)']].map(([v,label])=>`<button type="button" class="${String(!!d.offline)===v?'sel'+(d.offline?' test':''):''}" data-do="set:offline:${v}" aria-pressed="${String(!!d.offline)===v}">${label}</button>`).join('')}</div>
  <p>${d.offline?'No brand website is visited, whatever starts the brand. Everything else works the same: stores and burps are really created.':'Each brand’s own website is read too.'}</p><div class="mon-uses">${['Foursquare','All the Places','OpenStreetMap','Census','Brand website'].map(x=>`<span class="${d.offline&&x==='Brand website'?'no':''}">${x}</span>`).join('')}</div>`)
 +row('How many brands',`<div class="mon-picks"><input id="mon-count" type="text" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="How many brands" placeholder="All" value="${esc(typed)}">${[1,3,5].map(v=>chip('set:count:'+v,v,n===v)).join('')}${chip('set:count:','All '+monNum(d.queued),!n)}</div>
  <p>${!n?'Runs until the queue is empty or you turn it off.':n>=d.queued?'Runs everything in the queue, then the queue turns itself off.':n<=5&&first.length===n?'Starts '+esc(monList(first))+', then the queue turns itself off.':'Starts the first '+monBrands(n)+', then the queue turns itself off.'}${d.on&&n?' The queue is on, so a new number counts from now.':''}</p>`)
 +row('At the same time',`<div class="mon-picks">${[1,2,3,4,5].map(v=>chip('set:slots:'+v,v,d.slots===v)).join('')}</div><p>How many brands run side by side. This was the Slots menu.</p>`)
 +row('If one gets stuck',`<label class="mon-check"><input type="checkbox" id="mon-halt" ${d.halt?'checked':''}>Stop the queue as soon as any brand parks</label><p>${d.halt?'Brands already running still finish.':'The queue keeps going until five brands are parked.'}</p>`);
}
const monKinds=[['same','Same store?'],['open','Open or closed?'],['addr','Right address?'],['brand','Right brand?'],['real','Real store?'],['gone','Probably gone, not created'],['call','Right phone or pin?'],['name','Right name?'],['website','Right website?'],['other','Something else']];
const monDay=r=>new Date(r.started_at).toLocaleString([],{month:'short',day:'numeric',...(r.finished_at?{hour:'numeric',minute:'2-digit'}:{})});
// One run beside an earlier one. A null count means the question didn't exist yet.
function monCompare(now,then){
 const add=(b,...keys)=>keys.every(k=>b[k]===null)?null:keys.reduce((t,k)=>t+(b[k]||0),0),val=(r,k)=>!r?undefined:k==='call'?add(r.burps,'phone','pin'):r.burps[k]===null?null:r.burps[k]||0,sum=r=>r&&Object.entries(r.burps).reduce((t,[k,v])=>t+(k==='unlisted'?0:v||0),0);
 const line=(label,a,b,cls='')=>({label,cls,now:a===null?'not asked':monNum(a),then:b===undefined?'':b===null?'not asked':monNum(b),change:b===undefined||a===null?'':b===null?'new':a===b?'same':(a>b?'+':'−')+monNum(Math.abs(a-b))});
 return [{head:'Stores'},...[['open','Active'],['closed','Closed'],['rejected','Rejected'],['all','All stores']].map(([k,label])=>line(label,now.stores[k]||0,then&&(then.stores[k]||0),k==='all'?'total':'')),
  {head:'Burps'},...monKinds.filter(([k])=>val(now,k)||val(then,k)).map(([k,label])=>line(label,val(now,k),val(then,k))),line('All burps',sum(now),sum(then),'total'),
  // Parked from the start, so they never count as burps to work on.
  ...(val(now,'unlisted')||val(then,'unlisted')?[line('Not listed, parked',val(now,'unlisted'),val(then,'unlisted'))]:[])];
}
function monPast(){
 const all=mon.past;if(!all)return '<p class="mon-none">Loading…</p>';if(!all.length)return '<p class="mon-none">No run has finished yet.</p>';
 const now=all.find(r=>r.run===mon.pastRun)||all[0],older=all.filter(r=>r.name===now.name&&r.run!==now.run),then=older.find(r=>r.run===mon.pastWith)||older.find(r=>r.started_at<now.started_at)||older[0];
 const pick=(id,label,rows,on,text)=>`<select id="${id}" aria-label="${label}">${rows.map(r=>`<option value="${esc(r.run)}" ${r===on?'selected':''}>${esc(text(r))}</option>`).join('')}</select>`;
 return `<div class="mon-past-head">${pick('mon-past-run','Run',all,now,r=>r.name+', '+monDay(r))}${now.offline?'<span class="mon-mode test">Test</span>':''}<span>${now.seconds?'took '+monTime(now.seconds>90?Math.round(now.seconds/60)*60:now.seconds)+(then?', ':''):''}${then?'compared with':'nothing earlier to compare with'}</span>${then?pick('mon-past-with','Compared with',older,then,monDay):''}</div>
 <table class="mon-past"><thead><tr><th scope="col">Result</th>${then?`<th scope="col">${esc(monDay(then))}</th>`:''}<th scope="col">${esc(monDay(now))}</th>${then?'<th scope="col">Change</th>':''}</tr></thead><tbody>${monCompare(now,then).map(r=>r.head?`<tr class="head"><th scope="rowgroup" colspan="${then?4:2}">${r.head}</th></tr>`:`<tr class="${r.cls}"><th scope="row">${r.label}</th>${then?`<td>${r.then}</td>`:''}<td>${r.now}</td>${then?`<td>${r.change}</td>`:''}</tr>`).join('')}</tbody></table>
 <p class="mon-set-foot">Totals are saved within a minute of a run finishing.</p>`;
}
function monPanel(){
 const el=document.getElementById('mon-set');if(!el)return;const show=mon.set&&mon.data.admin;if(el.hidden===show)el.hidden=!show;if(!show)return;
 monPut('mon-set',`<div class="mon-set-head"><div><strong>Run settings</strong><p>Changes save by themselves and apply to brands started from now on.</p></div>${monButton('panel','Close','quiet small')}</div>
 <div class="mon-set-tabs" role="tablist">${[['set','Settings'],['past','Past runs']].map(([k,label])=>`<button type="button" role="tab" aria-selected="${mon.view===k}" data-do="view:${k}">${label}</button>`).join('')}</div>${mon.view==='past'?monPast():monSettings()}`);
}
async function monLoadPast(){
 try{mon.past=await window.FeediaHosted.rpc('fd_ingestion_monitor',{request:{past:true}});}catch(e){mon.past=mon.past||[];toast(e.message,true);}
 monPanel();
}

function monSystem(){
 const d=mon.data,live=monLive().length,parked=monParked().length,free=Math.max(0,d.slots-live),late=d.checked&&monNow()-Date.parse(d.checked)>180000;
 const pausing=!d.ingesting&&monLive().some(r=>r.state==='pausing');
 const next=d.queue.slice(0,Math.min(free,d.left??free)).map(q=>q.name),started=d.total?d.total-d.left:0;
 let s;
 if(late)s={tone:'red',icon:'!',title:'Scheduler not answering',note:'It should check in every minute. It last did '+monAgo(d.checked)+', so runs are not moving.'};
 else if(pausing)s={tone:'info',icon:'⋯',title:'Pausing',note:'Each brand stops at its next stopping point, which may take a few minutes.'};
 else if(!d.ingesting)s={tone:'info',icon:'⏸',title:'Paused',note:'Everything is held and nothing new starts until you resume. Workspaces are untouched.'};
 else if(d.on&&parked>=d.park_limit)s={tone:'red',icon:'■',title:'Not starting new brands',note:'Five runs are parked, which is the limit. Restart one or send it back to the queue to continue.'};
 else if(!d.on)s={tone:'plain',icon:'○',title:'Queue is off',note:(d.note?d.note+' ':'')+(live?(live>1?'The current brands finish':monLive()[0].name+' finishes')+'. Nothing else starts by itself.':(d.note?'':'Nothing starts by itself. ')+'▶ on a queued brand runs only that brand.')};
 else if(!live&&!d.queued)s={tone:'plain',icon:'✓',title:'Queue is empty',note:'There is nothing left to run. Add a brand to start it.'};
 else s={tone:'green',icon:'▶',title:'Ingesting',note:(free&&next.length?next.join(' and ')+(next.length>1?' start':' starts')+' within a minute.':d.total?'':d.queued?'The next brand starts as soon as a slot frees up.':'Nothing else is waiting.')+(d.total?(started?' '+started+' of '+d.total+' started.':'')+' The queue turns itself off after '+(d.total===1?'this one.':'brand '+d.total+'.'):live?' Turning the queue off lets the current brand'+(live>1?'s':'')+' finish.':'')};
 const buttons=!d.admin?'':pausing?monButton('','⋯ Pausing','solid','disabled'):!d.ingesting?monButton('resume_all','▶ Resume all','accent')
  :(d.on?monButton('off','Turn queue off','quiet'):monButton('on',monCount()?'▶ Run '+monBrands(monCount()):'▶ Turn queue on','accent'))+(live||d.on?monButton('pause_all','⏸ Pause all','solid'):'');
 const test=d.offline?'<div class="mon-test"><strong>TEST MODE</strong><span>No brand website is visited. Foursquare, All the Places, OpenStreetMap and the Census only.</span></div>':'';
 return `${test}<div class="mon-system ${s.tone}${test?' under':''}"><span class="mon-icon">${s.icon}</span><div class="mon-system-text"><strong>${esc(s.title)}</strong><span class="mon-code">${live} of ${d.slots} slots · ${monNum(d.queued)} queued · ${parked} parked</span></div><p>${esc(s.note.trim())}</p><div class="mon-actions">${d.admin?`<button type="button" class="mon-btn quiet ${mon.set?'open':''}" data-do="panel" aria-expanded="${mon.set}" aria-controls="mon-set">Run settings <span class="mon-mode ${d.offline?'test':''}">${d.offline?'Test':'Normal'}</span></button>`:''}${buttons}<span class="mon-live" title="This page updates itself while it is on screen"></span>${monButton('refresh','Refresh','quiet')}</div></div>`;
}
// Counted every second, outside the parts that are redrawn, so it shows the page is live.
function monFresh(){
 const el=document.querySelector('#mon-system .mon-live');if(!el||!mon.at)return;
 const s=Math.floor((Date.now()-mon.at)/1000),ago=s<2?'just now':s<60?s+' seconds ago':monTime(s)+' ago';
 el.textContent=(mon.error?'Not updating. Last updated ':'Updated ')+ago;el.classList.toggle('bad',!!mon.error);
}
// Why Play can't be used right now, or nothing when it can.
function monNoPlay(){
 const d=mon.data;
 return !d.ingesting?'Everything is paused':monParked().length>=d.park_limit?'Five runs are parked, which is the limit':monLive().length>=d.slots?(d.slots>1?'All '+d.slots+' slots are':'The only slot is')+' in use':'';
}

// What the left side shows: the brand picked, or the one most worth seeing.
function monSelected(){
 const d=mon.data,p=mon.picked;
 if(p?.run){const run=d.runs.find(r=>r.id===p.run);if(run)return {run};}
 if(p?.key){
  const run=d.runs.find(r=>r.brand_key===p.key&&r.state!=='done');if(run)return {run};
  const q=d.queue.find(x=>x.brand_key===p.key);if(q)return {queued:q};
  if(p.item)return {queued:p.item};
 }
 const run=monLive()[0]||monParked()[0];if(run)return {run};
 return d.queue[0]?{queued:d.queue[0]}:{};
}
function monRunPanel(){
 const {run,queued}=monSelected(),admin=mon.data.admin;
 if(!run&&!queued)return '<div class="mon-empty">No brand is running, parked or queued.</div>';
 const status=run?monStatus(run):'queued',name=run?run.name:queued.name;let line,records,buttons='',alert;
 if(run){
  const n=monRecords(run),worked=monTotal(run);
  line=status==='parked'?'Stopped after '+monTime(worked)+' of work':status==='returned'?'Continues in '+monStepName(run.step).toLowerCase():status==='done'?'Took '+monTime(worked):monTime(worked)+' of work so far';
  records=n?monNum(n)+' records staged':run.estimated_locations?'~'+monNum(run.estimated_locations)+' records expected':'';
  alert=monAlert(run);
  if(admin)buttons=status==='parked'?monButton('return:'+run.id,'Send to queue','quiet')+(run.reason==='STORE_PAGES_UNREADABLE'?monButton('without:'+run.id,'Go on without them','quiet'):'')+monButton('resume:'+run.id,'↻ Restart','danger')
   :status==='pausing'?monButton('','⋯ Pausing','solid','disabled'):status==='paused'&&mon.data.ingesting?monButton('resume:'+run.id,'▶ Resume','accent')
   :status==='running'||status==='waiting'?monButton('pause:'+run.id,'⏸ Pause','solid'):status==='returned'&&run.brand_key?monButton('top:'+run.brand_key,'▶ Run next','accent'):'';
 }else{
  line='Position '+monNum(queued.position)+' in the queue';records=queued.estimated_locations?'~'+monNum(queued.estimated_locations)+' records expected':'';
  alert={tone:'idle',icon:'○',title:'Not started',body:'Nothing has been loaded for this brand yet.'};
  if(admin)buttons=(queued.position>1?monButton('top:'+queued.brand_key,'▶ Run next','accent'):'')+monButton('skip:'+queued.brand_key,'Skip','quiet');
 }
 const cur=run?monSteps.findIndex(s=>s[0]===(run.step==='waiting'?'grouping':run.step)):-1;
 return `<div class="mon-run-head"><span class="mon-dot ${status}"></span><div class="mon-run-title"><h2>${esc(name)} <span class="mon-chip ${status}">${monChips[status]}</span>${run?.offline?' <span class="mon-chip test">Test</span>':''}</h2><p>${esc(line)}</p>${records?`<p class="mon-code">${esc(records)}</p>`:''}</div><div class="mon-actions">${buttons}</div></div>
 <div class="mon-alert ${alert.tone}"><span class="mon-icon">${alert.icon}</span><div><div class="mon-alert-head"><strong>${esc(alert.title)}</strong>${alert.code?`<span class="mon-code">${esc(alert.code)}</span>`:''}${alert.since?`<span class="mon-code mon-since">${esc(alert.since)}</span>`:''}</div><p>${esc(alert.body)}</p>${alert.action?`<p><strong>${esc(alert.action)}</strong></p>`:''}</div></div>
 <div class="mon-stages"><div class="mon-stages-head"><h3>Stage</h3><span>${status==='done'?'All steps finished':cur<0?'Not started':'Step '+(cur+1)+' of '+monSteps.length}</span></div><ol>${monStages(run)}</ol></div>`;
}

function monSide(){
 const d=mon.data,live=monLive(),parked=monParked(),tab=mon.tab||(parked.length?'parked':'queue'),sel=monSelected(),admin=d.admin,stop=monNoPlay();
 const tabs=[['queue','Queue',d.queued],['parked','Parked',parked.length],['skipped','Skipped',d.skipped_count]];
 const begun=d.on&&d.total?d.total-d.left:0,plan=d.on?d.total?d.left:null:monCount()||null,of=d.on?d.total:monCount();
 const tag=i=>plan===null?i===0?'Next':'':i>=plan?'':of>1?(begun+i+1)+' of '+of:'Next';
 const est=(n,what='records')=>n?'~'+monNum(n)+' '+what:'size not known';
 const runRow=r=>{const s=monStatus(r);return `<button type="button" class="mon-row ${sel.run?.id===r.id?'picked':''}" data-do="pick:${esc(r.id)}"><span class="mon-row-top"><span class="mon-dot ${s}"></span><strong>${esc(r.name)}</strong><span class="mon-chip ${s}">${monChips[s]}</span></span><span class="mon-code">${s==='waiting'?'Waiting for '+esc(monWaiting(r).name):esc(monStepName(r.step))+' · '+monTime(monTotal(r))}</span></button>`;};
 let note,body;
 if(tab==='queue'){
  note=`${live.length} of ${d.slots} slots in use · ${monNum(d.queued)} waiting, largest first`;
  body=`<div class="mon-group"><span>Running now</span></div>${live.map(runRow).join('')||'<p class="mon-none">No brand is running.</p>'}<div class="mon-group"><span>Queued</span></div>
  ${d.queue.map((q,i)=>`<div class="mon-row ${sel.queued?.brand_key===q.brand_key?'picked':''}"><span class="mon-row-top"><span class="mon-pos">${q.position}</span><button type="button" class="mon-name" data-do="queued:${esc(q.brand_key)}">${esc(q.name)}</button>${tag(i)?`<span class="mon-chip next">${tag(i)}</span>`:''}</span><span class="mon-row-foot"><span class="mon-code">${esc(est(q.estimated_locations))}${q.run?' · continues':''}${q.moved?' · moved up':''}</span>${admin?`<span class="mon-row-actions">${i?`<button type="button" class="mon-small" data-do="top:${esc(q.brand_key)}" aria-label="Move ${esc(q.name)} to the top" title="Move to top">⇈</button>`:''}<button type="button" class="mon-small play" data-do="play:${esc(q.brand_key)}" ${stop?'disabled':''} aria-label="Run only ${esc(q.name)}" title="${stop?esc(stop):'Run only this brand'}">▶</button><button type="button" class="mon-small no" data-do="skip:${esc(q.brand_key)}" aria-label="Skip ${esc(q.name)}" title="Skip">✕</button></span>`:''}</span></div>`).join('')||'<p class="mon-none">The queue is empty.</p>'}
  ${d.queued>d.queue.length?`<p class="mon-none">${monNum(d.queued-d.queue.length)} more below · <button type="button" class="mon-link" data-do="more">show more</button></p>`:''}`;
 }else if(tab==='parked'){
  note=`${parked.length} of ${d.park_limit} parked · ${parked.length>=d.park_limit?'the limit is reached, so no new brand starts':'new brands stop starting when the fifth parks'}`;
  body=parked.map(r=>{const a=monAlert(r);return `<div class="mon-row ${sel.run?.id===r.id?'picked':''}"><span class="mon-row-top"><span class="mon-dot ${a.tone}"></span><button type="button" class="mon-name" data-do="pick:${esc(r.id)}">${esc(r.name)}</button></span><span class="mon-row-foot"><span class="mon-code">${esc(a.title)}<br>${a.title.startsWith('Stopped')?'':'in '+esc(monStepName(r.step).toLowerCase())+' · '}${monAgo(r.updated_at)}</span>${admin?monButton('return:'+r.id,'Send to queue','quiet small'):''}</span></div>`;}).join('')||'<p class="mon-none">Nothing is parked.</p>';
 }else{
  note='Held out of the queue until you return them';
  body=d.skipped.map(s=>`<div class="mon-row"><span class="mon-row-top"><strong>${esc(s.name||s.brand_key)}</strong></span><span class="mon-row-foot"><span class="mon-code">${s.note?esc(s.note)+'<br>':''}${esc(est(s.estimated_locations,'locations'))} · ${monAgo(s.updated_at)}</span>${admin?monButton('add:'+s.brand_key,'Return to queue','quiet small'):''}</span></div>`).join('')||'<p class="mon-none">Nothing is skipped.</p>';
 }
 return `<div class="mon-tabs" role="tablist">${tabs.map(([k,label,n])=>`<button type="button" role="tab" aria-selected="${k===tab}" data-do="tab:${k}">${label} <span>${monNum(n)}</span></button>`).join('')}</div><p class="mon-note ${tab==='parked'&&parked.length?'warn':''}">${esc(note)}</p>${body}`;
}
function monHits(){
 if(!mon.term)return '';
 if(!mon.hits)return '<p class="mon-none">Searching…</p>';
 if(!mon.hits.length)return '<p class="mon-none">No brand matches that.</p>';
 return `<div class="mon-hits">${mon.hits.map(h=>{
  const [where,act,label]=h.parked?['Parked','pick:'+h.run,'View']:h.status==='running'?['Running now','pick:'+h.run,'View']:h.status==='queued'?['Queue position '+h.position,'found:'+h.brand_key,'View']
   :h.status==='skip'?['Skipped','add:'+h.brand_key,'Return']:[h.status==='ingested'?'Finished before':'Not queued','add:'+h.brand_key,h.status==='ingested'?'Run again':'Add'];
  return `<div><span><strong>${esc(h.name||h.brand_key)}</strong><span class="mon-code">${esc(where)}</span></span>${label==='View'||mon.data?.admin?monButton(act,label,'quiet small'):''}</div>`;}).join('')}</div>`;
}

// Only what changed is replaced, and the button in use keeps its focus.
function monPut(id,html){
 const el=document.getElementById(id);if(!el||el.dataset.html===html)return;
 const key=el.contains(document.activeElement)?document.activeElement.dataset.do||document.activeElement.id:null;
 el.innerHTML=html;el.dataset.html=html;
 if(key){const to=[...el.querySelectorAll('[data-do],[id]')].find(x=>(x.dataset.do||x.id)===key);to?.focus();if(to?.id==='mon-count')to.setSelectionRange(to.value.length,to.value.length);}
}
function monRender(){
 monPut('mon-error',mon.error?`<div class="mon-alert red"><span class="mon-icon">!</span><div><strong>The monitor could not update</strong><p>${esc(mon.error)}</p></div></div>`:'');
 if(!mon.data)return;
 monPut('mon-system',monSystem());monFresh();monPut('mon-run',monRunPanel());
 monPut('mon-side',monSide());if(!/^mon-past-/.test(document.activeElement?.id||''))monPanel();
 monPut('mon-hits',monHits());
}
async function monLoad(){
 clearTimeout(mon.timer);const seq=++mon.seq;
 if(!document.getElementById('ingestion-monitor'))return;
 try{
  const data=await window.FeediaHosted.rpc('fd_ingestion_monitor',{request:{show:mon.show,run:mon.picked?.run||null}});
  if(seq!==mon.seq)return;
  mon.data=data;mon.at=Date.now();mon.skew=Date.parse(data.now)-Date.now();mon.error='';
 }catch(e){if(seq!==mon.seq)return;mon.error=e.message;}
 monRender();
 if(!document.hidden)mon.timer=setTimeout(monLoad,mon.data&&monLive().length?5000:20000);
}
async function monSearch(){
 const term=mon.term;if(!term){mon.hits=null;monPut('mon-hits','');return;}
 try{const hits=await window.FeediaHosted.rpc('fd_ingestion_monitor',{request:{search:term}});if(term===mon.term)mon.hits=hits;}
 catch(e){if(term===mon.term){mon.hits=[];toast(e.message,true);}}
 monPut('mon-hits',monHits());
}
const monQueue=(action,rest={})=>window.FeediaHosted.rpc('fd_brand_queue',{request:{action,...rest}});
const monControl=(run_id,requested_action)=>window.FeediaHosted.rpc('fd_initial_brand_control',{run_id,requested_action});
async function monAct(raw){
 const [act,...rest]=raw.split(':'),id=rest.join(':'),d=mon.data;
 if(act==='tab'){mon.tab=id;return monRender();}
 if(act==='pick'){mon.picked={run:id};mon.tab=d.runs.find(r=>r.id===id)?.state==='parked'?'parked':mon.tab;return d.runs.some(r=>r.id===id)?monRender():monLoad();}
 if(act==='queued'||act==='found'){mon.picked={key:id,item:(act==='found'?mon.hits:d.queue).find(q=>q.brand_key===id)};return monRender();}
 if(act==='refresh')return monLoad();
 if(act==='panel'){mon.set=!mon.set;mon.draft=null;monRender();if(mon.set&&mon.view==='past')monLoadPast();if(!mon.set)document.querySelector('#mon-system [data-do="panel"]')?.focus();return;}
 if(act==='view'){mon.view=id;monRender();return id==='past'?monLoadPast():undefined;}
 if(act==='more'){mon.show+=25;return monLoad();}
 const jobs={
  on:[()=>monQueue('on'),'The queue is on.'],off:[()=>monQueue('off'),'The queue is off. Current runs will finish.'],
  pause_all:[()=>monQueue('pause_all'),'Pausing.'],resume_all:[()=>monQueue('resume_all'),'Running again.'],
  pause:[()=>monControl(id,'pause'),'Pausing.'],resume:[()=>monControl(id,'resume'),'Running again.'],without:[()=>monControl(id,'without_site'),'Going on without its store pages.'],
  return:[()=>monQueue('return',{run:id}),'Sent back to the queue.'],top:[()=>monQueue('top',{brand_key:id}),'Moved to the top.'],
  play:[()=>monQueue('play',{brand_key:id}),'Started. Loading begins within a minute.'],
  skip:[()=>monQueue('skip',{brand_key:id}),'Skipped.'],add:[()=>monQueue('add',{brand_key:id}),'Added to the queue.'],
  set:[()=>monQueue('settings',{[rest[0]]:rest[0]==='count'?rest[1]:JSON.parse(rest[1])}),{offline:rest[1]==='true'?'Test mode is on. No brand website is visited.':'Normal mode is on. Brand websites are visited.',
   count:rest[1]?'The queue runs '+monBrands(Number(rest[1]))+', then turns itself off.':'The queue runs every brand.',slots:'Up to '+monBrands(Number(rest[1]))+' at the same time.',halt:rest[1]==='true'?'The queue stops when a brand parks.':'The queue keeps going until five brands park.'}[rest[0]]]};
 if(!jobs[act]||mon.busy)return;
 if(act==='on'){
  const n=monCount(),names=d.queue.slice(0,n||Math.max(0,d.slots-monLive().length)).map(q=>q.name),some=names.length>3?names.slice(0,3).join(', ')+' and '+(n-3)+' more':monList(names);
  if(!confirm(n?'Run '+monBrands(n)+'?\n\n'+some+', then the queue turns itself off. '+monSite()
   :'Turn the queue on?\n\n'+(names.length?some+' will start within a minute':'The next brand starts when a slot frees up')+', and the rest follow until the queue is empty. '+monSite()+'\n\nTurning it off later lets the brands already running finish.'))return;
 }
 const who=(d.runs.find(r=>r.id===id)||[...d.queue,...(mon.hits||[])].find(q=>q.brand_key===id))?.name;
 if(act==='play'&&!confirm('Run only '+who+'?\n\nIt starts within a minute. '+(d.on?'The queue stays on, so other brands follow.':'The queue stays off, so nothing starts after it.')+'\n\n'+(d.offline?'Test mode: its website won’t be visited.':'Normal mode: its website will be visited.')))return;
 mon.busy=true;
 try{await jobs[act][0]();toast((who?who+': ':'')+jobs[act][1]);if(['skip','add'].includes(act)&&mon.picked?.key===id)mon.picked=null;if(act==='play')mon.picked={key:id};if(act==='set')mon.draft=null;}catch(e){toast(e.message,true);}finally{mon.busy=false;}
 await monLoad();if(mon.term)await monSearch();
}
function monMount(){
 const root=document.getElementById('ingestion-monitor');let wait;
 root.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b&&!b.disabled&&b.dataset.do)monAct(b.dataset.do);});
 let typing;
 root.addEventListener('change',e=>{const t=e.target;if(t.id==='mon-halt')monAct('set:halt:'+t.checked);if(t.id==='mon-past-run'){mon.pastRun=t.value;mon.pastWith='';monPanel();}if(t.id==='mon-past-with'){mon.pastWith=t.value;monPanel();}});
 // Saved once typing stops. An empty box means all brands.
 root.addEventListener('input',e=>{if(e.target.id!=='mon-count')return;mon.draft=e.target.value.replace(/\D/g,'').replace(/^0+/,'');monPanel();clearTimeout(typing);typing=setTimeout(function save(){if(mon.draft===null)return;if(mon.busy)return void(typing=setTimeout(save,300));if(mon.draft===String(mon.data.count||'')){mon.draft=null;return;}monAct('set:count:'+mon.draft);},800);});
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&mon.set&&e.target.closest('#mon-set'))monAct('panel');});
 root.querySelector('#mon-search').addEventListener('input',e=>{mon.term=e.target.value.trim();mon.hits=null;monPut('mon-hits',monHits());clearTimeout(wait);wait=setTimeout(monSearch,200);});
 clearInterval(mon.tick);mon.tick=setInterval(monFresh,1000);
 mon.term='';mon.hits=null;mon.tab=mon.want?.tab||null;mon.picked=mon.want?.key?{key:mon.want.key,item:mon.want.item}:null;mon.want=null;mon.show=5;mon.set=false;mon.draft=null;monRender();return monLoad();
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&document.getElementById('ingestion-monitor'))monLoad();});
const monPage=`<div id="ingestion-monitor"><div class="mon-top"><div id="mon-system"><div class="mon-system plain"><p>Loading…</p><div class="mon-actions">${monButton('refresh','Refresh','quiet')}</div></div></div><div id="mon-set" role="dialog" aria-label="Run settings" hidden></div></div>
 <div id="mon-error"></div>
 <div class="mon-columns"><section class="mon-panel" id="mon-run" aria-label="Selected brand"></section><section class="mon-panel" aria-label="Queue"><div id="mon-side"></div><div class="mon-find"><label for="mon-search">Find or add a brand</label><input id="mon-search" type="text" autocomplete="off" placeholder="Start typing a brand"><div id="mon-hits"></div></div></section></div></div>
 <div class="mon-divider"><span>Previous ingestion page</span></div><div id="iq-previous"><p class="muted">Loading…</p></div>`;
iqShow=html=>{
 if(location.hash.startsWith('#ingestion-queue/'))return shell('Ingestion',html);
 const previous=document.getElementById('iq-previous');if(!previous)throw Error('Left the Ingestion page');
 previous.innerHTML=html;
 if(mon.data&&!mon.data.ingesting)previous.querySelectorAll('[data-executor-action]').forEach(b=>b.disabled=true);
};
managerPage=async()=>{
 shell('Ingestion',monPage);const previous=document.getElementById('iq-previous');monMount();
 try{await iqHome();}catch(e){if(previous.isConnected)previous.innerHTML=`<p class="error">${esc(e.message)}</p>`;}
};

/* The Brands pages: a board of every brand, and one console per brand.
   Reads fd_brand_*; every change goes through fd_brand_maintain, which logs it. */
const brFacts=['Website','Locator','API','Phone','Contact','Menu','Nutrition','Allergens','Ingredients','Recipes'];
const brLevels=['CRITICAL','HIGH','MEDIUM','LOW'],brStatus={active:'Active',unknown:'Unknown',closed:'Closed',rejected:'Rejected'};
const brSources=[['FSQ','Foursquare'],['ATP','AllThePlaces'],['OSM','OpenStreetMap'],['BRAND','The brand’s own website']];
const brCategories=['Ingestion','Burps','Admin edits','Brand changes','Documents','Notes'],brTypes=['Menu','Nutrition','Allergens','Ingredients','Recipes'];
const brFields=[['name','Name'],['phone','Phone'],['website','Website'],['locator_url','Locator address'],['api_leads','API address'],['notes','Notes']];
const brAsks=[['phone','Find the phone number'],['pin','Confirm the map pin'],['website','Confirm the website'],['hours','Confirm the hours']];
const brRpc=(name,request)=>window.FeediaHosted.rpc(name,request===undefined?{}:{request});
const brTel=p=>{const d=String(p||'').replace(/\D/g,'').replace(/^1(?=\d{10}$)/,'');return d.length===10?`(${d.slice(0,3)}) ${d.slice(3,6)}-${d.slice(6)}`:String(p||'');};
const brShort=u=>String(u).replace(/^https?:\/\/(www\.)?/,'').replace(/[#?].*$/,'').replace(/\/$/,'');
const brDay=at=>at?new Date(at).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'';
const brLink=u=>/^https?:\/\//i.test(u||'')?`<a class="br-v" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(brShort(u))}</a>`:`<span class="br-v">${esc(u)}</span>`;
const brValue=(v,link)=>v?link?brLink(v):`<span class="br-v">${esc(v)}</span>`:'<span class="br-v br-no">Missing</span>';
// A message behind an open window would not be seen, so it goes in the window.
const brSay=e=>{const p=document.querySelector('#br-window[open] .br-problem');if(p){p.textContent=e.message;p.hidden=false;sessionNote(e.message,true);}else toast(e.message,true);};
function brWait(fn,ms){let t;return ()=>{clearTimeout(t);t=setTimeout(fn,ms);};}

// Board ---------------------------------------------------------------------
const board={q:'',sort:'businesses',dir:'desc',missing:null,data:null,items:[],seq:0};
function boardStats(d){
 return [['Brands',d.brands,d.complete+' with every light green'],['Businesses',d.businesses,'active'],['Burps',d.burps,monNum(d.urgent)+' high priority'],['Tasks',d.tasks,'waiting on the community'],
  ['Food data',monNum(d.food)+' of '+monNum(d.brands),'have menu, nutrition and allergens'],['Waiting to ingest',d.queued,'brands in the queue']]
  .map(([label,n,note])=>`<div class="br-stat"><span>${label}</span><b>${typeof n==='string'?n:monNum(n)}</b><span>${note}</span></div>`).join('');
}
function boardHead(d){
 const sort=(key,label,cls='',sub='')=>`<th scope="col" class="${cls}"><button type="button" data-do="sort:${key}">${label}${board.sort===key?board.dir==='desc'?' ↓':' ↑':''}<br><small>${sub}</small></button></th>`;
 return sort('name','Brand')+sort('businesses','Businesses','n','active')+sort('burps','Burps','n','open')+sort('tasks','Tasks','n','open')
  +brFacts.map((f,i)=>`<th scope="col" class="c${i%5?'':' edge'}"><button type="button" class="${board.missing===i?'on':''}" data-do="missing:${i}" title="Show only brands missing ${f.toLowerCase()}">${f}<br><small>${d.missing[i]?monNum(d.missing[i])+' missing':'all in'}</small></button></th>`).join('')
  +sort('ingested','Last ingested','n edge');
}
const brLed=(state,label)=>`<span class="br-led ${state===1?'g':state===2?'a':''}" role="img" aria-label="${esc(label)}" title="${esc(label)}"></span>`;
const brLight=(i,v)=>brFacts[i]+(v===1?': have it':v===2?': a file is kept, but not read yet':': don’t have it yet');
const boardRow=b=>`<tr><th scope="row"><a href="#brand/${encodeURIComponent(b.id)}">${esc(b.name)}</a></th><td class="n">${monNum(b.businesses)}</td>
 <td class="n"><button type="button" class="br-num" data-do="burps:${esc(b.id)}">${monNum(b.burps)}</button></td><td class="n"><button type="button" class="br-num" data-do="tasks:${esc(b.id)}">${monNum(b.tasks)}</button></td>
 ${b.lights.map((v,i)=>`<td class="c${i%5?'':' edge'}">${brLed(v,brLight(i,v))}</td>`).join('')}<td class="n edge">${esc(b.ingested?brDay(b.ingested):'Not yet')}</td></tr>`;
function boardRender(){
 const d=board.data,m=board.missing;
 monPut('br-stats',boardStats(d));monPut('br-head',boardHead(d));
 monPut('br-hint',m===null?'Click a light’s column to see only the brands missing it':`Showing the ${monNum(d.total)} missing ${brFacts[m].toLowerCase()} <button type="button" class="br-btn small" data-do="missing:${m}">Show all brands</button>`);
 monPut('br-rows',board.items.map(boardRow).join('')||'<tr><td colspan="15" class="br-none">No brands match.</td></tr>');
 monPut('br-more',board.items.length<d.total?`<button type="button" class="br-btn" data-do="more">Show more of the ${monNum(d.total)} brands</button>`:'');
}
async function boardLoad(more){
 const seq=++board.seq,d=await brRpc('fd_brand_board',{q:board.q,sort:board.sort,dir:board.dir,missing:board.missing,offset:more?board.items.length:0});
 if(seq!==board.seq||!document.getElementById('br-board'))return;
 board.data=d;board.items=more?[...board.items,...d.items]:d.items;boardRender();
}
const brOpenBurps=(brand,priority)=>{filters={status:'ACTIVE',brand,...(priority?{priority}:{}),limit:50,offset:0};location.hash='Cases';};
const brOpenTasks=(brand,type)=>ovCases({brand},{kind:type?'task-'+type:''})();
async function brandsBoard(){
 shell('Brands',`<div id="br-board" class="br"><section class="br-strip" id="br-stats" aria-label="Totals"></section><section class="br-card"><div class="br-bar"><input id="br-find" class="br-f" type="search" aria-label="Find a brand or alias" placeholder="Find a brand or alias" value="${esc(board.q)}"><span class="br-key">${brLed(1,'')} Have it ${brLed(0,'')} Don’t have it yet</span><span class="br-soft" id="br-hint">Loading…</span><span class="br-soft br-right">Counts update every 5 minutes</span></div><div class="br-scroll"><table class="br-t br-boardt"><thead><tr id="br-head"></tr></thead><tbody id="br-rows"></tbody></table></div><div id="br-more" class="br-more"></div></section></div>`);
 const root=document.getElementById('br-board'),find=brWait(()=>boardLoad().catch(brSay),180);
 root.querySelector('#br-find').oninput=e=>{board.q=e.target.value.trim();find();};
 root.onclick=e=>{
  const b=e.target.closest('[data-do]');if(!b)return;const [act,...rest]=b.dataset.do.split(':'),id=rest.join(':');
  if(act==='burps')return brOpenBurps(id);if(act==='tasks')return brOpenTasks(id);
  if(act==='sort'){board.dir=board.sort===id?board.dir==='desc'?'asc':'desc':id==='name'?'asc':'desc';board.sort=id;}
  if(act==='missing')board.missing=board.missing===Number(id)?null:Number(id);
  boardLoad(act==='more').catch(brSay);
 };
 await boardLoad();
}

// Console -------------------------------------------------------------------
let br=null,brNeed='',brFind=null; // The filter, or the one store, another page asked for
const brAdmin=()=>user.role==='ADMIN';
const brChange=(action,value)=>brRpc('fd_brand_maintain',{action,brand:br.d.id,value});
// 100% and 0% only when they are exactly true.
const brPct=(n,of)=>!n||!of?0:n>=of?100:Math.min(99,Math.max(1,Math.round(n/of*100)));
function brStrip(){
 const d=br.d,c=d.counts,stores=c.open,L=d.lights,clip='<svg width="14" height="15" viewBox="0 0 28 30" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="22" height="21" rx="4"/><path d="M10 6V4.5a4 4 0 0 1 8 0V6M9 16.500l4 4 7-7.500"/></svg>';
 const tile=(name,state,act,tip,val,task)=>{const n=task?c.tasks[task]||0:0;return `<span class="br-lt"><button type="button" class="br-li" data-do="${act}" title="${esc(tip)}"><span class="br-led ${state===1?'g':state===2?'a':''}"></span><span>${name}</span><span class="br-val">${val||''}</span></button>${n?`<button type="button" class="br-clip" data-do="tasks:${task}" title="Open the ${monNum(n)} ${esc(name.toLowerCase())} tasks">${clip}${monNum(n)}</button>`:''}</span>`;};
 const part=(name,n,need,task)=>{const p=brPct(n,stores);return tile(name,p===100?1:p||n?2:0,need,need==='need:task'?'Show stores with a task':'Show stores missing this',p+'%',task);};
 const foods=['menu','nutrition','allergens','ingredients','recipes'];
 const group=(name,items)=>`<div class="br-lights" style="--n:${items.length}"><span>${name}</span>${items.join('')}</div>`;
 return `<div class="br-total"><b>${monNum(stores)}</b><span>active businesses</span><span>${monNum(c.closed)} closed, ${monNum(c.rejected)} rejected</span></div>
 <div class="br-burps"><span>Burps</span><div>${brLevels.map(p=>`<button type="button" class="br-lv ${c.burps[p]?p:'zero'}" data-do="burps:${p}" title="Open the ${p.toLowerCase()} burps"><b>${monNum(c.burps[p])}</b>${nice(p)}</button>`).join('')}</div></div>
 <div class="br-panel">${group('Brand',[0,1,2,3,4].map(i=>tile(brFacts[i],L[i],i===4?'tab:contacts':'record',brLight(i,L[i]))))}
 ${group('Food',foods.map((k,i)=>tile(brFacts[i+5],L[i+5],'documents',brLight(i+5,L[i+5]),c[k]?monNum(c[k]):'',k==='recipes'?null:k)))}
 ${group('Stores',[part('Pins',c.pins,'need:task','pin'),part('Phones',c.phones,'need:phone','phone'),part('Websites',c.websites,'need:web','website'),part('Hours',c.hours,'need:hours','hours')])}</div>`;
}
function brRecord(){
 const d=br.d,e=br.edit,main=d.contacts.find(c=>c.is_primary),fixed=(k,v)=>`<div><span class="br-k">${k}</span>${brValue(v)}</div>`;
 const cells=brFields.map(([k,label])=>`<div><label class="br-k" ${e?`for="br-e-${k}"`:''}>${label}</label>${e?`<input class="br-f" id="br-e-${k}" data-edit="${k}" value="${esc(e[k])}">`:k==='notes'?`<span class="br-v">${esc(d.notes||'None')}</span>`:brValue(k==='phone'?brTel(d[k]):d[k],['website','locator_url','api_leads'].includes(k))}</div>`);
 cells.splice(5,0,fixed('Primary contact',main?.name));cells.push(fixed('Last ingested',brDay(d.counts.ingested)));
 const n=brEdits().length;
 return `<div class="br-lock"><span>${e?'Unlocked. Nothing changes until you save.':'Locked'}</span>${!brAdmin()?'':e?`<button type="button" class="br-btn small" data-do="record-cancel">Cancel</button><button type="button" class="br-btn small dark" id="br-record-save" data-do="record-save" ${n?'':'disabled'}>${n?`Save ${n} ${n===1?'change':'changes'}`:'No changes'}</button>`:'<button type="button" class="br-btn small" data-do="record-edit">✎ Unlock to edit</button>'}</div>
 <div class="br-grid">${cells.join('')}</div><div class="br-also"><span class="br-k">Also known as</span>${d.recognized.map(a=>`<span class="br-chip name">${esc(a)}</span>`).join('')||'<span class="br-soft">No recognized names yet</span>'}<button type="button" class="br-btn small br-right" data-do="aliases">Aliases ${d.recognized.length+d.spellings.length}</button></div>`;
}
const brEdits=()=>br.edit?brFields.filter(([k])=>br.edit[k].trim()!==String(br.d[k]||'').trim()):[];
const brTabs=()=>[['log','Log',br.log?.all],['contacts','Contacts',br.d.contacts.length]].map(([k,label,n])=>`<button type="button" role="tab" aria-selected="${br.tab===k}" data-do="tab:${k}">${label}<span>${n===undefined?'':monNum(n)}</span></button>`).join('')+`<button type="button" data-do="documents">Documents<span>${br.d.documents.length}</span></button>`;
function brLogRows(){
 const g=br.log;if(!g)return '<p class="br-none">Loading…</p>';
 return g.items.map(e=>`<div class="br-entry"><span>${esc(brDay(e.at))}<br>${esc(new Date(e.at).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}))}</span><span><strong>${esc(e.summary)}</strong><br><span class="br-soft">${esc([e.category,e.actor,e.note].filter(Boolean).join(' · '))}</span></span></div>`).join('')+(g.items.length<g.total?'<div class="br-more"><button type="button" class="br-btn small" data-do="log-more">Show older</button></div>':'')||'<p class="br-none">Nothing in the log matches.</p>';
}
const brCats=()=>brCategories.map(c=>`<button type="button" class="br-tg small ${br.cats.includes(c)?'on':''}" aria-pressed="${br.cats.includes(c)}" data-do="cat:${c}">${c} ${monNum(br.log?.categories[c])}</button>`).join('');
const brContacts=()=>br.d.contacts.map(c=>`<div class="br-contact"><span><strong>${esc(c.name)}</strong> <span class="br-soft">${esc(c.role||'')}</span></span>${brAdmin()?`<span class="br-acts"><button type="button" class="br-btn small" data-do="contact-primary:${esc(c.id)}" ${c.is_primary?'disabled':''}>${c.is_primary?'★ Primary':'Make primary'}</button><button type="button" class="br-btn small" data-do="contact-remove:${esc(c.id)}">Remove</button></span>`:c.is_primary?'<span class="br-soft">★ Primary</span>':''}<span>${esc([c.email,brTel(c.phone)].filter(Boolean).join(' · '))}</span></div>`).join('')||'<p class="br-soft">No contacts yet for this brand.</p>';

function brRender(){
 if(!document.getElementById('br-console'))return;
 monPut('br-strip',brStrip());monPut('br-record',brRecord());document.getElementById('br-record').classList.toggle('open',!!br.edit);
 monPut('br-tabs',brTabs());monPut('br-cats',brCats());monPut('br-log',brLogRows());monPut('br-contacts',brContacts());
 document.getElementById('br-tab-log').hidden=br.tab!=='log';document.getElementById('br-tab-contacts').hidden=br.tab!=='contacts';
}
async function brLoadLog(more){
 const seq=++br.logSeq,next=br.to?new Date(br.to+'T00:00'):null;if(next)next.setDate(next.getDate()+1);
 const g=await brRpc('fd_brand_log',{brand:br.d.id,q:br.lq,from:br.from?new Date(br.from+'T00:00').toISOString():null,to:next?next.toISOString():null,categories:br.cats,offset:more?br.log.items.length:0});
 if(!br||seq!==br.logSeq)return;br.log=more?{...g,items:[...br.log.items,...g.items]}:g;brRender();
}
async function brReload(){const key=br.d.id,d=await window.FeediaHosted.rpc('fd_brand_console',{brand_id:key});if(!br||br.d.id!==key)return;br.d=d;brRender();brPills();await brLoadLog();}

// Stores --------------------------------------------------------------------
const brFiltered=()=>br.q||br.st||br.need;
function brPills(){
 const s=br.stores,c=br.d.counts,all={active:c.open,unknown:c.unknown,closed:c.closed,rejected:c.rejected};
 monPut('br-pills',Object.keys(brStatus).map(k=>{const n=brFiltered()?s?.statuses?.[k]||0:all[k],on=br.q?n>0:br.on.includes(k);return `<button type="button" class="br-tg ${on?'on':''}" aria-pressed="${on}" data-do="status:${k}">${brStatus[k]} ${monNum(n)}</button>`;}).join('')
  +`<span class="br-soft">${s?monNum(s.total)+(s.total===1?' match':' matches')+(br.q&&s.off?`, including ${monNum(s.off)} that aren’t active at the end`:''):'Loading…'}</span>`);
}
function brHeads(){
 const head=(k,label,cls='')=>`<th scope="col" class="${cls}"><button type="button" data-do="order:${k}">${label}${br.sort===k?br.dir==='asc'?' ↑':' ↓':''}</button></th>`;
 monPut('br-heads',head('street','Address')+head('city','City')+head('state','State')+head('zip','ZIP')+head('phone','Phone')+`<th scope="col"><span class="br-src">${brSources.map(([k,l])=>`<span title="${esc(l)}">${k}</span>`).join('')}</span></th>`+head('burps','Burps','n')+head('tasks','Tasks','n'));
}
// Any store that isn't active. The word behind it is easily cut off in a narrow column, this never is.
const brNotActive=st=>`<b class="br-x" role="img" aria-label="${brStatus[st]}" title="${brStatus[st]}">✕</b>`;
function brStoreRow(b){
 const off=b.st!=='active';
 return `<tr class="br-store${off?' dim':''}" data-store="${esc(b.id)}"><td>${off?brNotActive(b.st):''}<button type="button" class="br-row" aria-expanded="false"><i>▸</i>${esc(b.street||'No street address')}</button>${b.other_name?` <span class="br-soft">${esc(b.name)}</span>`:''}${off?` <span class="br-chip ${b.st}">${brStatus[b.st]}</span>`:''}</td><td>${esc(b.city)}</td><td>${esc(b.state)}</td><td>${esc(b.zip)}</td><td>${b.phone?esc(brTel(b.phone)):'<span class="br-no">Missing</span>'}</td>
 <td><span class="br-src">${brSources.map(([k,l])=>brLed(b.sources?.includes(k)?1:0,l+(b.sources?.includes(k)?': yes':': no'))).join('')}</span></td><td class="n">${b.burps||''}</td><td class="n">${b.tasks||''}</td></tr>`;
}
async function brStores(more){
 const seq=++br.storeSeq,have=more?br.count:0;br.loading=true;
 try{
  const s=await brRpc('fd_brand_businesses',{brand:br.d.id,q:br.q,statuses:br.on,state:br.st,need:br.need,sort:br.sort,dir:br.dir,offset:have});
  if(!br||seq!==br.storeSeq||!document.getElementById('br-stores'))return;
  const rows=document.getElementById('br-stores'),html=s.items.map(brStoreRow).join('');br.stores=s;br.count=have+s.items.length;
  if(more)rows.insertAdjacentHTML('beforeend',html);else{brMapOff();br.open=null;br.store=null;rows.innerHTML=html||'<tr><td colspan="8" class="br-none">No businesses match.</td></tr>';rows.closest('[data-scroll]').scrollTop=0;}
  brPills();brHeads();
  // Another page asked for this store: open it.
  const row=br.want&&[...rows.children].find(r=>r.dataset.store===br.want.id);br.want=null;if(row)brPick(row).catch(brSay);
 }finally{if(br&&seq===br.storeSeq)br.loading=false;}
}
const brServices=v=>Object.values(v||{}).filter(Array.isArray).flat().join(', ');
// An address in its parts. One that isn't complete can be missing any of them.
function brPlace(text){
 const p=String(text||'').replace(/\b([A-Za-z]{2}) (\d{5}(-\d{4})?)$/,'$1, $2').split(',').map(x=>x.trim()).filter(Boolean),zip=/^\d{5}(-\d{4})?$/.test(p.at(-1)||'')?p.pop():'',state=/^([A-Za-z]{2}|D\.C\.)$/.test(p.at(-1)||'')?p.pop():'';
 return {zip,state,city:p.pop()||'',street:p.join(', ')};
}
const brInput=(id,v,ph='')=>`<input class="br-f" data-fact="${id}" aria-label="${id==='zip'?'ZIP':nice(id)}" value="${esc(v||'')}" placeholder="${ph}">`;
// Editing happens in the row itself: its address and phone turn into boxes. The rest is underneath.
function brRowEdit(row,on){
 if(!on){if(row.brWas){row.innerHTML=row.brWas;row.brWas=null;row.classList.remove('edit');}return;}
 const s=br.store,at=brPlace(s.address?.text);row.brWas=row.innerHTML;row.classList.add('edit');
 row.cells[0].innerHTML=`<span class="br-incell"><button type="button" class="br-row" tabindex="-1" aria-expanded="true" aria-label="${esc(at.street||s.name)}"><i>▸</i></button>${brInput('street',at.street,'Street')}</span>`;
 [['city',at.city,'City'],['state',at.state,''],['zip',at.zip,''],['phone',brTel(s.facts.phone),'Phone']].forEach((x,i)=>{row.cells[i+1].innerHTML=brInput(...x);});
 row.querySelector('[data-fact=city]').style.minWidth=Math.min(170,Math.max(98,at.city.length*8+26))+'px';
}
const brPinText=p=>globalThis.window?.FeediaMaps?.validPin(p)?(+p.latitude).toFixed(6)+', '+(+p.longitude).toFixed(6):'';
const brMapLink=(p,cls='')=>`<a class="${cls}" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.latitude+','+p.longitude)}" target="_blank" rel="noopener noreferrer">Google Maps ↗</a>`;
// The small map in the open store.
let brMap=null;
const brMapOff=()=>{brMap?.destroy();brMap=null;};
globalThis.window?.addEventListener?.('hashchange',brMapOff);
function brThumb(){
 brMapOff();const box=document.querySelector('.br-det [data-thumb]'),p=box&&buReadPin(document.querySelector('.br-det [data-fact=pin]')?.value??brPinText(br.store?.location));if(!box)return;
 if(!p){box.innerHTML='<span>No pin yet</span>';return;}
 brMap=window.FeediaMaps.pinThumb(box,p);if(brMap.failed)box.innerHTML=`<span title="${esc(brMap.failed)}">${esc(brPinText(p))}</span>`;
}
// The window for placing a pin, on the Brands page and on a burp. Nothing is saved here: it hands the pin back through use().
// Without use it only looks around.
let pinWin=null,pinSide='street'; // pinSide: what shows beside the map, kept until the page is reloaded
const pinEl=k=>pinWin.el.querySelector(`[data-pin=${k}]`);
async function pinWindow({where,pins,was,now,use,color='#5935bb',called='purple'}){
 pinWin?.el.close();const el=document.createElement('dialog');el.className='br-win br-pinwin';el.setAttribute('aria-label','Map pin');el.style.setProperty('--pin',color);
 const w=pinWin={el,pins,was,use,now:now||was||pins[0]?.pin||{latitude:39.5,longitude:-98.35},known:!!(now||was),placer:null,wait:0},far=p=>was?window.FeediaMaps.distance(was,p.pin):null;
 el.innerHTML=`<div class="br-win-top"><h2>Map pin</h2><span class="br-soft">${esc(where)}</span><span class="br-pinside" role="group" aria-label="Beside the map"><button type="button" class="br-btn small" data-side="street">Street View</button><button type="button" class="br-btn small" data-side="aerial">Aerial</button></span><button type="button" class="br-btn small" data-pin="close" aria-label="Close">✕</button></div>
 <div class="br-pinmaps"><div data-pin="map"></div><div data-pin="view"></div></div>
 <div class="br-pinbar"><span>${use?`Drag the ${called} pin${pins.length?', or use one of these:':'.'}`:'Looking only. This pin can’t be changed from here.'}</span>${pins.map((p,i)=>`<button type="button" class="br-btn small" data-from="${i}" ${p.look?'disabled title="OpenStreetMap is only for comparing"':''}><i style="background:${p.color}">${esc(p.label)}</i>${esc(p.name)}<span class="br-soft">${far(p)===null?'':far(p)<1?'same spot':buFar(far(p))+' away'}${p.pin.closed?', closed':''}${p.look?', to compare':''}</span></button>`).join('')}</div>
 <div class="br-pinbar"><label for="br-pinat">Coordinates</label><input class="br-f" id="br-pinat" autocomplete="off" spellcheck="false"><span data-pin="say" role="status"></span><span class="br-right" data-pin="link"></span><button type="button" class="br-btn" data-pin="undo">Undo</button>${use?'<button type="button" class="br-btn dark" data-pin="use">Use this pin</button>':''}</div><p class="br-no br-problem" role="alert" hidden></p>`;
 const at=el.querySelector('#br-pinat'),typed=()=>{try{pinSet(pinTyped(),'typed');}catch(e){pinSay(e.message);}};at.onchange=typed;at.oninput=()=>pinSay('');at.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();typed();}};
 el.addEventListener('close',()=>{w.placer?.destroy();clearTimeout(w.wait);el.remove();if(pinWin===w)pinWin=null;});
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.from)return pinSet(pins[b.dataset.from].pin);
  if(b.dataset.side){pinSide=b.dataset.side;return pinLook();}
  if(b.dataset.pin==='close')el.close();if(b.dataset.pin==='undo')pinSet(was);
  if(b.dataset.pin==='use'){let p;try{p=w.known?pinTyped():null;}catch(x){return pinSay(x.message);}if(!p)return pinSay('Move the pin first.');const moved=!was||window.FeediaMaps.distance(was,p)>=1;el.close();use(moved?p:was,moved);}};
 document.body.append(el);el.showModal();w.placer=window.FeediaMaps.pinPlacer(pinEl('map'),{start:w.now,was,pins,color,move:p=>pinSet(p,'drag'),pick:i=>pins[i].look||pinSet(pins[i].pin)});pinDraw();pinLook();
 if(buKeyValue===undefined){const k=await window.FeediaHosted.rpc('fd_map_key',{request:{}}).catch(()=>null);buKeyValue=k?.key||null;}if(pinWin===w)pinLook();
}
globalThis.window?.addEventListener?.('hashchange',()=>pinWin?.el.close());
const pinSay=t=>{const p=pinWin.el.querySelector('.br-problem');p.textContent=t;p.hidden=!t;};
function pinTyped(){const p=buReadPin(pinWin.el.querySelector('#br-pinat').value);if(!p)throw Error('Enter latitude, longitude, like 40.80866, -74.06785.');return p;}
function pinSet(p,from){const w=pinWin;w.now={latitude:+p.latitude,longitude:+p.longitude};w.known=true;if(from!=='drag')w.placer?.place(p);pinDraw(from);clearTimeout(w.wait);w.wait=setTimeout(()=>pinWin===w&&pinLook(),350);}
function pinDraw(from){
 const {el,now,was,pins,placer}=pinWin,m=was?window.FeediaMaps.distance(was,now):null;if(from!=='typed')el.querySelector('#br-pinat').value=brPinText(now);pinSay('');
 pinEl('say').textContent=m===null?pinWin.known?'':'No pin yet':m<1?'Not moved':'Moved '+buFar(m);pinEl('undo').disabled=m===null||m<1;el.classList.toggle('moved',m>=1);pinEl('link').innerHTML=brMapLink(now);
 if(placer?.failed){const box=pinEl('map'),near=pins.filter(p=>window.FeediaMaps.distance(p.pin,now)<800),list=near.length?near:pins.length?pins:[{pin:was||now,label:'•',color:'#4b5563',title:'Where the pin is now'}];box.innerHTML=buSketch(list,now,true)+`<p>Simple drawing: real distances, no streets. ${esc(placer.failed)}</p>`;buSketchDrag(box.firstElementChild,list[0].pin,p=>pinSet(p,'drag'));}
}
function pinLook(){
 const p=pinWin.now,box=pinEl('view'),at=p.latitude+','+p.longitude,air=pinSide==='aerial';for(const b of pinWin.el.querySelectorAll('[data-side]')){const on=b.dataset.side===pinSide;b.classList.toggle('dark',on);b.setAttribute('aria-pressed',on);}
 if(buKeyValue===undefined||box.dataset.at===pinSide+at)return;box.dataset.at=pinSide+at;
 box.innerHTML=buKeyValue?`<iframe title="${air?'Aerial photo':'Google Street View'}" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" src="https://www.google.com/maps/embed/v1/${air?`place?key=${encodeURIComponent(buKeyValue)}&q=${encodeURIComponent(at)}&zoom=19&maptype=satellite`:`streetview?key=${encodeURIComponent(buKeyValue)}&location=${at}&source=outdoor`}"></iframe>`:`<p>Street View and aerial photos show here once the Google key is in Administration.</p>`;
}
function brPinOpen(){
 const s=br.store,v=k=>document.querySelector(`.br-store.edit [data-fact=${k}]`)?.value.trim(),field=()=>document.querySelector('.br-det [data-fact=pin]'),colors=buColors.slice(1);if(!field())return;
 return pinWindow({where:[v('street'),v('city'),[v('state'),v('zip')].filter(Boolean).join(' ')].filter(Boolean).join(', ')||s.name,was:window.FeediaMaps.validPin(s.location)?{latitude:+s.location.latitude,longitude:+s.location.longitude}:null,now:buReadPin(field().value),
  pins:(s.pins||[]).map((p,i)=>({pin:p,label:String(i+1),color:colors[i%colors.length],name:buName(p.provider),look:buLookOnly(p),title:buLookOnly(p)?'OpenStreetMap, only for comparing':`Use ${buName(p.provider)}’s pin`})),
  use:p=>{const f=field();if(!f)return;f.value=brPinText(p);brThumb();const a=document.querySelector('.br-det .br-problem.ask');if(a)a.hidden=true;}});
}
function brDetail(){
 const s=br.store,f=s.facts,e=br.storeEdit,pin=brPinText(s.location),hours=humanValue('hours',f.hours);
 const cell=(k,html,cls='')=>`<div class="${cls}"><span class="br-k">${k}</span>${html}</div>`,input=brInput,thumb=`<div class="br-thumb"><div data-thumb></div>${e?`<input type="hidden" data-fact="pin" value="${pin}"><button type="button" class="br-btn small" data-do="pin-open">✎ Edit</button>`:brMapLink(s.location,'br-btn small')}</div>`;
 const cells=e?[cell('Name',input('name',s.name,''),'f-name'),cell('Status',`<select class="br-f" data-fact="status" aria-label="Status">${brStatusOrder.map(k=>`<option value="${k}" ${k===s.status?'selected':''}>${brStatus[k]}</option>`).join('')}</select>`,'f-status'),
   cell('Website',input('website',f.website,'https://'),'f-web'),`<div class="f-serv" data-services>${servicesEditor(f.services)}</div>`,s.location?cell('Map pin',thumb,'f-pin'):'']
  :[cell('Name',brValue(s.name)),cell('Status',brValue(brStatus[s.status])),cell('Phone',brValue(brTel(f.phone))),cell('Website',brValue(f.website,true)),s.page&&s.page!==f.website?cell('Store page',brLink(s.page)):'',cell('Hours',f.hours&&hours!=='Unknown'?`<span class="br-v br-pre">${esc(hours)}</span>`:brValue('')),cell('Services',brValue(brServices(f.services))),cell('Map pin',pin?thumb:brValue(''),'f-pin')];
 const open=[...s.burps.map(b=>`<a class="br-open" href="#case/${esc(b.id)}"><span class="br-chip ${esc(b.priority)}">${b.parked?'Parked':esc(nice(b.priority))} burp</span><b>Open</b><span>${esc(b.summary)}</span></a>`),...s.tasks.map(t=>`<a class="br-open" href="#task/${esc(t.id)}"><span class="br-chip">Task</span><b>Open</b><span>${esc(brAsks.find(p=>p[0]===t.field)?.[1]||'Confirm the '+nice(t.field).toLowerCase())}</span></a>`)].join('');
 return `<div class="br-detail"><div class="br-lay${e?' edit':''}"><div class="${e?'br-edit':'br-facts'}">${cells.join('')}</div>${e?`<div class="br-week" data-hours><span class="br-k">Hours</span>${hoursEditor(f.hours)}</div>`:''}
  <div class="br-box"><span class="br-acts">${!brAdmin()?'':e?'<button type="button" class="br-btn small" data-do="store-cancel">Cancel</button><button type="button" class="br-btn small dark" data-do="store-save">Save</button>':'<button type="button" class="br-btn small" data-do="store-edit">✎ Edit</button>'}</span><p class="br-no br-problem" role="alert" hidden></p>${open}</div></div>${e?'':brMenus(s)}</div>`;
}
// The store's menus. The brand's rules give them, and what a person changes here stays that way.
const brClock=n=>(Math.floor(n/100)%12||12)+':'+String(n%100).padStart(2,'0')+(n>=1200?' PM':' AM');
function brMenuWhy(m,s){
 if(m.by==='person')return m.on?'Added by hand':'Removed by hand';const r=m.rule||{},f=s.menu_facts||{};
 if(m.on)return r.all?'Every store':r.opens_before?'By opening time':r.name?'By store name':'';
 if(s.status!=='active')return 'Only open stores get menus by themselves';if(!r.opens_before)return '';
 return f.at&&(r.not_at||[]).includes(f.at.kind)?`On ${f.at.name||{airport:'an airport',military:'a military base',campus:'a campus'}[f.at.kind]}, so not by default`:f.opens==null?'We don’t know when it opens, so not by default':`Opens at ${brClock(f.opens)}, so not by default`;
}
function brMenus(s){
 if(!s.menus?.length)return '';const n=s.menu_facts?.foods||0,twice=s.menus.reduce((t,m)=>t+(m.on?m.foods:0),0)-n,off=brAdmin()?'':'disabled';
 return `<section class="br-menus" aria-label="Menus"><h3>Menus${off||!s.menus.some(m=>m.by==='person')?'':'<button type="button" class="br-btn small" data-do="menu-rules-save">Back to the rules</button>'}</h3>${s.menus.map(m=>{const why=brMenuWhy(m,s);return `<label class="br-menu"><input type="checkbox" data-menu="${esc(m.id)}" ${m.on?'checked':''} ${off}><span><b>${esc(m.label)}</b>${why?`<small class="${m.by==='person'?'hand':''}">${esc(why)}</small>`:''}</span><em>${monNum(m.foods)} ${m.foods===1?'food':'foods'}</em></label>`;}).join('')}<p><b>${monNum(n)}</b> ${n===1?'food':'foods'} at this store${twice>0?` (${monNum(twice)} ${twice===1?'is':'are'} on more than one menu and ${twice===1?'shows':'show'} once)`:''}</p></section>`;
}
async function brMenuSave(value,focus){
 const s=br.store;await brChange('menus',{stores:[s.id],...value});const row=brStoreEl(s.id);if(!row||br.open!==s.id)return;
 await brLoadStore(row);if(focus)document.querySelector(`.br-det [data-menu="${CSS.escape(focus)}"]`)?.focus();await brLoadLog();
}
const brStatusOrder=['active','closed','unknown','rejected'];
// A saved row stays where it is, even when its new status isn't one the list is showing.
function brPatchRow(row,s,extra){
 const name=row.querySelector('.br-row'),off=s.status!=='active',n=a=>a.length||'';
 if(extra.address){const p=extra.address.split(', ');name.lastChild.textContent=p.slice(0,-3).join(', ');p.slice(-3).forEach((v,i)=>{row.cells[i+1].textContent=v;});}
 if(extra.name){name.parentElement.querySelector('.br-soft')?.remove();if(extra.name!==br.d.name)name.insertAdjacentHTML('afterend',` <span class="br-soft">${esc(extra.name)}</span>`);}
 row.classList.toggle('dim',off);row.cells[0].querySelector('.br-x')?.remove();if(off)row.cells[0].insertAdjacentHTML('afterbegin',brNotActive(s.status));name.parentElement.querySelector('.br-chip')?.remove();if(off)name.parentElement.insertAdjacentHTML('beforeend',` <span class="br-chip ${s.status}">${brStatus[s.status]}</span>`);
 row.cells[4].innerHTML=s.facts.phone?esc(brTel(s.facts.phone)):'<span class="br-no">Missing</span>';row.cells[6].textContent=n(s.burps.filter(b=>!b.parked));row.cells[7].textContent=n(s.tasks);
}
const brStoreEl=id=>[...document.querySelectorAll('#br-stores [data-store]')].find(r=>r.dataset.store===id);
// The row clicked stays where it is while another one above it closes.
function brShowStore(row){
 const box=row.closest('[data-scroll]'),top=row.getBoundingClientRect().top;
 brMapOff();box.querySelectorAll('.br-det').forEach(d=>d.remove());box.querySelectorAll('.br-store.edit').forEach(r=>brRowEdit(r));box.querySelectorAll('.br-store.on').forEach(r=>{r.classList.remove('on');r.querySelector('.br-row').setAttribute('aria-expanded','false');});
 if(br.open===row.dataset.store){row.classList.add('on');row.querySelector('.br-row').setAttribute('aria-expanded','true');row.insertAdjacentHTML('afterend',`<tr class="br-det"><td colspan="8">${br.store?brDetail():'Loading…'}</td></tr>`);if(br.storeEdit&&br.store)brRowEdit(row,true);}
 box.scrollTop+=row.getBoundingClientRect().top-top;
 const det=box.querySelector('.br-det'),over=det?det.getBoundingClientRect().bottom-box.getBoundingClientRect().bottom:0;
 if(over>0)box.scrollTop+=Math.min(over,row.getBoundingClientRect().top-box.getBoundingClientRect().top-36);
 if(br.storeEdit&&det)br.before=brReadStore(det);
 if(det)brThumb();
}
async function brLoadStore(row){const id=row.dataset.store,s=await window.FeediaHosted.rpc('fd_brand_business',{business_id:id});if(!br||br.open!==id||!row.isConnected)return;br.store=s;brShowStore(row);}
async function brPick(row){
 const id=row.dataset.store;br.storeEdit=false;br.store=null;
 if(br.open===id){br.open=null;return brShowStore(row);}
 br.open=id;await brLoadStore(row);
}
function brReadStore(det){
 const v=k=>(det.previousElementSibling.querySelector(`[data-fact="${k}"]`)||det.querySelector(`[data-fact="${k}"]`))?.value.trim();
 return {name:v('name'),status:v('status'),street:v('street'),city:v('city'),state:v('state'),zip:v('zip'),phone:v('phone'),website:v('website'),pin:v('pin'),services:readHumanInput(det.querySelector('[data-services]'),'services'),hours:readHumanInput(det.querySelector('[data-hours]'),'hours')};
}
async function brSaveStore(det,sure){
 const now=brReadStore(det),s=br.store,changes=[],extra={};
 for(const k of Object.keys(now)){
  if(JSON.stringify(now[k])===JSON.stringify(br.before[k]))continue;let value=now[k];
  if(k==='status'){extra.status=value;continue;}
  if(k==='name'){value=value.replace(/\s+/g,' ');if(!value)throw Error('The store needs a name.');extra.name=value;continue;}
  if(['street','city','state','zip'].includes(k)){
   const clean=x=>x.replace(/\s+/g,' ').replace(/^[ ,]+|[ ,]+$/g,'');extra.address=[clean(now.street),clean(now.city),clean(now.state).replace(/\./g,'').toUpperCase(),clean(now.zip)].join(', ');
   if(!/^[^,]*[^, ][^,]*(, [^,]+)*, [^,]+, [A-Z]{2}, \d{5}(-\d{4})?$/.test(extra.address))throw Error('The address needs a street, city, two-letter state and ZIP.');continue;}
  if(k==='phone'){const d=value.replace(/\D/g,'');if(d.length<7)throw Error('Enter a phone number. A known number can be changed but not blanked.');value=d.length===10||d.length===11&&d[0]==='1'?d.slice(-10):value;}
  if(k==='website'){if(!value)throw Error('Enter a website. A known one can be changed but not blanked.');if(!/^https?:\/\//i.test(value))value='https://'+value;}
  if(k==='pin'){const p=value.split(',').map(x=>x.trim()===''?NaN:Number(x));if(p.length!==2||!p.every(Number.isFinite)||Math.abs(p[0])>90||Math.abs(p[1])>180)throw Error('Enter the map pin as latitude, longitude.');value={latitude:p[0],longitude:p[1]};}
  if(k==='services'&&!Object.values(value).some(a=>a.length))throw Error('Enter at least one service.');
  if(k==='hours'&&!value.normalHours.some(d=>d.isClosed||d.intervals.length))throw Error('Enter hours for at least one day.');
  changes.push({field:k,value,...(k==='pin'?{location:s.location.id}:{})});
 }
 if(extra.status==='active'&&s.address?.full===false&&!extra.address)throw Error('An active store needs a full address: street, city, state and ZIP.');
 if(extra.address&&!changes.some(c=>c.field==='pin')&&s.location&&!sure){const p=det.querySelector('.br-problem');p.innerHTML='You changed the address but not the pin. Is the pin still right?<span><button type="button" class="br-btn small" data-do="store-save:sure">Yes, save</button><button type="button" class="br-btn small" data-do="pin-open">Check the pin</button></span>';p.classList.add('ask');p.hidden=false;p.scrollIntoView({block:'nearest'});return;}
 const saved=changes.length||Object.keys(extra).length;
 if(saved){await brChange('business_save',{business:s.id,revision:s.revision,changes,...extra});toast((extra.address?extra.address.split(', ').slice(0,-2).join(', '):[now.street,now.city].filter(Boolean).join(', ')||s.name)+' saved, and added to the brand log.');}
 br.storeEdit=false;const row=brStoreEl(s.id);if(row){await brLoadStore(row);if(saved&&br?.open===s.id)brPatchRow(row,br.store,extra);}if(saved)await brReload();
}

// Windows -------------------------------------------------------------------
function brWindow(){
 const w=document.getElementById('br-window'),d=br.d;if(!br.win){if(w.open)w.close();return;}
 const top=t=>`<div class="br-win-top"><h2>${esc(t)}</h2><button type="button" class="br-btn" data-do="close">Done</button></div><p class="br-no br-problem" role="alert" hidden></p>`,admin=brAdmin();
 if(br.win==='aliases'){
  const col=(yes,title,about,move,add)=>{const list=yes?d.recognized:d.spellings;return `<div><strong>${title} (${list.length})</strong><p class="br-soft">${about}</p>${list.map(a=>br.alias===a?`<form class="br-alias" data-form="alias-save"><input class="br-f" name="to" aria-label="Alias" value="${esc(a)}"><button class="br-btn small dark">Save</button><button type="button" class="br-btn small" data-do="alias-edit:">Cancel</button></form>`:`<div class="br-alias"><span>${esc(a)}</span>${admin?`<button type="button" class="br-btn small" data-do="alias-edit:${esc(a)}">✎ Edit</button><button type="button" class="br-btn small" data-do="alias-move:${esc(a)}">${move}</button><button type="button" class="br-btn small" data-do="alias-remove:${esc(a)}" aria-label="Delete ${esc(a)}">✕</button>`:''}</div>`).join('')}${admin?`<form class="br-add" data-form="alias-add" data-yes="${yes}"><input class="br-f" name="name" aria-label="${add}" placeholder="${add}"><button class="br-btn">Add</button></form>`:''}</div>`;};
  w.innerHTML=top('Aliases')+`<div class="br-two">${col(true,'Recognized names','Real names the brand uses. These show on the brand.','Make match-only','Add a recognized name')}${col(false,'Match only','Misspellings and one-offs. Used to find records, never shown.','Recognize','Add a spelling to match')}</div>`;
 }else{
  const L=d.lights,c=d.counts;
  w.innerHTML=top(d.name+' documents')+`<div class="br-strip br-foods">${brTypes.map((t,i)=>`<span class="br-lt"><span class="br-li"><span class="br-led ${L[i+5]===1?'g':L[i+5]===2?'a':''}"></span><span>${t}</span><span class="br-val">${c[t.toLowerCase()]?monNum(c[t.toLowerCase()]):''}</span></span></span>`).join('')}</div>
  <div class="br-scroll"><table class="br-t br-docs"><thead><tr><th scope="col">Type</th><th scope="col">Document</th><th scope="col">Added</th><th scope="col"></th></tr></thead><tbody>${brDocRows(d,admin)}</tbody></table></div>
  ${admin?`<form class="br-doc" data-form="document-add"><strong>Add a document</strong><select class="br-f" name="type" aria-label="Type"><option value="Food" selected>Any type</option>${brTypes.map(t=>`<option>${t}</option>`).join('')}</select><input class="br-f" type="file" name="file" aria-label="File" accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.csv,.xls,.xlsx,.doc,.docx" required><button type="button" class="br-btn" data-do="document-how">Paste text</button><input class="br-f" name="source" aria-label="Web address it came from" placeholder="Web address it came from"><button class="br-btn dark">Add</button>${brPasteBox('hidden')}</form>`:''}`;
 }
 if(!w.open)w.showModal();
 brFileWatch();
}
// Text copied from a page or a note. It is kept as a text file, then read like any other.
const brPasteBox=(on='',text='')=>`<label class="br-paste" ${on}><span class="br-soft">Copy everything, headings too. Blank rows and odd line breaks are fine.</span><textarea class="br-f" name="pasted" rows="10" spellcheck="false" aria-label="Pasted text" placeholder="Paste it here">${esc(text)}</textarea></label>`;
// A copied table keeps its rows and columns, and an icon says what it stands for.
function brTableText(html){
 if(!/<table/i.test(html))return '';
 const d=new DOMParser().parseFromString(html,'text/html'),out=[],block=/^(?:P|DIV|LI|UL|OL|H[1-6]|SECTION|ARTICLE|HEADER|DD|DT|BLOCKQUOTE)$/;
 const words=n=>{let s='';for(const c of n.childNodes){if(c.nodeType===3)s+=c.data.replace(/\s+/g,' ');else if(c.nodeType!==1||/^(?:SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(c.tagName))continue;else if(c.tagName==='BR')s+='\n';else if(c.tagName==='TABLE')s+='\n'+table(c)+'\n';else{const inner=c.tagName==='IMG'?'':words(c),t=inner.trim()?inner:c.getAttribute('alt')||c.getAttribute('aria-label')||c.getAttribute('title')||c.querySelector?.('title')?.textContent||'';s+=block.test(c.tagName)?'\n'+t+'\n':t;}}return s;};
 const flat=s=>s.split('\n').map(l=>l.trim()).filter(Boolean),table=t=>[...t.rows].map(r=>{const c=[...r.cells].map(x=>flat(words(x)));return c.every(l=>l.length<2)?[...r.cells].map((x,i)=>(c[i][0]||'')+'\t'.repeat(Math.max(0,Math.min(x.colSpan,50)-1))).join('\t'):c.flat().join('\n');}).join('\n');
 for(const l of words(d.body).split('\n'))out.push(l.replace(/^ +| +$/g,''));
 return out.join('\n').replace(/\n{3,}/g,'\n\n').trim();
}
if(typeof document!=='undefined')document.addEventListener?.('paste',e=>{const box=e.target;if(box?.name!=='pasted')return;const text=brTableText(e.clipboardData?.getData('text/html')||'');if(!text)return;e.preventDefault();box.setRangeText(text,box.selectionStart,box.selectionEnd,'end');});
function brPastedFile(text,type){if(text.trim().length<10)throw Error('Paste the text first.');return new File(['\ufeff'+text],'Pasted '+(type==='Food'?'text':type.toLowerCase())+'.txt',{type:'text/plain'});}
// What became of a file. Menus are only kept so far.
function brFileState(x){
 const f=x.result||{},n=v=>monNum(v||0),gaps=(f.blank||0)+(f.unsure||0),off=(f.unknown||[]).filter(u=>/Not on the menu/.test(u.why)).map(u=>u.food);
 return {WAITING:x.to_fetch?'Getting it from their website':x.pages&&!x.tries?'Being read now':x.tries?'Trying again shortly':'Waiting to be read',READING:'Being read now',OLDER:'Not used. It’s older than the copy we have',
  PROBLEM:`Nothing was saved. ${x.burp?`<a href="#case/${esc(x.burp)}">See why</a>`:esc(f.why||'')}`,
  KEPT:f.wait?'Waiting for a nutrition file, so we know the foods':'Kept, not read yet',
  SAVED:['Recipes','Ingredients'].includes(x.type)?`${n(f.saved)} ${x.type==='Recipes'?'recipes':'ingredient lists'} read, made of ${n(f.parts)} parts${f.unsure?`, ${n(f.unsure)} left Unknown`:''}${f.unplaced?`. ${n(f.unplaced)} not on our menu${off.length&&off.length<6?': '+esc(off.join(', ')):''}`:''}`:`${n(f.saved)} ${x.type==='Allergens'?'allergen lines':'foods and sizes'} read${gaps?`, ${n(gaps)} with something Unknown`:''}${f.gone?`, ${n(f.gone)} no longer listed`:''}`}[x.state]||'';
}
// While a file is being read, the window checks on it.
function brFileWatch(){clearTimeout(br.files);if(br.win!=='documents'||!br.d.documents.some(x=>['WAITING','READING'].includes(x.state)))return;const now=br;br.files=setTimeout(async()=>{if(br!==now||br.win!=='documents'||!document.getElementById('br-window')?.open)return;try{const d=await window.FeediaHosted.rpc('fd_brand_console',{brand_id:br.d.id});if(br!==now||br.win!=='documents')return;br.d=d;brRender();brPills();const t=document.querySelector('#br-window .br-docs tbody');if(t)t.innerHTML=brDocRows(d,brAdmin());brLoadLog().catch(()=>{});}catch{}brFileWatch();},3000);}
// A file with both allergens and ingredients in it is one file, with a line for each.
const brDocRows=(d,admin)=>d.documents.filter(x=>!x.with_doc).map(x=>{const half=d.documents.find(y=>y.with_doc===x.id),s=[x,half].filter(Boolean).map(brFileState).filter(Boolean).join('<br>');return `<tr><td>${x.type==='Food'?'Any type':[x,half].filter(Boolean).map(y=>esc(y.type)).join('<br>')}</td><td><strong>${esc(x.name)}</strong><br><span class="br-soft">${x.source_url?esc(brShort(x.source_url))+' · ':''}${x.bytes?monNum(Math.max(1,Math.round(x.bytes/1024)))+' KB':'found by a run'}</span>${s?`<br><span class="br-read ${esc(x.state)}">${s}</span>`:''}</td><td>${esc(brDay(x.added_at))}</td><td><span class="br-acts">${x.bytes?`<button type="button" class="br-btn small" data-do="document-open:${esc(x.id)}">Open</button>`:''}${admin?`<button type="button" class="br-btn small" data-do="document-remove:${esc(x.id)}">Remove</button>`:''}</span></td></tr>`;}).join('')||'<tr><td colspan="4" class="br-none">No documents kept yet.</td></tr>';
const brMime={pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',txt:'text/plain',csv:'text/csv',xls:'application/vnd.ms-excel',doc:'application/msword',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'};
const brFiles=()=>window.FeediaHosted.client.storage.from('brand-documents');
// Stores the file, then lets "save" record it. If that fails, the file doesn't stay behind.
async function brUpload(file,save){
 const ext=(file?.name.match(/\.([a-z0-9]+)$/i)||[])[1]?.toLowerCase();
 if(!file?.size)throw Error('Choose a file first.');if(!brMime[ext])throw Error('Use a PDF, picture, text, spreadsheet or Word file.');if(file.size>25e6)throw Error('The file is over 25 MB.');
 const object=crypto.randomUUID()+'/'+(file.name.replace(/\.[^.]*$/,'').normalize('NFKD').replace(/[^A-Za-z0-9 _.-]+/g,'').trim().slice(0,120)||'document')+'.'+ext;
 const up=await brFiles().upload(object,file,{contentType:brMime[ext]});if(up.error)throw Error(up.error.message);
 try{await save({name:file.name.slice(0,300),object,bytes:file.size});}
 catch(e){await brFiles().remove([object]);throw e;}
}
async function brAddDocument(form){
 const source=form.elements.source.value.trim();
 const file=form.elements.file.disabled?brPastedFile(form.elements.pasted.value,form.elements.type.value):form.elements.file.files[0];
 await brUpload(file,x=>brChange('document_add',{...x,type:form.elements.type.value,source_url:source&&!/^https?:\/\//i.test(source)?'https://'+source:source}));
 return file.name;
}
async function brOpenDocument(id,doc=br.d.documents.find(x=>x.id===id)){
 const tab=window.open('','_blank'),{data,error}=await brFiles().createSignedUrl(doc.object,300);
 if(error){tab?.close();throw Error(error.message);}if(tab){tab.opener=null;tab.location=data.signedUrl;}else location.assign(data.signedUrl);
}

// Folds the brand sections away so the business list gets the whole width. Remembered in this browser.
function brSide(fold,keep){
 const b=document.getElementById('br-fold'),label=fold?'Show brand details and log':'Hide brand details and log';
 document.getElementById('br-console').classList.toggle('wide',fold);
 b.innerHTML=`<span><i aria-hidden="true">${fold?'‹':'›'}</i>${fold?'<b>Brand details and log</b>':''}</span>`;b.title=label;b.setAttribute('aria-label',label);b.setAttribute('aria-expanded',String(!fold));
 if(keep)try{localStorage.setItem('burp-brand-side',fold?'hidden':'shown');}catch{}
}
const brWho=id=>br.d.contacts.find(c=>c.id===id)?.name||'Contact';
async function brAct(raw){
 const [act,...rest]=raw.split(':'),id=rest.join(':');
 const again=async(done,say,bad)=>{await done;if(say)toast(say,bad);await brReload();brWindow();};
 switch(act){
 case 'burps':return brOpenBurps(br.d.id,id);case 'tasks':return brOpenTasks(br.d.id,id);
 case 'need':br.need=br.need===id?'':id;br.q='';document.getElementById('br-q').value='';document.getElementById('br-need').value=br.need;return brStores();
 case 'side':return brSide(!document.getElementById('br-console').classList.contains('wide'),true);
 case 'record':brSide(false,true);return document.getElementById('br-record').scrollIntoView({block:'nearest',behavior:'smooth'});
 case 'tab':br.tab=id;return brRender();
 case 'status':if(br.q){br.q='';document.getElementById('br-q').value='';}br.on=br.on.includes(id)?br.on.filter(x=>x!==id):[...br.on,id];return brStores();
 case 'order':br.dir=br.sort===id?br.dir==='asc'?'desc':'asc':['burps','tasks'].includes(id)?'desc':'asc';br.sort=id;return brStores();
 case 'record-edit':br.edit=Object.fromEntries(brFields.map(([k])=>[k,String(br.d[k]||'')]));brRender();return document.getElementById('br-e-phone').focus();
 case 'record-cancel':br.edit=null;return brRender();
 case 'record-save':{const value=Object.fromEntries(brEdits().map(([k])=>[k,{from:br.d[k]||'',to:br.edit[k].trim()}]));await brChange('save',value);br.edit=null;const h=document.querySelector('.topbar .br-name');await again(null,'Brand details saved, and added to the brand log.');if(h)h.textContent=br.d.name;return;}
 case 'store-edit':br.storeEdit=true;return brShowStore(brStoreEl(br.open));case 'store-cancel':br.storeEdit=false;return brShowStore(brStoreEl(br.open));
 case 'store-save':{const det=document.querySelector('.br-det'),p=det.querySelector('.br-problem');p.hidden=true;p.classList.remove('ask');try{await brSaveStore(det,id==='sure');}catch(e){p.textContent=e.message;p.hidden=false;p.scrollIntoView({block:'nearest'});sessionNote(e.message,true);}return;}
 case 'menu-rules-save':await brMenuSave({rules:true});return toast('Menus are back to the brand’s rules.');
 case 'pin-open':return brPinOpen();
 case 'cat':br.cats=br.cats.includes(id)?br.cats.filter(x=>x!==id):[...br.cats,id];return brLoadLog();case 'log-more':return brLoadLog(true);
 case 'contact-primary':return again(brChange('contact_primary',{id}),brWho(id)+' is now the primary contact.');
 case 'contact-remove':if(confirm('Remove this contact?'))await again(brChange('contact_remove',{id}),brWho(id)+' removed from contacts.');return;
 case 'aliases':br.win='aliases';br.alias=null;return brWindow();case 'documents':br.win='documents';return brWindow();case 'close':br.win='';return brWindow();
 case 'alias-edit':br.alias=id||null;return brWindow();
 case 'alias-move':{const recognized=!br.d.recognized.includes(id);return again(brChange('alias_move',{name:id,recognized}),'“'+id+'” is now '+(recognized?'shown on the brand.':'match only.'));}
 case 'alias-remove':if(confirm('Delete “'+id+'”? Ingestion will stop matching records on it.'))await again(brChange('alias_remove',{name:id}),'Alias “'+id+'” deleted.');return;
 case 'document-how':{const f=document.querySelector('#br-window .br-doc'),paste=!f.elements.file.disabled;f.elements.file.disabled=f.elements.file.hidden=paste;f.querySelector('.br-paste').hidden=!paste;f.querySelector('[data-do="document-how"]').textContent=paste?'Choose a file':'Paste text';return (paste?f.elements.pasted:f.elements.file).focus();}
 case 'document-open':return brOpenDocument(id);
 case 'document-remove':{const doc=br.d.documents.find(x=>x.id===id);if(!confirm('Remove “'+doc.name+'”? The file is deleted.'))return;await brChange('document_remove',{id});const gone=await brFiles().remove([doc.object]);await again(null,gone.error?'“'+doc.name+'” was removed from the brand, but the stored file could not be deleted: '+gone.error.message:doc.type+' document removed: '+doc.name,!!gone.error);return;}
 }
}
async function brForm(form){
 const v=Object.fromEntries(new FormData(form)),again=async say=>{form.reset();if(say)toast(say);await brReload();brWindow();};
 switch(form.dataset.form){
 case 'note':await brChange('note',{text:v.text});return again('Note added to the brand log.');
 case 'contact':await brChange('contact_add',v);return again(v.name+' added to contacts.');
 case 'alias-add':await brChange('alias_add',{name:v.name,recognized:form.dataset.yes==='true'});return again('Alias “'+v.name+'” added.');
 case 'alias-save':{const was=br.alias,changed=v.to.trim()!==was;if(changed)await brChange('alias_edit',{name:was,to:v.to});br.alias=null;return again(changed?'Alias “'+was+'” changed to “'+v.to.trim()+'”.':'');}
 case 'document-add':{const name=await brAddDocument(form);return again((v.type==='Food'?'Document':v.type+' document')+' added: '+name);}
 }
}
async function brandConsole(key){
 const d=await window.FeediaHosted.rpc('fd_brand_console',{brand_id:key}),admin=brAdmin();
 const need=brNeed,want=brFind;brNeed='';brFind=null;br={d,q:want?.q||'',st:'',need,want,on:['active'],sort:'street',dir:'asc',stores:null,count:0,storeSeq:0,open:null,store:null,storeEdit:false,edit:null,tab:'log',log:null,logSeq:0,lq:'',from:'',to:'',cats:[],win:'',alias:null};
 const needs=[['','All records'],['burp','Has a burp'],['task','Has a task'],['phone','Missing phone'],['web','Missing website'],['hours','Missing hours'],['street','Missing street address'],['one','Only one source'],['name','Different name']];
 shell('Brands',`<div id="br-console" class="br"><section class="br-strip" id="br-strip" aria-label="Brand status"></section><div class="br-columns">
 <section class="br-card br-list" aria-label="Businesses"><div class="br-tools"><input id="br-q" class="br-f" type="search" aria-label="Search businesses" placeholder="Street number, ZIP, street, city, phone or name" value="${esc(want?.q||'')}"><select id="br-st" class="br-f" aria-label="State"><option value="">All states</option>${d.states.map(s=>`<option>${esc(s)}</option>`).join('')}</select><select id="br-need" class="br-f" aria-label="Show">${needs.map(([v,l])=>`<option value="${v}" ${v===need?'selected':''}>${l}</option>`).join('')}</select><div id="br-pills" class="br-pills"></div></div>
 <div class="br-room"><div data-scroll><table class="br-t br-storet"><thead><tr id="br-heads"></tr></thead><tbody id="br-stores"><tr><td colspan="8" class="br-none">Loading…</td></tr></tbody></table></div></div></section>
 <div class="br-side"><button type="button" class="br-fold" id="br-fold" data-do="side"></button><section class="br-card br-record" id="br-record" aria-label="Brand details"></section><section class="br-card br-history"><div class="br-tabs" id="br-tabs" role="tablist"></div>
 <div id="br-tab-log"><div class="br-tools"><input class="br-f" id="br-lq" type="search" aria-label="Search the log" placeholder="Search the log"><label>From <input class="br-f" id="br-from" type="date"></label><label>To <input class="br-f" id="br-to" type="date"></label><div id="br-cats" class="br-pills"></div></div><div class="br-room small"><div data-scroll id="br-log"></div></div>${admin?'<form class="br-add" data-form="note"><input class="br-f" name="text" aria-label="Add a note to the log" placeholder="Add a note to the log"><button class="br-btn">Add note</button></form>':''}</div>
 <div id="br-tab-contacts" hidden><div id="br-contacts"></div>${admin?'<form class="br-person" data-form="contact"><input class="br-f" name="name" aria-label="Name" placeholder="Name" required><input class="br-f" name="role" aria-label="Role" placeholder="Role"><input class="br-f" name="email" type="email" aria-label="Email" placeholder="Email"><input class="br-f" name="phone" aria-label="Phone" placeholder="Phone"><button class="br-btn">Add contact</button></form>':''}</div></section></div></div><dialog id="br-window" class="br-win"></dialog></div>`);
 document.querySelector('.topbar h1').innerHTML=`<a class="br-back" href="#Brands">← Brands</a><span class="br-name">${esc(d.name)}</span>`;
 const root=document.getElementById('br-console'),$=id=>document.getElementById(id),run=p=>Promise.resolve(p).catch(brSay);
 const find=brWait(()=>run(brStores()),160),seek=brWait(()=>run(brLoadLog()),160);
 $('br-q').oninput=e=>{br.q=e.target.value.trim();find();};$('br-st').onchange=e=>{br.st=e.target.value;run(brStores());};$('br-need').onchange=e=>{br.need=e.target.value;run(brStores());};
 $('br-lq').oninput=e=>{br.lq=e.target.value.trim();seek();};$('br-from').onchange=e=>{br.from=e.target.value;seek();};$('br-to').onchange=e=>{br.to=e.target.value;seek();};
 $('br-stores').closest('[data-scroll]').onscroll=e=>{const b=e.target;if(!br.loading&&br.stores&&br.count<br.stores.total&&b.scrollTop+b.clientHeight>b.scrollHeight-600)run(brStores(true));};
 root.addEventListener('input',e=>{const k=e.target.dataset.edit;if(!k)return;br.edit[k]=e.target.value;const n=brEdits().length,b=$('br-record-save');b.disabled=!n;b.textContent=n?`Save ${n} ${n===1?'change':'changes'}`:'No changes';});
 root.addEventListener('click',async e=>{
  const b=e.target.closest('[data-do]');
  if(b){if(b.disabled)return;const slow=/save|remove|move|primary|open/.test(b.dataset.do);if(slow)b.disabled=true;try{await brAct(b.dataset.do);}catch(x){brSay(x);}finally{if(slow&&b.isConnected&&!/primary/.test(b.dataset.do))b.disabled=false;}return;}
  const row=e.target.closest('.br-store');if(row&&!row.classList.contains('edit')&&!String(getSelection()))run(brPick(row));
 });
 root.addEventListener('change',async e=>{const m=e.target.dataset.menu;if(!m)return;const on=e.target.checked,name=br.store.menus.find(x=>x.id===m)?.label;e.target.closest('.br-menus').querySelectorAll('input,button').forEach(x=>{x.disabled=true;});try{await brMenuSave(on?{add:[m]}:{remove:[m]},m);toast(name+(on?' added to':' removed from')+' this store.');}catch(x){brSay(x);const row=brStoreEl(br.open);if(row)brShowStore(row);}});
 root.addEventListener('submit',async e=>{e.preventDefault();const b=e.target.querySelector('button:not([type=button])');if(b.disabled)return;b.disabled=true;try{await brForm(e.target);}catch(x){brSay(x);}finally{b.disabled=false;}});
 $('br-window').addEventListener('close',()=>{br.win='';});
 let folded=false;try{folded=localStorage.getItem('burp-brand-side')==='hidden';}catch{}
 brSide(folded);brRender();brPills();brHeads();await Promise.all([brStores(),brLoadLog()]);
}
