'use strict';
let managerFilter={};
const imURL='/api/ingestion/';
const imBrandOptions=()=>enums.brands.map(b=>`<option value="${esc(b.brand_id)}">${esc(b.name)} · ${esc(b.brand_id)}</option>`).join('');
const imNotice=()=>'<p class="lab-notice">Shared Supabase registry · acquired evidence import. Live FSQ download, paid AI execution, and generic menu acquisition are not connected. Accepted canonical records are shared. Remote reset is refused.</p>';
const imBind=(id,fn)=>{const f=document.getElementById(id);if(f)f.onsubmit=async e=>{e.preventDefault();const button=f.querySelector('button');button.disabled=true;try{await fn(Object.fromEntries(new FormData(f)));}catch(error){toast(error.message);}finally{button.disabled=false;}};};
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
 document.querySelectorAll('[data-process-release]').forEach(button=>button.onclick=async()=>{button.disabled=true;try{await api(imURL+'process-release',{release_id:button.dataset.processRelease});await managerPage();}catch(error){toast(error.message);button.disabled=false;}});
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
 document.querySelectorAll('[data-im-action]').forEach(button=>button.onclick=async()=>{if(button.dataset.imAction==='cancel'&&!confirm('Cancel remaining work? Already created records and evidence will be retained.'))return;button.disabled=true;try{await api(imURL+'control',{job_id:id,version:d.version,action:button.dataset.imAction});await managerDetail(id);}catch(error){toast(error.message);await managerDetail(id);}});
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
 document.querySelectorAll('[data-iv-control]').forEach(b=>b.onclick=async()=>{const reason=prompt('Reason for '+b.dataset.ivControl);if(!reason)return;try{await ivPost('campaign-control',{id,version:c.version,action:b.dataset.ivControl,reason});await ivCampaign(id);}catch(e){toast(e.message);}});
 document.querySelectorAll('[data-iv-work-budget]').forEach(b=>b.onclick=async()=>{const value=prompt('New workstream ceiling, USD');if(value===null)return;const budget=Number(value);if(!Number.isFinite(budget)||budget<0){toast('Enter a valid nonnegative amount');return;}const reason=prompt('Spending authorization reason');if(!reason||!confirm('Authorize this workstream ceiling of $'+budget+'?'))return;try{await ivPost('workstream-budget',{id:b.dataset.ivWorkBudget,budget_microusd:Math.round(budget*1e6),confirm_budget:true,reason});await ivCampaign(id);}catch(e){toast(e.message);}});
 document.querySelectorAll('[data-iv-evaluate]').forEach(b=>b.onclick=async()=>{try{await ivPost('menu-evaluate',{id:b.dataset.ivEvaluate});await ivCampaign(id);}catch(e){toast(e.message);}});
 ivForm('iv-policy',async b=>{if(!confirm('Approve these spending ceilings and processing controls?'))return;await ivPost('campaign-control',{id,version:c.version,action:'policy',budget_microusd:Math.round(Number(b.budget)*1e6),menu_budget_microusd:Math.round(Number(b.menu_budget)*1e6),reasoning_budget_microusd:Math.round(Number(b.ai_budget)*1e6),menu_paused:b.menu_paused==='true',ai_paused:b.ai_paused==='true',strategy:b.strategy,focus_geography:b.focus_geography,priority:Number(b.priority),confirm_budget:true,reason:b.reason});if(location.hash==='#ingestion-v02/campaign/'+id)await ivCampaign(id);});
}
async function ivUpload(){
 shell('Ingestion',`${ivNav()}<h1>Upload Source Update</h1><section class="panel"><p>Select an acquired FSQ delta file (native fields or normalized acquired records). JSON arrays and NDJSON are supported, up to 100 events / 180 KB per file. Portal, Iceberg, Parquet, CSV and ZIP require engineering adapters.</p><label class="stack">Source file<input id="iv-file" type="file" accept=".json,.jsonl,.ndjson"></label><p id="iv-file-error" role="status"></p><div id="iv-preview"></div></section><section class="panel"><h2>Staged source updates</h2><div id="iv-releases"></div></section>`);
 const d=await api(imURL+'jobs');document.querySelector('#iv-releases').innerHTML=d.releases.map(r=>`<p><a href="#source-release/${encodeURIComponent(r.id)}">${esc(r.id)}</a> ${badge(r.state)} ${user.role==='ADMIN'&&r.state==='STAGED'?`<button data-iv-process="${esc(r.id)}">Process update</button>`:''}</p>`).join('')||'<p>No updates staged.</p>';
 document.querySelectorAll('[data-iv-process]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{const r=await api(imURL+'process-release',{release_id:b.dataset.ivProcess});location.hash=r.id?'ingestion/'+r.id:'source-release/'+encodeURIComponent(b.dataset.ivProcess);}catch(e){toast(e.message);b.disabled=false;}});
 document.querySelector('#iv-file').onchange=async e=>{const file=e.target.files[0];if(!file)return;const preview=document.querySelector('#iv-preview');preview.innerHTML='';try{
  if(file.size>180000)throw Error('Split this file into source files under 180 KB / 100 events.');
  const body={filename:file.name,format:/\.json$/i.test(file.name)?'JSON':'NDJSON',content:await file.text()};const p=await ivPost('file-preview',body);
  preview.innerHTML=`<h2>File preview · ${esc(file.name)}</h2>${ivCards([...Object.entries(p.actions).map(([k,v])=>[nice(k),v]),['Invalid records',p.invalid_records.length],['Needs acquired Place details',p.requires_acquisition],['Mapped source records',p.known_source_records],['Potential new source candidates',p.unmapped_source_records]])}<p>Source records are not physical Business counts. Removes/merges enter lifecycle review; they never close or merge canonical Businesses automatically.</p><p>Processing uses Automation Settings for new-candidate coverage/authorization; unmapped records may remain awaiting authorization.</p>${p.invalid_records.map(r=>`<p>Row ${r.row}: ${esc(r.reason)}</p>`).join('')}<label class="stack">Provider release/version (optional)<input id="iv-release-version" value="${esc(p.release_id)}"></label><button id="iv-stage" ${p.invalid_records.length?'disabled':''}>Stage validated update</button>`;
  document.querySelector('#iv-stage').onclick=async()=>{try{const r=await ivPost('file-stage',{...body,release_id:document.querySelector('#iv-release-version').value||undefined});location.hash='source-release/'+encodeURIComponent(r.id);}catch(error){toast(error.message);}};
 }catch(error){document.querySelector('#iv-file-error').textContent=error.message;}};
}
async function ivBrands(key){
 const d=await api(iv2+'profiles');const p=d.items.find(p=>p.key===key);
 if(!p){shell('Ingestion',`${ivNav()}<h1>Ingest / Update Brand</h1><p>Saved profiles distinguish historical adapter knowledge from executable manager actions.</p><div class="cards">${d.items.map(p=>`<section class="card"><h2>${esc(p.display_name)}</h2><p>${p.enabled?'Enabled':'Not activated'} · Profile v${p.version}</p>${p.capabilities.map(c=>`<p>${esc(nice(c.capability))}: ${esc(nice(c.status))}</p>`).join('')}<a href="#ingestion-v02/brand/${esc(p.key)}">Open Brand Profile</a></section>`).join('')}</div><section class="panel"><h2>Other Brands</h2><p>Needs Engineering. Establish source ownership, adapter, focused tests and an approved profile before normal operations.</p></section>`);return;}
 shell('Ingestion',`${ivNav()}<h1>${esc(p.display_name)}</h1><p>Brand Ingestion Profile · v${p.version} · ${p.enabled?'Enabled':'Not activated'} · Last successful manager ingestion: ${esc(dateLabel(p.last_success))}</p><section class="panel"><h2>Capabilities</h2>${p.capabilities.map(c=>`<article class="audit-entry"><strong>${esc(nice(c.capability))}</strong> ${badge(c.status)}<p>${esc(c.detail)}</p></article>`).join('')}<p>Items with nutrition / allergens / ingredients: <strong>${p.item_counts?`${p.item_counts.items} Items · ${p.item_counts.nutrition} nutrition · ${p.item_counts.allergens} allergens · ${p.item_counts.ingredients} ingredients`:'Unavailable'}</strong>.</p></section><section class="panel"><h2>Supported actions</h2>${p.enabled&&p.brand?`<a class="button-link" href="#ingestion-v02/brand-work/${esc(p.key)}">Process acquired Businesses</a>`:'<p>Activate and bind to the exact canonical Brand before starting a Brand run.</p>'}${p.source_plan&&p.enabled&&user.role==='ADMIN'?'<button id="iv-discover">Create source acquisition campaign</button><p>Discovery runs durably from the configured public source plan. The full universe remains held until bounded preflight validation passes.</p>':'<p>Source acquisition requires an enabled, validated engineering profile.</p>'}</section><section class="panel"><h2>Menu learning</h2>${p.learning?`${ivCards([['Locations discovered',p.learning.locations_discovered],['Location checkpoints',p.learning.location_checkpoints],['Store menu roots processed',p.learning.menu_root_checkpoints],['Category resources processed',p.learning.category_checkpoints],['Observed listing configurations',p.learning.configurations],['New product definition probes',p.learning.definition_probes]])}<a href="#ingestion-queue/run/${esc(p.learning.run)}">View current acquisition run</a><p>Store roots retain observed product/availability context. Equivalent configurations reuse definitions; new configurations and unresolved product codes receive representative category inspection. Local prices require their own source observation.</p>`:'<p>No current source execution is recorded for this profile.</p>'}</section>${user.role==='ADMIN'?`<section class="panel"><h2>Profile activation</h2><form id="iv-profile"><label class="stack">Exact canonical Brand<select name="brand" required><option value="">Select evidenced identity</option>${ivBrandOptions(p.brand)}</select></label><label class="stack">Profile<select name="enabled"><option value="true" ${p.enabled?'selected':''}>Enabled</option><option value="false" ${!p.enabled?'selected':''}>Disabled</option></select></label><label class="stack">Identity / activation reason<textarea name="reason" required></textarea></label><button>Save profile activation</button></form></section>`:''}<details class="panel"><summary>Engineering Details</summary><p>${esc(p.limitations)}</p><p>Adapter: ${esc(p.adapter)} · Evidence: ${esc(p.evidence_artifact)}</p>${p.sources.map(s=>`<p>${esc(s.kind)} · ${esc(s.reference)}<br>${esc(s.provenance)}</p>`).join('')}${p.rules.map(r=>`<p>${esc(r.category)} / ${esc(r.name)}: ${esc(r.value)}</p>`).join('')}</details>`);
 document.querySelector('#iv-discover')?.addEventListener('click',async()=>{try{const d=await api('/api/ingestion/executor/create',{profile:p.key,label:p.display_name+' — public source discovery — '+new Date().toISOString(),operation_id:crypto.randomUUID()});location.hash='ingestion-queue/run/'+d.run;}catch(e){toast(e.message);}});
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
 if(mode==='history'){const r=await api('/api/runs');const historical=r.items.filter(x=>!/^[-a-f0-9]{36}$/i.test(x.run_id));shell('Ingestion',ivNav()+'<h1>Historical Runs</h1><p>Historical LAB script artifacts remain separate. No resumable campaign checkpoints have been fabricated or migrated.</p>'+(historical.length?runTable(historical):'<section class="panel">No historical script runs imported into hosted development. Recent manager jobs remain under Recent Runs.</section>'));return;}
 await ingestionV01Page();const content=document.querySelector('.content');content.insertAdjacentHTML('afterbegin',ivNav());

 // Retain original bound forms, validators and callbacks; show only the selected technical workspace.
 for(const el of [...content.children]){if(el.tagName==='A')continue;const keep=mode==='automation'?el.querySelector?.('#im-settings'):el.querySelector?.('#im-create')||el.querySelector?.('#im-rule')||el.querySelector?.('#im-release');if(!keep)el.hidden=true;}
 const title=document.createElement('h1');title.textContent=mode==='automation'?'Automation Settings':'Advanced / Targeted Ingestion';content.insertBefore(title,content.children[1]);
 if(mode==='automation'){const form=document.querySelector('#im-settings');form.closest('section').querySelector('h2').textContent='Automatically process newly staged source updates';form.closest('section').querySelector('p').textContent='On/Off, geographic coverage, candidate and cost limits, and processing interval. This processes staged files, not the FSQ Portal.';}
}
route=async function(){const raw=decodeURIComponent(location.hash.slice(1));if(!raw.startsWith('ingestion-v02/'))return ingestionV01Route();try{const parts=raw.split('/'),view=parts[1],id=parts.slice(2).join('/');if(view==='campaigns')return await ivCampaigns();if(view==='new')return await ivNew();if(view==='campaign')return await ivCampaign(id);if(view==='upload')return await ivUpload();if(view==='brands'||view==='brand')return await ivBrands(id);if(view==='work')return await ivWork(id);if(view==='brand-work')return await ivWork(null,id);if(['advanced','automation','history'].includes(view))return await ivLegacy(view);throw Error('Unknown ingestion workspace');}catch(error){showError(error);}};
const ivOriginalRelease=managerRelease;
managerRelease=async function(id){await ivOriginalRelease(id);const release=await api(imURL+'release?'+new URLSearchParams({id}));if(user.role==='ADMIN'&&release.state==='STAGED'){const panel=document.createElement('section');panel.className='panel';panel.innerHTML='<h2>Process source update</h2><p>New candidates follow the coverage, candidate and budget limits in Automation Settings. Known changes enter review. Removes and merges remain evidence.</p><button id="iv-process-release">Process validated update</button><p><a href="#ingestion-v02/automation">Review Automation Settings</a></p>';document.querySelector('.content').append(panel);document.querySelector('#iv-process-release').onclick=async()=>{try{const r=await api(imURL+'process-release',{release_id:id});if(r.id)location.hash='ingestion/'+r.id;else await managerRelease(id);}catch(e){toast(e.message);}};}};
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
 for(const button of document.querySelectorAll('[data-executor-action]'))button.onclick=async()=>{try{const result=await api('/api/ingestion/executor/'+button.dataset.executorAction,{run:e.run.id,operation_id:crypto.randomUUID()});toast(result.passed===false?'Preflight needs attention':result.passed?'Preflight passed':'Checkpoint saved');await reload();}catch(error){toast(error.message);}};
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
 document.querySelector('#iq-control')?.addEventListener('click',async()=>{try{if(initialBrand&&run.state==='READY')await window.FeediaHosted.rpc('fd_initial_brand_start',{run_id:run.id});else await iqPost(run.state==='RUNNING'?'pause':'start',{run:run.id});await iqHome(run.id);}catch(e){toast(e.message);}});
 document.querySelector('#iq-initial-control')?.addEventListener('click',async()=>{try{const requested_action=initialStatus.can_resume_after_review||initialStatus.paused||['FSQ_PAUSED','SOURCE_PAUSED'].includes(initialStatus.reason)?'resume':'pause';await window.FeediaHosted.rpc('fd_initial_brand_control',{run_id:run.id,requested_action});await iqHome(run.id);}catch(e){toast(e.message);}});
 for(const button of document.querySelectorAll('[data-iq-resume]'))button.onclick=async()=>{try{await iqPost('resume-incident',{id:button.dataset.iqResume});await iqHome(run.id);}catch(e){toast(e.message);}};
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
 ['promoting','Promoting','Writing businesses and locations'],
 ['burping','Burping','Raising questions for review'],
 ['cleanup','Cleanup','Releasing the workspace']];
const monPasses=['LOADING_NAMES','LOADING_FSQ','LOADING_ATP','LOADING_OSM'];
const mon={tab:null,picked:null,data:null,hits:null,term:'',show:5,timer:0,seq:0,busy:false,skew:0,error:''};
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
 [/^CENSUS_NO_PROGRESS/,'GEOCODING','Geocoding did not finish','The address service gave no result in three tries. Addresses already placed are kept.','Restart to continue with the rest.'],
 [/^INITIAL_IDENTITY_REVIEW/,'BRAND_REVIEW','The brand needs review','Its records could not be tied to one brand.','Review the brand, then restart.'],
 [/^INITIATOR_INACTIVE/,'ADMIN_INACTIVE','The administrator is no longer active','A run belongs to the administrator who turned the queue on.','Reactivate that account, then restart.'],
 [/^No Foursquare records/,'NO_RECORDS','No Foursquare records match this brand','Nothing in the Foursquare data uses this name or its aliases.','Check the brand name and aliases, then restart.'],
 [/statement timeout/,'STAGE_TIMEOUT','The step took too long','It passed the time limit and was stopped.','Restart to run the step again.'],
 [/^LIFECYCLE_SQLSTATE/,'RUN_FAILED','The step failed three times','The database refused the step three times in a row.','Restart to try again. If it parks again, it needs a fix.']];

function monAlert(run){
 const status=monStatus(run),at=monStepName(run.step),kept=' Its workspace is untouched.';
 if(status==='parked'){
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
 const skipped={NO_WEBSITE:'skipped · no website',BLOCKED:'skipped · site blocks us',NO_STORE_PAGES:'skipped · no store pages'}[run.website_skipped],w=run.website,name='Brand website';
 let site;
 if(skipped)site={state:'skip',pct:0,meta:skipped};
 else if(loaded)site={state:'done',pct:100,meta:c.BRAND?monNum(c.BRAND)+' records':w?monNum(w.done)+' pages':'done'};
 else if(importing)site={state:'wait',pct:0,meta:'waiting'};
 else if(stage==='LOCATOR')site={state:'live',pct:97,meta:'checking the store finder'};
 else if(!w)site={state:'live',pct:4,meta:'finding store pages'};
 else{
  const all=w.done+w.left,ready=w.listed&&all>0,left=w.left*Number(w.interval_ms||0)/1000;
  site={state:'live',pct:ready?Math.max(4,Math.round(w.done/all*100)):4,
   meta:!ready?'reading the store list':w.phase==='PREFLIGHT'?'trying a few stores first':monNum(w.done)+' of '+monNum(all)+(monStatus(run)==='running'&&left>=60?' · at least '+monTime(left)+' left':'')};
 }
 return [...rows,{name,...site}];
}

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
    kids=`<div class="mon-sources">${rows.map(r=>`<div class="mon-source ${r.state}"><span class="mon-source-name">${esc(r.name)}</span><span class="mon-track"><span style="width:${r.pct}%"></span></span><span class="mon-source-meta">${esc(r.meta)}</span></div>`).join('')}</div>`;
   }
  }
  return `<li class="mon-stage ${state}${state==='live'&&status==='waiting'?' held':''}"${state==='live'?' aria-current="step"':''}><div class="mon-stage-row"><span class="mon-stage-num">${i+1}</span><div class="mon-stage-text"><strong>${esc(name)}</strong><span>${esc(detail)}</span></div><span class="mon-stage-meta">${esc(meta)}</span></div>${kids}</li>`;
 }).join('');
}

const monButton=(act,label,kind='',extra='')=>`<button type="button" class="mon-btn ${kind}" data-do="${esc(act)}" ${extra}>${label}</button>`;
const monParked=()=>mon.data.runs.filter(r=>r.state==='parked');
const monLive=()=>mon.data.runs.filter(r=>['running','paused','pausing'].includes(r.state));

function monSystem(){
 const d=mon.data,live=monLive().length,parked=monParked().length,free=Math.max(0,d.slots-live),late=d.checked&&monNow()-Date.parse(d.checked)>180000;
 const pausing=!d.ingesting&&monLive().some(r=>r.state==='pausing');
 const next=d.queue.slice(0,free).map(q=>q.name);
 let s;
 if(late)s={tone:'red',icon:'!',title:'Scheduler not answering',note:'It should check in every minute. It last did '+monAgo(d.checked)+', so runs are not moving.'};
 else if(pausing)s={tone:'info',icon:'⋯',title:'Pausing',note:'Each brand stops at its next stopping point, which may take a few minutes.'};
 else if(!d.ingesting)s={tone:'info',icon:'⏸',title:'Paused',note:'Everything is held and nothing new starts until you resume. Workspaces are untouched.'};
 else if(d.on&&parked>=d.park_limit)s={tone:'red',icon:'■',title:'Not starting new brands',note:'Five runs are parked, which is the limit. Restart one or send it back to the queue to continue.'};
 else if(!d.on)s={tone:'plain',icon:'○',title:'Queue is off',note:live?'The current runs will finish. No new brand starts until you turn the queue on.':'Nothing starts until you turn the queue on.'};
 else if(!live&&!d.queued)s={tone:'plain',icon:'✓',title:'Queue is empty',note:'There is nothing left to run. Add a brand to start it.'};
 else s={tone:'green',icon:'▶',title:'Ingesting',note:free&&next.length?next.join(' and ')+(next.length>1?' start':' starts')+' within a minute.':'The next brand starts as soon as a slot frees up.'};
 const buttons=!d.admin?'':pausing?monButton('','⋯ Pausing','solid','disabled'):!d.ingesting?monButton('resume_all','▶ Resume all','accent')
  :(d.on?monButton('off','Turn queue off','quiet'):monButton('on','▶ Turn queue on','accent'))+(live||d.on?monButton('pause_all','⏸ Pause all','solid'):'');
 return `<div class="mon-system ${s.tone}"><span class="mon-icon">${s.icon}</span><div class="mon-system-text"><strong>${esc(s.title)}</strong><span class="mon-code">${live} of ${d.slots} slots · ${monNum(d.queued)} queued · ${parked} parked</span></div><p>${esc(s.note)}</p><div class="mon-actions">${buttons}${monButton('refresh','Refresh','quiet')}</div></div>`;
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
  if(admin)buttons=status==='parked'?monButton('return:'+run.id,'Send to queue','quiet')+monButton('resume:'+run.id,'↻ Restart','danger')
   :status==='pausing'?monButton('','⋯ Pausing','solid','disabled'):status==='paused'&&mon.data.ingesting?monButton('resume:'+run.id,'▶ Resume','accent')
   :status==='running'||status==='waiting'?monButton('pause:'+run.id,'⏸ Pause','solid'):status==='returned'&&run.brand_key?monButton('top:'+run.brand_key,'▶ Run next','accent'):'';
 }else{
  line='Position '+monNum(queued.position)+' in the queue';records=queued.estimated_locations?'~'+monNum(queued.estimated_locations)+' records expected':'';
  alert={tone:'idle',icon:'○',title:'Not started',body:'Nothing has been loaded for this brand yet.'};
  if(admin)buttons=(queued.position>1?monButton('top:'+queued.brand_key,'▶ Run next','accent'):'')+monButton('skip:'+queued.brand_key,'Skip','quiet');
 }
 const cur=run?monSteps.findIndex(s=>s[0]===(run.step==='waiting'?'grouping':run.step)):-1;
 return `<div class="mon-run-head"><span class="mon-dot ${status}"></span><div class="mon-run-title"><h2>${esc(name)} <span class="mon-chip ${status}">${monChips[status]}</span></h2><p>${esc(line)}</p>${records?`<p class="mon-code">${esc(records)}</p>`:''}</div><div class="mon-actions">${buttons}</div></div>
 <div class="mon-alert ${alert.tone}"><span class="mon-icon">${alert.icon}</span><div><div class="mon-alert-head"><strong>${esc(alert.title)}</strong>${alert.code?`<span class="mon-code">${esc(alert.code)}</span>`:''}${alert.since?`<span class="mon-code mon-since">${esc(alert.since)}</span>`:''}</div><p>${esc(alert.body)}</p>${alert.action?`<p><strong>${esc(alert.action)}</strong></p>`:''}</div></div>
 <div class="mon-stages"><div class="mon-stages-head"><h3>Stage</h3><span>${status==='done'?'All steps finished':cur<0?'Not started':'Step '+(cur+1)+' of '+monSteps.length}</span></div><ol>${monStages(run)}</ol></div>`;
}

function monSide(){
 const d=mon.data,live=monLive(),parked=monParked(),tab=mon.tab||(parked.length?'parked':'queue'),sel=monSelected(),admin=d.admin;
 const tabs=[['queue','Queue',d.queued],['parked','Parked',parked.length],['skipped','Skipped',d.skipped_count]];
 const est=(n,what='records')=>n?'~'+monNum(n)+' '+what:'size not known';
 const runRow=r=>{const s=monStatus(r);return `<button type="button" class="mon-row ${sel.run?.id===r.id?'picked':''}" data-do="pick:${esc(r.id)}"><span class="mon-row-top"><span class="mon-dot ${s}"></span><strong>${esc(r.name)}</strong><span class="mon-chip ${s}">${monChips[s]}</span></span><span class="mon-code">${s==='waiting'?'Waiting for '+esc(monWaiting(r).name):esc(monStepName(r.step))+' · '+monTime(monTotal(r))}</span></button>`;};
 let note,body;
 if(tab==='queue'){
  note=`${live.length} of ${d.slots} slots in use · ${monNum(d.queued)} waiting, largest first`;
  const slots=admin?`<label class="mon-slots">Slots <select id="mon-slots" aria-label="How many brands run at once">${[1,2,3,4,5].map(n=>`<option ${n===d.slots?'selected':''}>${n}</option>`).join('')}</select></label>`:'';
  body=`<div class="mon-group"><span>Running now</span>${slots}</div>${live.map(runRow).join('')||'<p class="mon-none">No brand is running.</p>'}<div class="mon-group"><span>Queued</span></div>
  ${d.queue.map((q,i)=>`<div class="mon-row ${sel.queued?.brand_key===q.brand_key?'picked':''}"><span class="mon-row-top"><span class="mon-pos">${q.position}</span><button type="button" class="mon-name" data-do="queued:${esc(q.brand_key)}">${esc(q.name)}</button>${i===0?'<span class="mon-chip next">Next</span>':''}</span><span class="mon-row-foot"><span class="mon-code">${esc(est(q.estimated_locations))}${q.run?' · continues':''}${q.moved?' · moved up':''}</span>${admin?`<span class="mon-row-actions">${i?`<button type="button" class="mon-small" data-do="top:${esc(q.brand_key)}" aria-label="Move ${esc(q.name)} to the top" title="Move to top">⇈</button>`:''}<button type="button" class="mon-small no" data-do="skip:${esc(q.brand_key)}" aria-label="Skip ${esc(q.name)}" title="Skip">✕</button></span>`:''}</span></div>`).join('')||'<p class="mon-none">The queue is empty.</p>'}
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
 if(key)[...el.querySelectorAll('[data-do],[id]')].find(x=>(x.dataset.do||x.id)===key)?.focus();
}
function monRender(){
 monPut('mon-error',mon.error?`<div class="mon-alert red"><span class="mon-icon">!</span><div><strong>The monitor could not update</strong><p>${esc(mon.error)}</p></div></div>`:'');
 if(!mon.data)return;
 monPut('mon-system',monSystem());monPut('mon-run',monRunPanel());
 if(document.activeElement?.id!=='mon-slots')monPut('mon-side',monSide());
 monPut('mon-hits',monHits());
}
async function monLoad(){
 clearTimeout(mon.timer);const seq=++mon.seq;
 if(!document.getElementById('ingestion-monitor'))return;
 try{
  const data=await window.FeediaHosted.rpc('fd_ingestion_monitor',{request:{show:mon.show,run:mon.picked?.run||null}});
  if(seq!==mon.seq)return;
  mon.data=data;mon.skew=Date.parse(data.now)-Date.now();mon.error='';
 }catch(e){if(seq!==mon.seq)return;mon.error=e.message;}
 monRender();
 if(!document.hidden)mon.timer=setTimeout(monLoad,mon.data&&monLive().length?5000:20000);
}
async function monSearch(){
 const term=mon.term;if(!term){mon.hits=null;monPut('mon-hits','');return;}
 try{const hits=await window.FeediaHosted.rpc('fd_ingestion_monitor',{request:{search:term}});if(term===mon.term)mon.hits=hits;}
 catch(e){if(term===mon.term){mon.hits=[];toast(e.message);}}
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
 if(act==='more'){mon.show+=25;return monLoad();}
 const jobs={
  on:[()=>monQueue('on'),'The queue is on.'],off:[()=>monQueue('off'),'The queue is off. Current runs will finish.'],
  pause_all:[()=>monQueue('pause_all'),'Pausing.'],resume_all:[()=>monQueue('resume_all'),'Running again.'],
  pause:[()=>monControl(id,'pause'),'Pausing.'],resume:[()=>monControl(id,'resume'),'Running again.'],
  return:[()=>monQueue('return',{run:id}),'Sent back to the queue.'],top:[()=>monQueue('top',{brand_key:id}),'Moved to the top.'],
  skip:[()=>monQueue('skip',{brand_key:id}),'Skipped.'],add:[()=>monQueue('add',{brand_key:id}),'Added to the queue.'],slots:[()=>monQueue('slots',{slots:Number(id)}),'Slots set to '+id+'.']};
 if(!jobs[act]||mon.busy)return;
 if(act==='on'){
  const names=d.queue.slice(0,Math.max(0,d.slots-monLive().length)).map(q=>q.name);
  if(!confirm('Turn the queue on?\n\n'+(names.length?names.join(' and ')+' will start within a minute':'The next brand starts when a slot frees up')+', and the rest follow until the queue is empty.'))return;
 }
 mon.busy=true;
 try{await jobs[act][0]();toast(jobs[act][1]);if(['skip','add'].includes(act)&&mon.picked?.key===id)mon.picked=null;}catch(e){toast(e.message);}finally{mon.busy=false;}
 await monLoad();if(mon.term)await monSearch();
}
function monMount(){
 const root=document.getElementById('ingestion-monitor');let wait;
 root.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b&&!b.disabled&&b.dataset.do)monAct(b.dataset.do);});
 root.addEventListener('change',e=>{if(e.target.id==='mon-slots'){e.target.blur();monAct('slots:'+e.target.value);}});
 root.querySelector('#mon-search').addEventListener('input',e=>{mon.term=e.target.value.trim();mon.hits=null;monPut('mon-hits',monHits());clearTimeout(wait);wait=setTimeout(monSearch,200);});
 mon.term='';mon.hits=null;mon.tab=null;mon.picked=null;mon.show=5;monRender();return monLoad();
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&document.getElementById('ingestion-monitor'))monLoad();});
const monPage=`<div id="ingestion-monitor"><div class="mon-top"><h1>Ingestion</h1><div id="mon-system"><div class="mon-system plain"><p>Loading…</p><div class="mon-actions">${monButton('refresh','Refresh','quiet')}</div></div></div></div>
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
