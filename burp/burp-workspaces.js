'use strict';
// Additional hosted workspaces extend the retained BURP v0.3 shell.
async function bossWorkspace(){
 const d=await api('/api/boss/review');
 shell('BOSS',`<div class="heading"><div><h1>BOSS administration</h1><p>Business claims, owner submissions and shared factual decisions.</p></div><button id="boss-refresh">Refresh shared data</button></div><p class="lab-notice">Live Supabase development. Claim approval is separate from identity ingestion; only the approved Business scope is granted.</p><section class="panel"><h2>Business claims</h2>${d.claims.map(c=>`<form id="claim-${esc(c.id)}"><h3>${esc(c.business)} · ${badge(c.state)}</h3><p>Claimant ${esc(c.principal)}</p><p>${esc(c.evidence)}</p><label class="stack">Decision<select name="decision"><option>Needs Evidence</option><option>Approved</option><option>Rejected</option></select></label><label class="stack">Reviewed authority and user-facing reason<textarea name="note" required></textarea></label><button ${['Approved','Rejected'].includes(c.state)?'disabled':''}>Record reviewed decision</button></form>`).join('')||'<p>No claims.</p>'}</section><section class="panel"><h2>Owner submissions and Business support</h2><p>Submission approval records review. It does not serve advertisements or apply protected menu/price facts.</p>${d.documents.map(r=>`<form id="request-${esc(r.id)}"><h3>${esc(r.kind)} · ${badge(r.state)}</h3><pre>${esc(JSON.stringify(r.data,null,2))}</pre><label>Decision<select name="decision"><option>Approved</option><option>Rejected</option></select></label><label class="stack">Review reason<textarea name="note" required></textarea></label><button ${r.state!=='Pending review'?'disabled':''}>Record submission review</button></form>`).join('')||'<p>No owner submissions.</p>'}</section><section class="panel"><h2>Shared issues and canonical facts</h2>${d.issues.map(i=>`<details id="issue-${esc(i.id)}"><summary>${esc(i.business)} · ${esc(i.field)} · ${esc(i.state)}</summary><p>Accepted fact</p><pre>${esc(JSON.stringify(i.current_fact,null,2))}</pre><h3>Linked workflows</h3>${i.links.map(l=>l.channel==='BURP'?`<p><a href="#case/${esc(l.reference)}">Investigate linked BURP case</a></p>`:l.channel==='COMMUNITY'?`<p><a href="#ops/verification/${esc(l.reference)}">Community task</a> · ${esc(l.requirement)} · ${esc(l.state)}</p>`:`<p>${esc(l.channel)} · ${esc(l.state)}</p>`).join('')}<pre>${esc(JSON.stringify(i.links,null,2))}</pre><h3>Accepted history</h3><pre>${esc(JSON.stringify(i.history,null,2))}</pre><form id="fact-${esc(i.id)}"><label class="stack">Accepted ${esc(i.field)} ${i.field==='hours'?'(structured JSON)':''}<textarea name="value" required></textarea></label><label class="stack">Evidence<textarea name="evidence" required></textarea></label><button>Accept through shared boundary</button></form></details>`).join('')||'<p>No shared issues.</p>'}</section><p id="boss-result" role="status"></p>`);
 const bind=(id,action,body)=>{document.getElementById(id).onsubmit=async e=>{e.preventDefault();try{await window.FeediaHosted.command(action,{...body,...Object.fromEntries(new FormData(e.target))});await bossWorkspace();toast('Shared decision saved.');}catch(error){document.querySelector('#boss-result').textContent=error.message;}};};
 for(const c of d.claims)bind('claim-'+c.id,'claim.review',{id:c.id,version:c.revision});
 for(const r of d.documents)bind('request-'+r.id,'request.review',{id:r.id,version:r.revision});
 for(const i of d.issues)document.getElementById('fact-'+i.id).onsubmit=async e=>{e.preventDefault();try{const b=Object.fromEntries(new FormData(e.target));if(i.field==='hours')b.value=JSON.parse(b.value);await window.FeediaHosted.command('fact.accept',{...b,issue:i.id,business_version:i.business_version,issue_revision:i.revision});await bossWorkspace();}catch(error){document.querySelector('#boss-result').textContent=error.message;}};
 document.querySelector('#boss-refresh').onclick=bossWorkspace;
 const anchor=location.hash.split('/').slice(1).join('/');if(anchor){const details=document.getElementById('issue-'+anchor);if(details){details.open=true;details.scrollIntoView();}}
}
function labNotice(){return '<p class="lab-notice">Real Supabase Auth identities. Employee grants, Business grants and consumer profiles are distinct. Every employee operation requires MFA. Passwords are never displayed or assigned by this console.</p>';}
function createUserPage(){shell('Users',`<a href="#employees">← Employees</a><h1>Grant employee access</h1>${labNotice()}<section class="panel"><p>Create or invite the real Auth account in the development Supabase Auth dashboard first. This console grants the existing Auth UUID; it does not create a local account or assign a shared password.</p><form id="create-user"><label class="stack">Existing Supabase Auth user UUID<input name="principal" required></label><label class="stack">Display name<input name="display_name" required maxlength="100"></label><label class="stack">Employee role<select name="role"><option>USER</option><option>ADMIN</option></select></label><label class="stack">Authorization reason<textarea name="reason" required></textarea></label><button class="primary">Grant employee access</button></form></section>`);document.querySelector('#create-user').onsubmit=async e=>{e.preventDefault();try{const r=await api('/api/users',Object.fromEntries(new FormData(e.target)));enums=await api('/api/enums');location.hash='user/'+r.user.user_id;}catch(error){toast(error.message,true);}};}
const originalEmployeeDetail=userDetail;
userDetail=async id=>{
 await originalEmployeeDetail(id);const f=document.querySelector('#reset-password');
 f.innerHTML='<h2>Supabase account recovery</h2><p>Send an account-recovery link to this employee’s verified Auth email. The recipient chooses their password. MFA remains required.</p><button>Send recovery email</button>';
 f.onsubmit=async e=>{e.preventDefault();if(!confirm('Send a Supabase account-recovery email to this employee?'))return;try{const current=await api('/api/users/'+encodeURIComponent(id));const r=await api('/api/users/'+encodeURIComponent(id)+'/action',{action:'recovery',version:current.version});const {error}=await window.FeediaHosted.client.auth.resetPasswordForEmail(r.recovery_email,{redirectTo:'https://feedia.llc/burp/'});if(error)throw error;toast('Supabase accepted the recovery request. Mailbox delivery is not independently confirmed.');}catch(error){toast(error.message,true);}};
};
async function operationsUsers(){shell('Users',`<h1>Users and Support</h1><section class="panel"><h2>Feedia Employees</h2><p>Real Auth identities, employee roles, revocation, activity, protected last Administrator and assignments.</p><a class="button-link" href="#employees">Manage employees</a></section><section class="panel"><h2>incrEdible Users / Subscribers</h2><p>Hosted public profiles, contributions, distinct factual acceptance and Credibility exceptions. Private device Taste/social state is not imported. Billing authority is not connected.</p><a class="button-link" href="#ops/consumers">Consumer support and Credibility</a></section><section class="panel"><h2>Business Owners / Managers</h2><p>Approved Business grants and pending claims remain separate from employee roles.</p><a class="button-link" href="#ops/business-accounts">Business account support</a> <a href="#BOSS">Review claims / Business submissions</a></section>`);}
async function opsAdministration(){const status=await api('/api/admin/status');shell('Administration',`<h1>Administration</h1><section class="panel"><h2>Development reset safeguards</h2><p>The established LAB reset implementation refuses remote/Supabase targets. This console cannot reset the shared project, erase Auth accounts or delete retained canonical records.</p><p>Reset arming: <strong>${status.reset_enabled?'Enabled':'Disabled — remote target refused'}</strong></p><button id="reset-inspect">Inspect reset policy and scope</button><div id="reset-workspace"></div></section><section class="panel"><h2>Shared operations export</h2><p>Download an administrator-authorized read-only operations report. BOSS, BURP and the app already use shared records; this export is not a synchronization mechanism.</p><button id="export-snapshot">Export shared operations report</button></section><section class="panel"><h2>Retained accountability</h2><p>Current facts and active unresolved work are durable. Resolved ordinary proposals are discarded; minimal contribution credits and security/accountability records remain. Source working data is temporary.</p><a href="#System%20Health">Inspect system health</a></section>`);document.querySelector('#reset-inspect').onclick=()=>{document.querySelector('#reset-workspace').innerHTML=opsJSON(status);};document.querySelector('#export-snapshot').onclick=async()=>{try{const data=await api(opsURL('export'));const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='burp-shared-operations.json';a.click();URL.revokeObjectURL(url);}catch(error){toast(error.message,true);}};}
async function hostedOperationalSection(section){const d=await api('/api/system');shell(section,`<h1>${esc(section)}</h1><p class="lab-notice">Live shared development records. Unsupported providers and delivery channels are labeled explicitly.</p><div class="cards">${[['Canonical Businesses',d.canonical_businesses],['Open BOSS claims',d.pending_claims],['Owner submissions',d.pending_requests],['Protected overrides',d.protected_overrides]].map(([label,value])=>`<div class="card"><span>${esc(label)}</span><strong>${value}</strong></div>`).join('')}</div>${section==='Data Quality'?`<section class="panel flush"><h2 class="panel-title">Unresolved data quality and identity work</h2>${caseTable(d.unresolved)}</section>`:section==='Growth'?'<section class="panel"><h2>Growth operations</h2><p>Advertisement drafts and reviewed submissions are available in BOSS administration. Ad serving, billing and marketing delivery are not connected; no impressions or delivery counts are invented.</p><a href="#BOSS">Open Business submissions</a></section>':`<section class="panel"><h2>Backend and safeguards</h2>${opsJSON(d)}<h2>Ingestion checkpoints</h2>${runTable(d.jobs)}</section>`}`);bindCases();bindRuns();}
const originalRoute=route;
route=async()=>{if(!user)return;const raw=decodeURIComponent(location.hash.slice(1)||'Overview');try{if(raw==='BOSS'||raw.startsWith('BOSS/')||raw==='Business Updates')return await bossWorkspace();if(raw==='Credibility')return await opsAccounts('consumer');if(['Data Quality','Growth','System Health'].includes(raw))return await hostedOperationalSection(raw);if(raw==='Reports & Moderation')return await opsQueue('moderation');return await originalRoute();}catch(error){showError(error);}};
window.removeEventListener('hashchange',originalRoute);window.addEventListener('hashchange',route);
// Ingestion runs on its explicitly activated database schedule. Merely opening
// an administrative tab must not execute ingestion checkpoints.
function opsEvidence(refs){return [...new Set(refs.filter(v=>typeof v==='string'))].map(ref=>`<div class="evidence" data-hosted-media="${esc(ref)}"><p>${esc(ref)}</p><p>Loading referenced private evidence…</p></div>`).join('');}
function opsBindEvidence(){document.querySelectorAll('[data-hosted-media]').forEach(async mount=>{try{const ref=mount.dataset.hostedMedia;const data=await window.FeediaHosted.rpc('fd_burp_evidence',{reference:ref});if(!data)throw Error('Referenced media bytes have not been acquired into the hosted evidence store.');const signed=await window.FeediaHosted.client.storage.from(data.bucket).createSignedUrl(data.object,60);if(signed.error)throw Error('Evidence bytes unavailable; inspect the storage binding.');const element=document.createElement(/\.(mp4|mov)$/i.test(data.object)?'video':'img');if(element.tagName==='VIDEO'){element.controls=true;element.preload='none';}else{element.alt='Inspected private evidence';element.className='ops-evidence';}element.src=signed.data.signedUrl;mount.lastElementChild.replaceWith(element);}catch(error){mount.lastElementChild.textContent=error.message;}});}
const originalOpsDetail=opsDetail;
opsDetail=async(kind,target)=>{
 await originalOpsDetail(kind,target);if(kind!=='verification')return;
 const d=await api(opsURL('verification',{target}));if(d.task.requirement!=='independent_media'||d.task.status==='resolved')return;
 const section=document.createElement('section');section.className='panel';section.innerHTML='<h2>Acquire independent evidence</h2><p>Attach actual inspected media for this exact Business. Acquisition does not establish an ordinary phone/hours fact or an unrelated Item association.</p><form id="hosted-evidence"><label class="stack">Acquired media<input name="file" type="file" accept="image/png,image/jpeg,image/webp,video/mp4,video/quicktime,application/pdf" required></label><label class="stack">Source, ownership and inspection evidence<textarea name="evidence" required></textarea></label><button>Store private evidence for review</button></form><p id="evidence-result" role="status"></p>';document.querySelector('.content').append(section);
 document.querySelector('#hosted-evidence').onsubmit=async e=>{e.preventDefault();const form=e.target,button=form.querySelector('button');button.disabled=true;let stored=false;try{const fields=new FormData(form),file=fields.get('file');if(!file?.size||file.size>12000000)throw Error('Choose an acquired file up to 12 MB.');const me=await window.FeediaHosted.client.auth.getUser();if(me.error)throw me.error;const object=me.data.user.id+'/'+crypto.randomUUID()+'/'+file.name.replace(/[^a-zA-Z0-9._-]/g,'_');const upload=await window.FeediaHosted.client.storage.from('burp-evidence').upload(object,file,{upsert:false,cacheControl:'0'});if(upload.error)throw upload.error;stored=true;await window.FeediaHosted.rpc('fd_burp_attach_media',{business_id:d.task.business,task_id:target,object_name:object,evidence:fields.get('evidence')});await opsDetail(kind,target);toast('Private acquired evidence stored; review the independent task decision.');}catch(error){document.querySelector('#evidence-result').textContent=(stored?'File stored but attribution failed; inspect the private storage object before retrying. ':'')+error.message;}finally{button.disabled=false;}};
};
function loginScreen(){app.innerHTML='<section class="login"><div class="wordmark">BURP</div><h2>Employee sign-in required</h2><p>The session or employee authorization changed. Sign in again with your real account and MFA.</p><button id="auth-restart">Sign out and sign in again</button></section>';document.querySelector('#auth-restart').onclick=async()=>{await window.FeediaHosted.client.auth.signOut();location.reload();};}
const originalCaseDetail=detail;
detail=async id=>{
 await originalCaseDetail(id);const c=current;if(!c.business_id)return;
 const closed=!['OPEN','IN_REVIEW','DEFERRED'].includes(c.status);const section=document.createElement('section');section.className='panel';section.id='scoped-record';
 section.innerHTML=`<h2>Canonical record and owned Location corrections</h2><p>Display attributes do not change canonical identity. Location edits require an explicitly selected Business-owned destination and its current revision. Accepted pin decisions update the coordinate for this exact owned published stop; schedule times and private notes remain intact.</p><form id="record-correction"><label class="stack">Ordinary record field<select name="field"><option value="name">Business display name</option><option value="services">Published service capabilities (JSON; null = Unknown)</option></select></label><label class="stack">Evidenced value<textarea name="value" required>${esc(c.record_name)}</textarea></label><label class="stack">Inspection / correction evidence<textarea name="note" required></textarea></label><button ${closed?'disabled':''}>Save protected record correction</button></form>${c.owned_locations.length?`<form id="location-correction"><h3>Address and map pin</h3><label class="stack">Exact owned Location<select name="location_id" required><option value="">Choose the evidenced destination</option>${c.owned_locations.map(l=>`<option value="${esc(l.id)}">${esc(l.data.label)} · ${esc(l.id)}</option>`).join('')}</select></label><label class="stack">Address / venue<input name="address" required></label><div class="pininputs"><label class="stack">Latitude (blank = Unknown)<input name="latitude" type="number" step="any" min="-90" max="90"></label><label class="stack">Longitude (blank = Unknown)<input name="longitude" type="number" step="any" min="-180" max="180"></label></div><label class="stack">Independent inspection / correction evidence<textarea name="note" required></textarea></label><button ${closed?'disabled':''}>Correct selected owned Location</button></form>`:'<p>No owned Location is attached to this Business; no destination is guessed.</p>'}`;
 document.querySelector('.content').append(section);
 const f=document.querySelector('#record-correction');f.elements.namedItem('field').onchange=()=>{f.elements.namedItem('value').value=f.elements.namedItem('field').value==='name'?c.record_name:JSON.stringify(c.record_services??null,null,2);};
 f.onsubmit=async e=>{e.preventDefault();try{const b=Object.fromEntries(new FormData(f));if(b.field==='services')b.value=JSON.parse(b.value);await api('/api/cases/'+id+'/action',{...b,action:'record_override',version:c.version,business_version:c.business_version});await detail(id);toast('Protected record correction saved.');}catch(error){toast(error.message,true);}};
 const lform=document.querySelector('#location-correction');if(lform){lform.elements.namedItem('location_id').onchange=()=>{const l=c.owned_locations.find(l=>l.id===lform.elements.namedItem('location_id').value);for(const k of ['address','latitude','longitude'])lform.elements.namedItem(k).value=l?.data[k]??'';};lform.onsubmit=async e=>{e.preventDefault();try{const b=Object.fromEntries(new FormData(lform)),l=c.owned_locations.find(l=>l.id===b.location_id);if(!l)throw Error('Choose the evidenced owned Location.');if(!confirm('Apply this reviewed factual Location correction? The original pin and decision will be preserved.'))return;await api('/api/cases/'+id+'/action',{...b,action:'location_override',confirmed:true,version:c.version,business_version:c.business_version,location_version:l.revision});await detail(id);toast('Selected owned Location corrected.');}catch(error){toast(error.message,true);}};}
};

'use strict';
// Extend the retained BURP shell. Facts are answered at their case/task.
function humanValue(field,value){
 if(value==null)return 'Unknown';
 if(field==='price')return value.currency==='USD'&&Number.isSafeInteger(Number(value.amount_minor))?new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(value.amount_minor)/100):'Unknown';
 if(field==='menu_item')return `${value.name||'Item'}: ${nice(value.state)}`;
 if(field==='nutrition')return [value.serving,...(value.nutrients||[]).map(n=>`${nice(n.key)}: ${n.amount} ${n.unit}`),`Ingredients: ${readableFacts(value.ingredients)}`,`Allergens: ${readableFacts(value.allergens)}`,`Dietary facts: ${readableFacts(value.dietary)}`].join('\n');
 if(['ingredients','allergens','dietary'].includes(field))return readableFacts(value);
 if(field==='menu')return value?.status==='observed'?`Observed menu: ${value.source}\n${(value.items||[]).map(i=>i.name||'Unnamed observed Item').join('\n')}`:'Unknown';
 if(field==='phone'){const raw=String(value),digits=raw.replace(/\D/g,'');return digits.length===11&&digits[0]==='1'?`+1 ${digits.slice(1,4)}-${digits.slice(4,7)}-${digits.slice(7)}`:raw;}
 if(field==='pin')return `${Number(value.latitude).toFixed(7)}, ${Number(value.longitude).toFixed(7)}`;
 if(typeof value==='string')return value;
 if(field==='hours'&&!(value.normalHours||[]).some(d=>d.isClosed||(d.intervals||[]).length))return 'Unknown';
 if(field==='hours')return (value.normalHours||[]).map(d=>`${nice(d.day)}: ${hrsSay(d)}`).join('\n');
 return Object.entries(value).map(([k,v])=>`${nice(k)}: ${Array.isArray(v)?v.join(', '):String(v??'Unknown')}`).join('\n');
}
function humanSource(q){const s=q?.source||{},p=s.provider;let title=p==='FSQ'?'Foursquare':p==='FIRST_PARTY'?'Official Business location page':p||'Source not recorded';if(s.url?.includes('locations.tacobell.com'))title='Taco Bell official location page';return `<p class="muted">Source: ${esc(title)} ${s.url?safeLink(s.url):''}<br>Observed: ${esc(dateLabel(s.observed||q?.created_at))}</p>`;}
function humanHistory(history){return `<details class="panel"><summary>History and technical details</summary>${opsHistory(history||[])}</details>`;}
const factualTitle=(q,verify=false)=>verify?(q.field==='pin'?'Confirm map location':`Verify ${q.field==='phone'?'phone number':q.field}`):(q.field==='pin'?'Resolve map location discrepancy':`Resolve conflicting ${q.field}`);
function factualPanel(q,verify=false){const pending=q.state==='Pending',admin=user.role==='ADMIN';return `<section class="panel human-decision" id="human-decision"><h2>${esc(factualTitle(q,verify))}</h2>${q.context?`<p>${q.context.scope==='brand'?'Shared Brand facts · ':''}${esc([q.context.serving,q.context.size,q.context.provider,q.context.service].filter(Boolean).join(' · '))}</p>`:''}${q.address?`<p>${esc(q.address)}</p>`:''}<p>${verify?(q.effective?'Confirm whether this provisional value is correct.':'Compare the existing fact with the suggested update.'):(q.effective?'The proposed value is active provisionally. You can confirm it or restore the previous value.':'Choose the supported value. Your decision also reconciles linked Verification.')}${q.disputed?' Independent evidence disagrees; administrator review is required.':''}${q.requires_admin?' This protected fact requires administrator approval.':''}</p><div class="human-decision-body"><div class="human-fact-area"><div class="human-comparison">${(verify&&q.effective?[['Value to verify',q.proposed]]:[[q.effective?'Previous':'Current',q.original],['Proposed',q.proposed]]).map(([label,v])=>`<article><h3>${label}</h3><p class="human-value">${esc(humanValue(q.field,v))}</p>${['Current','Previous'].includes(label)?'<p class="muted">Current accepted state is compared with this active proposal.</p>':humanSource(q)}</article>`).join('')}</div><div data-human-map></div>${q.field==='pin'&&q.displacement_m!=null?`<p>Displacement: ${Number(q.displacement_m).toFixed(1)} metres</p>`:''}</div><div class="human-answer-area">${!pending?`<p>${esc(q.state)}${q.decision?.reason?' · '+esc(q.decision.reason):''}</p>${q.state==='Resolved'?'<h3>Accepted value</h3><p class="human-value">'+esc(humanValue(q.field,q.active))+'</p>':''}`:`<div class="human-actions">${verify?(q.proposed==null?'':'<button data-answer="confirm" class="primary">Confirm</button><button data-answer="incorrect">Incorrect</button>'):`<button data-choice="original" ${!admin?'disabled':''}>${q.effective?'Restore Previous':'Keep Current'}</button><button data-choice="proposed" class="primary" ${!admin?'disabled':''}>${q.effective?'Confirm Active':'Accept Proposed'}</button>`}<button data-edit-value ${!admin&&!verify?'disabled':''}>${q.field==='pin'?'Correct Location':q.field==='phone'&&verify?'Enter Correct Phone':'Correct Value'}</button>${verify?'<button data-answer="cannot_verify">Cannot Verify</button>':'<button data-case-defer>Defer</button>'}</div><div data-value-editor hidden></div><label class="stack">Evidence / reason<textarea data-human-reason required></textarea></label><label class="human-confirm"><input data-human-confirm type="checkbox"> I confirm this factual decision</label>${!admin&&!verify?'<p>Administrator approval is required for factual resolution.</p>':''}`}<p data-human-result role="status"></p><details><summary>Responses (${q.votes?.length||0})</summary>${(q.votes||[]).map(v=>`<p>${v.choice==='proposed'?'Confirms proposal':v.choice==='original'?'Supports previous value':'Disagrees'} · ${esc(dateLabel(v.at))}</p>`).join('')||'<p>No independent responses yet.</p>'}</details></div></div></section>`;}
function bindFactual(q,{verify=false,task=null,reload}){
 const mount=document.querySelector('#human-decision');if(!mount)return;let editor=null,pending=null;
 if(q.field==='pin'){editor=window.FeediaMaps.pinEditor(mount.querySelector('[data-human-map]'),{original:verify&&q.effective?q.proposed:q.original,proposed:q.proposed,editable:false});mount.querySelectorAll('.map-panel h3').forEach((h,i)=>h.textContent=i?'Proposed':'Current');mount.querySelector('.map-help').textContent='Compare the locations. Choose Correct Location to move the proposed pin.';mount.querySelectorAll('[data-recenter]').forEach(b=>b.textContent='Recenter on Current');}
 const perform=async(choice,value)=>{const reason=mount.querySelector('[data-human-reason]').value,confirmed=mount.querySelector('[data-human-confirm]').checked;if(!reason.trim())throw Error('Describe the evidence or reason for your answer.');if(choice!=='cannot_verify'&&!confirmed)throw Error('Confirm this decision before saving.');
  let payload,name;const menuAddition=verify&&q.field==='menu'&&choice==='correct';if(menuAddition){name='fd_correction';payload={business:q.business,field:'menu_item',value,revision:q.business_revision,reason,confirmed,channel:user.role==='ADMIN'?'BURP':'incrEdible'};}else if(q.brand_review){name='fd_brand_fact_review';payload={id:q.id,revision:q.revision,choice,value,reason,confirmed};}else if(verify){name='fd_verification_answer';payload={task:task.id,revision:task.revision,proposal_revision:q.revision,fact_revision:q.active_revision,action:choice,value,reason,confirmed};}else{name='fd_correction';payload={id:q.id,revision:q.revision,choice,value,reason,confirmed};}
  const request=menuAddition?{action:'submit',body:payload}:q.brand_review?payload:verify?{body:payload}:{action:'resolve',body:payload},key=JSON.stringify(request);if(!pending||pending.key!==key)pending={key,id:crypto.randomUUID()};request.operation_id=pending.id;
  mount.querySelectorAll('button').forEach(b=>b.disabled=true);try{await window.FeediaHosted.rpc(name,{request});editor?.destroy();await reload();toast(choice==='cannot_verify'?'Response recorded; task remains open.':'Decision saved.');}catch(e){mount.querySelectorAll('button').forEach(b=>b.disabled=false);throw e;}
 };
 const run=fn=>async()=>{try{await fn();}catch(e){mount.querySelector('[data-human-result]').textContent=e.message;}};
 mount.querySelectorAll('[data-choice]').forEach(b=>b.onclick=run(()=>perform(b.dataset.choice)));
 mount.querySelectorAll('[data-answer]').forEach(b=>b.onclick=run(()=>perform(b.dataset.answer)));
 mount.querySelector('[data-case-defer]')?.addEventListener('click',()=>{document.querySelector('#note').value=mount.querySelector('[data-human-reason]').value;mutate('defer');});
 mount.querySelector('[data-edit-value]')?.addEventListener('click',()=>{const target=mount.querySelector('[data-value-editor]');target.hidden=false;
  if(q.field==='pin'){editor?.destroy();editor=window.FeediaMaps.pinEditor(mount.querySelector('[data-human-map]'),{original:q.original,proposed:q.proposed,editable:true});target.innerHTML='<p>Move the proposed map to the correct destination.</p><label>Latitude<input data-lat type="number" step="any" min="-90" max="90"></label><label>Longitude<input data-lon type="number" step="any" min="-180" max="180"></label><button data-save-value>Save Correct Location</button>';for(const [attr,key]of [['lat','latitude'],['lon','longitude']])target.querySelector(`[data-${attr}]`).value=q.proposed?.[key]??'';
  }else if(['price','nutrition','ingredients','allergens','dietary','menu_item'].includes(q.field)){target.innerHTML=typedFactEditor(q.field,q.proposed||q.active,q.context)+'<button data-save-value>Save Correct Value</button>';
  }else if(q.field==='menu'){target.innerHTML='<p>Add a missing canonical local Item. Full source menus remain temporary acquisition material.</p>'+typedFactEditor('menu_item',{state:'observed_offered'})+'<button data-save-value>Add Missing Item</button>';
  }else if(q.field==='hours'){target.innerHTML=hoursEditor(q.proposed)+'<button data-save-value>Save Correct Value</button>';}
  else if(q.field==='services'){target.innerHTML=servicesEditor(q.proposed)+'<button data-save-value>Save Correct Value</button>';}
  else{target.innerHTML=`<label class="stack">Correct ${esc(q.field)}<input data-new-value type="${q.field==='website'?'url':q.field==='phone'?'tel':'text'}" value="${esc(typeof q.proposed==='string'?q.proposed:'')}"></label><button data-save-value>Save Correct Value</button>`;}
  target.querySelector('[data-save-value]').onclick=run(()=>{let value;if(q.field==='pin'){const lat=target.querySelector('[data-lat]'),lon=target.querySelector('[data-lon]');value=lat.value!==String(q.proposed?.latitude??'')||lon.value!==String(q.proposed?.longitude??'')?{latitude:Number(lat.value),longitude:Number(lon.value)}:editor.value;if(!lat.value||!lon.value||!window.FeediaMaps.validPin(value))throw Error('Choose valid coordinates.');}else value=q.field==='menu'?readTypedFact(target,'menu_item'):readHumanInput(target,q.field);return perform(verify?'correct':'corrected',value);});
 });
}
// Hours are picked, not typed. Closing at or before the opening time means the next morning. Open 24 hours is midnight to midnight.
const hrsClock=t=>{const n=String(t).padStart(4,'0'),h=+n.slice(0,2);return `${h%12||12}:${n.slice(2)} ${h<12?'AM':'PM'}`;},hrsAll=i=>!!i.endDayOffset&&String(i.start)===String(i.end);
const hrsSay=d=>d.isClosed?'Closed':(d.intervals||[]).map(i=>hrsAll(i)?'Open 24 hours':`${hrsClock(i.start)}–${hrsClock(i.end)}${i.endDayOffset&&!/^0*$/.test(i.end)?' next day':''}`).join(', ')||'Unknown';
// Says when closing falls on the next day. Midnight doesn't need saying.
const hrsLate=(start,end)=>start&&end&&end<start&&end!=='0000'?'next day':'';
function hrsSet(i,day){
 const part=(t,name)=>{const n=t==null?'':String(t).padStart(4,'0'),m=n.slice(2),mins=[...new Set([...Array(12).keys()].map(k=>String(k*5).padStart(2,'0')).concat(m||[]))].sort(),pick=(v,now,label)=>`<option value="${v}" ${v===now?'selected':''}>${label}</option>`;
  return `<select data-hrs="${name}h" aria-label="${day} ${name==='o'?'opens':'closes'}, hour"><option value="">Hour</option>${[...Array(24).keys()].map(h=>pick(String(h).padStart(2,'0'),n.slice(0,2),`${h%12||12} ${h<12?'AM':'PM'}`)).join('')}</select><select data-hrs="${name}m" aria-label="${day} ${name==='o'?'opens':'closes'}, minutes">${mins.map(v=>pick(v,m,':'+v)).join('')}</select>`;};
 return `<span class="hrs-set" data-hrs-set>${part(i?.start,'o')}<span>to</span>${part(i?.end,'c')}<small data-hrs-next>${i?hrsLate(String(i.start).padStart(4,'0'),String(i.end).padStart(4,'0')):''}</small><button type="button" data-hrs-drop aria-label="Remove these ${day} hours" title="Remove these hours">×</button></span>`;
}
function hoursEditor(v){return `<div class="hrs">${['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'].map(day=>{
 const d=v?.normalHours?.find(d=>d.day===day),list=d?.intervals||[],mode=d?.isClosed?'closed':list.some(hrsAll)?'all':list.length?'open':'',name=nice(day);
 return `<div class="hrs-day" data-hrs-day="${day}"><span class="hrs-name">${name.slice(0,3)}</span><select data-hrs="mode" aria-label="${name}">${[['','Not set'],['open','Open'],['all','Open 24 hours'],['closed','Closed']].map(([k,l])=>`<option value="${k}" ${k===mode?'selected':''}>${l}</option>`).join('')}</select><span class="hrs-sets" ${mode==='open'?'':'hidden'}>${(mode==='open'?list:[null]).map(i=>hrsSet(i,name)).join('')}<button type="button" data-hrs-add title="Add a second set of hours, for a day that closes in between">+</button></span></div>`;}).join('')}</div>`;}
const hrsRead=set=>{const g=k=>set.querySelector(`[data-hrs=${k}]`).value,at=x=>g(x+'h')&&g(x+'h')+g(x+'m');return {start:at('o'),end:at('c')};};
function readHours(target){return {normalHours:[...target.querySelectorAll('[data-hrs-day]')].map(el=>{
 const day=el.dataset.hrsDay,name=nice(day),mode=el.querySelector('[data-hrs=mode]').value;
 if(mode==='all')return {day,isClosed:false,intervals:[{start:'0000',end:'0000',endDayOffset:1}]};
 if(mode!=='open')return {day,isClosed:mode==='closed'?true:null,intervals:[]};
 const intervals=[...el.querySelectorAll('[data-hrs-set]')].map(s=>{const {start,end}=hrsRead(s);
  if(!start||!end)throw Error(`Pick when ${name} opens and closes.`);
  if(start===end)throw Error(`${name} opens and closes at the same time. Pick “Open 24 hours” if it never closes.`);
  return {start,end,...(end<start?{endDayOffset:1}:{})};}).sort((a,b)=>a.start<b.start?-1:1);
 if(intervals.some((i,n)=>n&&(intervals[n-1].endDayOffset||i.start<intervals[n-1].end)))throw Error(`${name}’s two sets of hours overlap.`);
 return {day,isClosed:false,intervals};})};}
document.addEventListener?.('change',e=>{const day=e.target.closest?.('[data-hrs-day]');if(!day)return;if(e.target.dataset.hrs==='mode')day.querySelector('.hrs-sets').hidden=e.target.value!=='open';for(const s of day.querySelectorAll('[data-hrs-set]')){const t=hrsRead(s);s.querySelector('[data-hrs-next]').textContent=hrsLate(t.start,t.end);}});
document.addEventListener?.('click',e=>{const b=e.target.closest?.('[data-hrs-add],[data-hrs-drop]');if(!b)return;const day=b.closest('[data-hrs-day]');
 if(b.matches('[data-hrs-add]')){b.insertAdjacentHTML('beforebegin',hrsSet(null,nice(day.dataset.hrsDay)));b.previousElementSibling.querySelector('select').focus();}else{const add=day.querySelector('[data-hrs-add]');b.closest('[data-hrs-set]').remove();add.focus();}});
function servicesEditor(v){return Object.entries(v||{services:[]}).map(([k,a])=>`<label class="stack">${esc(nice(k))}<input data-service="${esc(k)}" value="${esc(a.join(', '))}"></label>`).join('');}
function menuEditor(v){return `<p>Add the source you inspected and the Item names shown on its menu. Missing prices remain Unknown.</p><label class="stack">Menu source<input data-menu-source value="${esc(v?.source||'')}"></label><label class="stack">Observed Item names (one per line)<textarea data-menu-items>${esc((v?.items||[]).map(i=>i.name).join('\n'))}</textarea></label>`;}
function readHumanInput(target,field){if(['price','nutrition','ingredients','allergens','dietary','menu_item'].includes(field))return readTypedFact(target,field);if(field==='menu'){const source=target.querySelector('[data-menu-source]').value.trim(),items=target.querySelector('[data-menu-items]').value.split('\n').map(name=>name.trim()).filter(Boolean).map(name=>({name}));if(!source||!items.length)throw Error('Provide the observed menu source and Item names.');return {status:'observed',source,items};}if(field==='hours')return readHours(target);if(field==='services')return Object.fromEntries([...target.querySelectorAll('[data-service]')].map(el=>[el.dataset.service,el.value.split(',').map(s=>s.trim()).filter(Boolean)]));return target.querySelector('[data-new-value]').value;}
// A case that asks WHICH Business this is has no Business to show. The acquired
// record is already on the case as evidence, so show that instead of Unknowns.
//
// Evidence arrives in four shapes, depending on which path raised the case:
//   * a nested `row` beside a schema.org `address` object
//   * that same structure nested one level down under `source`, with
//     canonical_name / prior_name alongside it
//   * a near-empty record whose real content is a JSON string in
//     source.evidence_text
//   * a flat source record using that source's own names: tel, locality,
//     region, and `address` as a plain street string
//
// Reading only the first left 1,697 cases rendering nothing at all and several
// hundred more showing a name above four Unknowns. Rather than guess at one
// nesting, collect every object that could carry fields and take the first
// real value for each.
function evidenceLayers(p){
 const out=[],add=o=>{if(o&&typeof o==='object'&&!Array.isArray(o))out.push(o);};
 add(p.row);add(p);
 if(p.source&&typeof p.source==='object'){add(p.source.row);add(p.source);}
 const texts=[p.source,p.row&&p.row.source,p.source&&p.source.row&&p.source.row.source];
 for(const s of texts){
  const t=s&&typeof s==='object'?s.evidence_text:null;
  if(typeof t==='string'&&t.trim().startsWith('{')){try{add(JSON.parse(t));}catch(_){}}
 }
 return out;
}
function evidenceValue(layers,...keys){
 for(const layer of layers)for(const key of keys){
  const v=layer[key];
  if(typeof v==='string'&&v.trim()!=='')return v;
  if(typeof v==='number'&&Number.isFinite(v))return v;
 }
 return null;
}
function evidencePin(layers){
 for(const l of layers)if(Number.isFinite(+l.latitude)&&Number.isFinite(+l.longitude)&&!(+l.latitude===0&&+l.longitude===0))
  return {latitude:+l.latitude,longitude:+l.longitude};
 return null;
}
function evidenceHours(layers){
 for(const l of layers){
  if(Array.isArray(l.published_hours)&&l.published_hours.length)
   return l.published_hours.filter(h=>!h.service).map(h=>`${h.dayOfWeek} ${h.opens}-${h.closes}`).join(' \u00b7 ')||null;
  const normal=l.hours&&Array.isArray(l.hours.normalHours)?l.hours.normalHours:null;
  if(normal&&normal.length)return normal.map(d=>{
   if(d.isClosed)return `${d.day} closed`;
   const i=(d.intervals||[])[0];
   return i?`${d.day} ${i.start}-${i.end}`:null;
  }).filter(Boolean).join(' \u00b7 ')||null;
  if(typeof l.hours==='string'&&l.hours.trim())return l.hours;
 }
 return null;
}
function evidenceIdentity(c){
 for(const e of c.evidence||[]){
  const p=e.payload||{},layers=evidenceLayers(p);
  const addrObj=layers.map(l=>l.address).find(v=>v&&typeof v==='object')||{};
  const addrText=layers.map(l=>l.address).find(v=>typeof v==='string'&&v.trim())||null;
  // The source's street field is not reliably a street. Of the FSQ records in
  // the queue, 109 hold a bare street, 3 hold the whole address, and 429 hold
  // nothing. Rather than guess which, keep what the source gave and append
  // only the parts it did not already say.
  const street=evidenceValue(layers,'street')||addrObj.streetAddress||addrText||null;
  const city=evidenceValue(layers,'city','locality')||addrObj.addressLocality||null;
  const region=evidenceValue(layers,'state','region')||addrObj.addressRegion||null;
  const zip=evidenceValue(layers,'postcode')||addrObj.postalCode||null;
  const name=evidenceValue(layers,'name','canonical_name');
  const prior=evidenceValue(layers,'prior_name');
  const out={
   name:name,
   priorName:(prior&&prior!==name)?prior:null,
   address:(function(){
    const base=street?String(street).trim():'';
    // Only the comma-separated parts after the street count as already said.
    // A plain substring test drops the city out of "11890 Hialeah Gardens
    // Blvd", where it is part of the street name rather than a repeat.
    const segs=base.split(',').slice(1).map(s=>s.trim().toLowerCase()).filter(Boolean);
    const said=v=>{const n=String(v).trim().toLowerCase();
     return segs.some(s=>s===n||s.startsWith(n+' ')||s.endsWith(' '+n));};
    const extra=[city,region,zip].filter(v=>v&&!said(v));
    return [base,...extra].filter(Boolean).join(', ')||null;
   })(),
   phone:evidenceValue(layers,'phone','tel'),
   website:evidenceValue(layers,'website','canonical_key')||(layers.map(l=>l.source).find(s=>s&&typeof s==='object'&&s.url)||{}).url||null,
   storeId:evidenceValue(layers,'store_id','fsq_place_id','id'),
   hours:evidenceHours(layers),
   pin:evidencePin(layers),
   source:e.source_type||null
  };
  if(out.name||out.address||out.phone||out.priorName||out.storeId)return out;
 }
 return null;
}
function evidenceSummary(ev){
 const map=ev.pin&&window.FeediaMaps?window.FeediaMaps.googleMaps(ev.pin):null;
 return `<section class="panel"><h2>Acquired record</h2>`
  +`<p class="muted">No Business has been selected yet. This is what the source supplied.</p>`
  +`<p><strong>${esc(ev.name||'Name Unknown')}</strong></p>`
  +(ev.priorName?`<p class="muted">Previously known as ${esc(ev.priorName)}</p>`:'')
  +(ev.address?`<p>${esc(ev.address)}</p>`:'')
  +`<dl>`
  +`<dt>Phone</dt><dd>${esc(humanValue('phone',ev.phone))}</dd>`
  +`<dt>Website</dt><dd>${ev.website?safeLink(ev.website):'Unknown'}</dd>`
  +`<dt>Store ID</dt><dd>${esc(ev.storeId||'Unknown')}</dd>`
  +`<dt>Hours</dt><dd class="human-value">${esc(ev.hours||'Unknown')}</dd>`
  +`<dt>Source</dt><dd>${esc(ev.source||'Unknown')}</dd>`
  +(map?`<dt>Map</dt><dd>${safeLink(map,'Open map ↗')}</dd>`:'')
  +`</dl></section>`;
}
function businessSummary(b,c={}){const locations=b.locations||[];
 if(!b.name&&!locations.length){const ev=evidenceIdentity(c);if(ev)return evidenceSummary(ev);}
 return `<section class="panel"><h2>Business details</h2><p>${esc(b.name||c.display_name||'Business')}</p>${locations.map(l=>`<p>${esc(l.data?.address||'Address Unknown')}</p>`).join('')}<dl><dt>Phone</dt><dd>${esc(humanValue('phone',b.phone))}</dd><dt>Website</dt><dd>${b.website?safeLink(b.website):'Unknown'}</dd><dt>Hours</dt><dd class="human-value">${esc(humanValue('hours',b.hours))}</dd></dl>${user.role==='ADMIN'?'<button data-edit-business>Edit Business Details</button>':''}<div data-business-editor></div></section>`;}
function bindBusinessEditor(b,reload){document.querySelector('[data-edit-business]')?.addEventListener('click',()=>{const mount=document.querySelector('[data-business-editor]'),locations=b.locations||[];mount.innerHTML=`<form data-business-form><label class="stack">Detail<select name="field">${['name','phone','website','hours','services',...(locations.length?['address','pin']:[])].map(f=>`<option>${f}</option>`).join('')}</select></label><div data-business-input></div><label class="stack">Evidence / reason<textarea name="reason" required></textarea></label><label class="human-confirm"><input name="confirmed" type="checkbox" required> I confirm this change</label><button>Save Business Details</button></form><p role="status" data-business-result></p>`;const form=mount.querySelector('form');let locationId=locations.length===1?locations[0].id:null,pending=null;
 const draw=()=>{const f=form.elements.field.value,target=mount.querySelector('[data-business-input]');target.innerHTML=(['pin','address'].includes(f)&&locations.length>1?`<label>Location<select data-location><option value="">Choose the destination</option>${locations.map(l=>`<option value="${esc(l.id)}" ${l.id===locationId?'selected':''}>${esc(l.data.label||l.data.address)}</option>`).join('')}</select></label>`:'');const l=locations.find(l=>l.id===locationId),v=['pin','address'].includes(f)?l?.data?.[f]:b[f];if(f==='pin')target.innerHTML+=`<p>${esc(l?.data?.address||'Choose the affected Location')}</p><label>Latitude<input data-lat type="number" step="any" value="${esc(l?.data?.latitude??'')}"></label><label>Longitude<input data-lon type="number" step="any" value="${esc(l?.data?.longitude??'')}"></label>`;else target.innerHTML+=f==='hours'?hoursEditor(v):f==='services'?servicesEditor(v):`<label class="stack">${esc(nice(f))}<input data-new-value value="${esc(v??'')}"></label>`;target.querySelector('[data-location]')?.addEventListener('change',e=>{locationId=e.target.value;draw();});};form.elements.field.onchange=draw;draw();form.onsubmit=async e=>{e.preventDefault();try{const f=form.elements.field.value,l=locations.find(l=>l.id===locationId);if(['pin','address'].includes(f)&&!l)throw Error('Choose the affected Location.');const value=f==='pin'?{latitude:Number(form.querySelector('[data-lat]').value),longitude:Number(form.querySelector('[data-lon]').value)}:readHumanInput(form,f),body={business:b.id||b.business_id,field:f,value,location:['pin','address'].includes(f)?l.id:null,revision:['pin','address'].includes(f)?l.revision:b.fact_revisions?.[f]||0,business_revision:b.version||b.revision,reason:form.elements.reason.value,confirmed:form.elements.confirmed.checked};const key=JSON.stringify(body);if(!pending||key!==pending.key)pending={key,id:crypto.randomUUID()};await window.FeediaHosted.rpc('fd_business_edit',{request:{body,operation_id:pending.id}});await reload();toast('Business details saved.');}catch(e){mount.querySelector('[data-business-result]').textContent=e.message;}};});}
// Replace the appended technical record editor with one focused case presentation.
detail=async id=>{
 const c=await api('/api/cases/'+id);current=c;const closed=!['OPEN','IN_REVIEW','DEFERRED'].includes(c.status);if(c.manual_food)return manualFoodDetail(c,closed);
 const all=c.business_id?await window.FeediaHosted.rpc('fd_corrections',{business_id:c.business_id}):[],q=c.question||all.find(x=>x.case===id&&x.state==='Pending'),b=c.business_id?await window.FeediaHosted.rpc('fd_public_business',{business_id:c.business_id}):{};
 const verificationOnly=closed&&q?.state==='Pending'&&c.resolution==='Verification only'&&user.role==='ADMIN',linkedTask=verificationOnly?(await api(opsURL('verification',{target:q.task}))).task:null,displayQuestion=closed&&q?.state==='Pending'&&!verificationOnly?{...q,state:'Awaiting Verification'}:q;
 shell('Cases',`<a href="#Cases">← BURP Queue</a><div class="heading"><div><h1>${esc(c.display_name||c.brand_name||'Business identity review')}</h1><p>${esc(q?factualTitle(q,verificationOnly):c.issue_summary)}</p><p>${badge(c.priority)} ${badge(c.status)} · ${esc(age(c.created_at))} old · Assigned to ${esc(enums.administrators.find(a=>a.user_id===c.assigned_to_user_id)?.display_name||'Unassigned')}</p></div></div>${q?factualPanel(displayQuestion,verificationOnly):`<section class="panel human-decision"><h2>${esc(c.issue_summary)}</h2><p>${esc(c.recommended_resolution)}</p>${c.blocking?'<p>Resolve the identity or minimum-data question through the linked ingestion record below.</p>':''}${c.affected_fields.map(f=>`<h3>${esc(nice(f))}</h3><p>Current: ${esc(humanValue(f,c.active_fields.find(x=>x.field===f)?.active_value))}</p>${c.candidates.filter(x=>x.field===f).map(v=>`<p>Alternative: ${esc(humanValue(f,v.value))}<br>${esc(v.evidence_summary)}</p>`).join('')}`).join('')}${c.ingestion_jobs.map(j=>`<p><a href="#ingestion/${esc(j.id)}">Review ingestion decision</a></p>`).join('')}${!closed&&!c.blocking?'<button data-generic-resolve>Resolve — no data change</button>':''}</section>`}<div class="detail-grid"><div>${businessSummary(b,c)}${c.verification_links?.length?`<details class="panel"><summary>Linked Verification (${c.verification_links.length})</summary>${c.verification_links.map(l=>`<p><a href="#ops/verification/${esc(l.task_id)}">View Verification task</a></p>`).join('')}</details>`:''}<details class="panel"><summary>Evidence and technical details</summary><p>${esc(c.system_decision)}</p><p>${esc(c.decision_reason)}</p>${c.evidence.map(e=>`<details><summary>${esc(e.summary||e.source_type)}</summary>${opsJSON(e.payload)}</details>`).join('')}${opsJSON({relationships:c.relationships,case:id,origin:c.origin})}</details>${humanHistory(c.audit)}</div><section class="panel"><h2>Case controls</h2><label class="stack">Assigned to<select id="assignee">${opts(enums.administrators.map(a=>({value:a.user_id,label:a.display_name})),c.assigned_to_user_id,'Unassigned')}</select></label><button id="assign" ${closed?'disabled':''}>Assign</button><label class="stack">Raise priority<select id="priority">${opts(enums.priorities.filter(p=>enums.priorities.indexOf(p)<enums.priorities.indexOf(c.priority)),null,'Choose higher priority')}</select></label><button id="escalate" ${closed?'disabled':''}>Raise priority</button><label class="stack">Note<textarea id="note"></textarea></label><button id="save-note">Add note</button><div class="human-actions"><button data-review ${closed?'disabled':''}>Start Review</button>${!q?`<button data-defer ${closed?'disabled':''}>Defer</button>`:''}</div>${closed?`<p>${esc(c.resolution||c.status)} · ${esc(c.resolution_notes||'')}</p>`:''}</section></div>`);
 document.querySelector('#assign').onclick=()=>mutate('assign',{assigned_to_user_id:document.querySelector('#assignee').value});document.querySelector('#escalate').onclick=()=>mutate('escalate',{priority:document.querySelector('#priority').value});document.querySelector('#save-note').onclick=()=>mutate('note');document.querySelector('[data-review]').onclick=()=>mutate('review');document.querySelector('[data-defer]')?.addEventListener('click',()=>mutate('defer'));document.querySelector('[data-generic-resolve]')?.addEventListener('click',()=>mutate('no_action'));
 if(q)bindFactual(displayQuestion,{verify:verificationOnly,task:linkedTask,reload:()=>detail(id)});bindBusinessEditor(b,()=>detail(id));
};
const legacyHumanOpsDetail=opsDetail;
opsDetail=async(kind,target)=>{
 if(kind!=='verification')return legacyHumanOpsDetail(kind,target);
 const d=await api(opsURL(kind,{target})),t=d.task,q=d.question;
 if(t.requirement!=='fact')return legacyHumanOpsDetail(kind,target);
 const question=q||{field:t.type,proposed:d.business[t.type],active:d.business[t.type],effective:true,state:t.status==='resolved'?'Resolved':t.status==='superseded'?'Superseded':'Pending',votes:[],active_revision:d.business.fact_revisions?.[t.type]||d.business.locations?.find(l=>l.id===t.location)?.revision||0,source:{provider:'Existing Business record'}};
 shell('Cases',`<a href="#Cases">← Cases</a><h1>${esc(d.business.name||t.business_name)}</h1><p>${esc(t.subject)} · ${badge(t.priority)} ${badge(t.status)} · ${esc(age(t.created))} old</p>${factualPanel(question,true)}<div class="detail-grid"><div>${businessSummary(d.business)}${d.case_links.length?`<details class="panel"><summary>Linked cases</summary>${d.case_links.map(l=>`<p><a href="#case/${esc(l.case_id)}">View case</a></p>`).join('')}</details>`:''}${humanHistory(d.fact_history)}</div><div>${opsWorkflow(d)}</div></div>`);
 bindFactual(question,{verify:true,task:t,reload:()=>opsDetail(kind,target)});bindBusinessEditor(d.business,()=>opsDetail(kind,target));opsBindAction(document.querySelector('#ops-workflow'),kind,target,d.workspace_version,()=>opsDetail(kind,target),()=>({action:'workflow'}));
};
// Tasks are listed on the Cases page. Old links to the Verification page go there.
const verificationNav=nav.indexOf('Verification');if(verificationNav>=0)nav.splice(verificationNav,1);
// Duplicate Business Updates navigation already routes to BOSS administration.
const businessUpdatesNav=nav.indexOf('Business Updates');if(businessUpdatesNav>=0)nav.splice(businessUpdatesNav,1);
const legacyHumanQueue=opsQueue;
opsQueue=async kind=>{
 if(kind!=='verification')return legacyHumanQueue(kind);
 location.hash='Cases';
};
const originalHumanAdministration=opsAdministration;
opsAdministration=async()=>{await originalHumanAdministration();const policy=await window.FeediaHosted.rpc('fd_pin_policy'),section=document.createElement('section');section.className='panel';section.innerHTML=`<h2>Map location assessment</h2><p>These distance bands help distinguish routine confirmation from a location discrepancy. They do not establish Business identity.</p><form data-pin-policy><label class="stack">Routine distance (metres)<input name="good_distance_m" type="number" min="1" max="1000" required value="${policy.good_distance_m}"></label><label class="stack">Material distance (metres)<input name="bad_distance_m" type="number" min="2" max="100000" required value="${policy.bad_distance_m}"></label><label class="stack">Reason<textarea name="reason" required></textarea></label><label class="human-confirm"><input name="confirmed" type="checkbox" required> Confirm assessment policy</label><button>Save assessment policy</button></form><p role="status" data-pin-policy-result></p>`;document.querySelector('.content').append(section);section.querySelector('form').onsubmit=async e=>{e.preventDefault();const f=e.target;try{await window.FeediaHosted.rpc('fd_pin_policy',{settings:{good_distance_m:Number(f.elements.good_distance_m.value),bad_distance_m:Number(f.elements.bad_distance_m.value),reason:f.elements.reason.value,confirmed:f.elements.confirmed.checked}});section.querySelector('[data-pin-policy-result]').textContent='Assessment policy saved.';}catch(e){section.querySelector('[data-pin-policy-result]').textContent=e.message;}};};
// BOSS administration keeps claims/submission review. Its old shared-fact form
// duplicated case/task decisions and could not reconcile pending proposals.
const originalHumanBoss=bossWorkspace;
bossWorkspace=async()=>{await originalHumanBoss();const section=[...document.querySelectorAll('.content section')].find(s=>s.querySelector('h2')?.textContent==='Shared issues and canonical facts');if(!section)return;const entries=[...section.querySelectorAll('details[id^="issue-"]')].map(d=>({title:d.querySelector('summary')?.textContent||'Business factual question',links:[...d.querySelectorAll('a')].filter(a=>/^#(?:case\/|ops\/verification\/)/.test(a.getAttribute('href'))).map(a=>({href:a.getAttribute('href'),label:a.getAttribute('href').startsWith('#case/')?'Review case':'View Verification task'}))}));section.innerHTML=`<h2>Business factual questions</h2><p>Answer factual questions directly in their case or task.</p>${entries.filter(e=>e.links.length).map(e=>`<p><strong>${esc(e.title)}</strong><br>${e.links.map(a=>`<a href="${esc(a.href)}">${a.label}</a>`).join(' · ')}</p>`).join('')||'<p>No linked factual questions.</p>'}<p><a href="#Cases">Cases</a></p>`;};

// Structured current-fact editors keep operator actions out of raw JSON.
function readableFacts(v){if(v==null)return 'Unknown';if(Array.isArray(v))return v.map(readableFacts).join('; ')||'Unknown';if(typeof v==='object')return Object.entries(v).map(([k,x])=>`${nice(k)}: ${readableFacts(x)}`).join(', ')||'Unknown';return String(v);}
function factLines(field,v){if(field==='ingredients')return (v||[]).map(x=>typeof x==='string'?x:x.name||x.text||'').filter(Boolean).join('\n');if(field==='allergens')return (v||[]).map(x=>typeof x==='string'?`contains: ${x}`:`${x.kind||Object.keys(x)[0]}: ${x.text||Object.values(x)[0]}`).join('\n');return Object.entries(v||{}).map(([k,x])=>`${k}: ${String(x)}`).join('\n');}
function typedFactEditor(field,v={},ctx={}){
 if(field==='price')return `<label class="stack">Current price (USD)<input data-price inputmode="decimal" value="${esc(v?.amount_minor==null?'':(Number(v.amount_minor)/100).toFixed(2))}" required></label><label><input data-zero type="checkbox" ${v?.explicit_zero?'checked':''}> Explicitly confirmed free Item</label>`;
 if(field==='menu_item')return `<label class="stack">Local Item name<input data-item-name value="${esc(v?.name||'')}"></label><label class="stack">Local availability<select data-item-state>${['observed_offered','observed_not_offered','temporarily_unavailable','unknown'].map(x=>`<option value="${x}" ${x===v?.state?'selected':''}>${esc(nice(x))}</option>`).join('')}</select></label>`;
 if(field==='nutrition')return `<label class="stack">Exact serving<input data-serving value="${esc(ctx?.serving||v?.serving||'')}" required readonly></label><label class="stack">Serving quantity<input data-serving-quantity type="number" min="0.001" step="any" value="${esc(v?.serving_quantity??'')}"></label><label class="stack">Serving unit<input data-serving-unit value="${esc(v?.serving_unit||'')}"></label><p>Published nutrient values only. A blank value remains Unknown.</p>${(v?.nutrients||[]).map(n=>`<label class="stack">${esc(nice(n.key))} (${esc(n.unit)})<input data-nutrient="${esc(n.key)}" data-unit="${esc(n.unit)}" data-daily-value="${esc(n.daily_value??'')}" type="number" min="0" step="any" value="${esc(n.amount??'')}"></label>`).join('')}${['ingredients','allergens','dietary'].map(f=>typedFactEditor(f,v?.[f])).join('')}`;
 return `<label class="stack">${esc(nice(field))}<textarea data-facts="${field}" placeholder="${field==='ingredients'?'One ingredient per line':field==='allergens'?'contains: milk or may_contain: wheat':'Explicit supported fact: true, false or unknown'}">${esc(factLines(field,v))}</textarea></label>`;
}
function readTypedFact(target,field){
 if(field==='price'){const raw=target.querySelector('[data-price]').value.trim();if(!/^\d+(?:\.\d{1,2})?$/.test(raw))throw Error('Enter a valid USD amount.');const amount_minor=Math.round(Number(raw)*100),explicit_zero=target.querySelector('[data-zero]').checked;if(!Number.isSafeInteger(amount_minor)||amount_minor===0&&!explicit_zero)throw Error('A zero price requires explicit confirmation.');return {amount_minor,currency:'USD',explicit_zero};}
 if(field==='menu_item')return {name:target.querySelector('[data-item-name]').value.trim(),state:target.querySelector('[data-item-state]').value};
 if(field==='nutrition'){const qty=target.querySelector('[data-serving-quantity]').value,unit=target.querySelector('[data-serving-unit]').value.trim();if(qty&&(!unit||Number(qty)<=0))throw Error('Positive quantity and serving unit required.');return {serving:target.querySelector('[data-serving]').value,serving_quantity:qty?Number(qty):null,serving_unit:unit||null,measurement:'published',nutrients:[...target.querySelectorAll('[data-nutrient]')].filter(el=>el.value!=='').map(el=>({key:el.dataset.nutrient,unit:el.dataset.unit,amount:Number(el.value),...(el.dataset.dailyValue?{daily_value:Number(el.dataset.dailyValue)}:{})})),ingredients:readTypedFact(target,'ingredients'),allergens:readTypedFact(target,'allergens'),dietary:readTypedFact(target,'dietary')};}
 const lines=target.querySelector(`[data-facts="${field}"]`).value.split('\n').map(x=>x.trim()).filter(Boolean);
 if(field==='ingredients')return lines.map(name=>({name}));
 if(field==='allergens')return lines.map(line=>{const m=line.match(/^(contains|may_contain|free_from|advisory):\s*(.+)$/);if(!m)throw Error('Use contains:, may_contain:, free_from: or advisory: with the explicit declaration.');return {kind:m[1],text:m[2]};});
 return Object.fromEntries(lines.map(line=>{const m=line.match(/^([^:]+):\s*(true|false|unknown)$/);if(!m)throw Error('Use explicit dietary fact: true, false or unknown.');return [m[1].trim(),m[2]==='unknown'?null:m[2]==='true'];}));
}
// The existing environment stays paused until a separate ingestion command.
const currentPersistenceShell=shell;
shell=function(section,html){currentPersistenceShell(section,html);if(section!=='Ingestion'||!window.FeediaHosted?.rpc)return;const content=document.querySelector('.content');window.FeediaHosted.rpc('fd_persistence_status').then(p=>{if(!content?.isConnected||p.acquisition_enabled)return;const banner=document.createElement('section');banner.className='panel';banner.innerHTML='<h2>Acquisition paused</h2><p>Source acquisition and processing are disabled. A separate Brand ingestion command is required to enable them.</p>';const previous=document.getElementById('iq-previous');if(previous)previous.before(banner);else content.prepend(banner);content.querySelectorAll('form:not(#iv-filter):not(#ops-filters):not(#brand-search) button,[data-executor-action],[data-iv-control],#iv-process-release').forEach(b=>b.disabled=true);}).catch(()=>{});};

/* The Cases page and the burp screen. Reads fd_burp_cases and fd_burp_case.
   Same store? goes through fd_burp_settle, with one final record per store that
   stays. Everything else goes through fd_burp_save: the burp's own answer, plus
   any other field changed on the store. Both remember what was turned down, so
   ingestion doesn't ask again. Combining deletes the other store for good.
   An answer without a proven path is shown greyed out, never as a live button. */
// The kinds come from the database: name, wording, and whether customers are asked them. A kind without a row goes by its own name.
let buKinds=[];
const buTakeKinds=list=>{if(list)buKinds=list.map(k=>[k.kind,k.name,k.says,k.heads[0]||'',k.heads[1]||'',k.asks]);};
const buKindName=k=>(buKinds.find(x=>x[0]===k)||['',k==='other'||!k?'Something else':nice(k)])[1];
const buKindRows=keys=>[...buKinds,...[...new Set(keys.map(buBase))].filter(k=>!buKinds.some(x=>x[0]===k)).map(k=>[k,buKindName(k),'','What it says','',''])];
const buLevels=['CRITICAL','HIGH','MEDIUM','LOW'],buSourceName={PLACE:'Airport or base list',FSQ:'Foursquare',ATP:'All the Places',OSM:'OpenStreetMap',CENSUS:'US Census',BRAND:'Brand website',FIRST_PARTY:'Brand website'};
// OpenStreetMap is there to compare with. Nothing on a store is taken from it (its license), so its values can't be picked.
const buLookOnly=c=>c?.provider==='OSM';
const buShort={PLACE:'List',FSQ:'FSQ',ATP:'ATP',OSM:'OSM',CENSUS:'Census',BRAND:'Brand',FIRST_PARTY:'Brand',ingestion:'Ours'};
const buBrandish=p=>/^(BRAND|FIRST_PARTY)/.test(p||''),buKey=p=>buBrandish(p)?'BRAND':p;
const buName=p=>buSourceName[buKey(p)]||p||'Unknown source',buTag=p=>buShort[buKey(p)]||'Ours';
const buActive=s=>['OPEN','IN_REVIEW','DEFERRED'].includes(String(s).toUpperCase());

// Comparing values --------------------------------------------------------------
const buWords={street:'st',road:'rd',avenue:'ave',boulevard:'blvd',drive:'dr',lane:'ln',parkway:'pkwy',highway:'hwy',court:'ct',plaza:'plz',place:'pl',square:'sq',circle:'cir',route:'rte',center:'ctr',north:'n',south:'s',east:'e',west:'w',northeast:'ne',northwest:'nw',southeast:'se',southwest:'sw',saint:'st'};
const buFlat=v=>String(v??'').toLowerCase().replace(/['’.]/g,'').replace(/[^a-z0-9]+/g,' ').trim().split(' ').map(w=>buWords[w]||w).join(' ');
const buDigits=v=>String(v??'').replace(/\D/g,'').replace(/^1(?=\d{10}$)/,''),buHouse=v=>(String(v??'').match(/^\s*#?0*(\d+)/)||[])[1]||'';
const buPin=c=>c&&Number.isFinite(c.latitude)&&Number.isFinite(c.longitude)?{latitude:c.latitude,longitude:c.longitude}:null;
function buMetres(a,b){if(!a||!b)return null;const r=Math.PI/180;return Math.hypot((a.latitude-b.latitude)*111195,(a.longitude-b.longitude)*111195*Math.cos(a.latitude*r));}
const buFar=m=>m<1000?Math.round(m)+' m':(m/1000).toFixed(m<100000?1:0)+' km';
const buTitle=v=>/[a-z]/.test(v||'')?v:String(v||'').toLowerCase().replace(/(^|[\s-])([a-z])/g,(_,a,b)=>a+b.toUpperCase()).replace(/\b(Ne|Nw|Se|Sw|Us)\b/g,s=>s.toUpperCase());
const buPinText=p=>p?`${p.latitude.toFixed(5)}, ${p.longitude.toFixed(5)}`:'';
const buAddr=c=>[c.street,c.city,[c.state,c.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ')||'No address';
const buStatus=c=>c.role==='store'?c.gone?'No longer in BURP':(c.status||'Active'):c.role==='census'?'':c.closed?'Closed '+buDate(c.closed):c.provider==='FSQ'?'Active':'Listed';
const buDate=d=>/^\d{4}-\d\d-\d\d/.test(d||'')?new Date(d.slice(0,10)+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'';
const buShut=v=>/^(closed|rejected|no longer)/i.test(v||'');
const buSite=v=>String(v??'').trim().replace(/^https?:\/\/(www\.)?/i,'').replace(/\/+$/,''),buWeb=v=>/^https?:\/\//i.test(v||'');
// The questions about one written value: how to compare it, show it and name it.
const buText={phone:{key:v=>buDigits(v),show:v=>brTel(v),noun:'phone number'},website:{key:v=>buSite(v).toLowerCase(),show:v=>buSite(v),noun:'website'},name:{key:v=>String(v??'').toLowerCase().replace(/[^a-z0-9]/g,''),show:v=>v?`“${v}”`:'',noun:'name'}};
const buFields=[['name','Name'],['street','Street'],['city','City'],['state','State'],['zip','ZIP'],['phone','Phone'],['status','Status'],['pin','Pin']],buFieldsFor=k=>k==='website'?[...buFields.slice(0,6),['website','Website'],...buFields.slice(6)]:buFields;
function buValue(c,f){return f==='phone'?c.phone?brTel(c.phone):'':f==='status'?buStatus(c):f==='pin'?buPinText(buPin(c)):f==='name'?c.name||'':f==='state'?c.state||'':c.role==='census'?buTitle(c[f]).replace(/(\d)(St|Nd|Rd|Th)\b/g,(_,a,b)=>a+b.toLowerCase()):c[f]||'';}
function buSame(f,a,b){
 if(f==='pin'){const m=buMetres(buPin(a),buPin(b));return m===null?null:m<=250;}
 const x=buValue(a,f),y=buValue(b,f);if(!x||!y)return null;
 return f==='phone'||f==='website'?buText[f].key(x)===buText[f].key(y):f==='status'?buShut(x)===buShut(y):f==='zip'?x.slice(0,5)===y.slice(0,5):buFlat(x)===buFlat(y);
}
// A held record has no store yet, so its address comes from the source, written the way a store's is. Some have all of it in the street.
const buHeldAddr=cols=>{const c=buIncoming(cols),whole=c.city&&String(c.street||'').toLowerCase().includes(', '+c.city.toLowerCase());return (whole?[c.street]:[c.street,c.city,c.state,c.zip]).filter(Boolean).join(', ').replace(/\b([A-Z]{2}) (\d{5}(?:-\d{4})?)$/,'$1, $2');};
const buOwn=cols=>cols.find(c=>c.own)||null,buIncoming=cols=>buOwn(cols)||cols.find(c=>c.role==='source'&&!c.nearby&&!c.competing)||cols[0]||{};
const buHas=(store,c)=>(store.ids||[]).some(i=>i.provider===c.provider&&i.id===c.id),buOwner=(cols,c)=>c.role==='source'?cols.find(s=>s.role==='store'&&!s.also&&buHas(s,c)):null;
const buAll=cols=>cols.filter(c=>c.role==='store'&&!c.also&&!c.gone);
const buStores=cols=>cols.filter(c=>c.role==='store'&&!c.own&&!c.also),buSources=cols=>cols.filter(c=>c.role==='source'&&!c.nearby);
// For a name burp raised without a proposal: the name most sources use instead of ours.
function buNameAsk(cols){
 const own=buOwn(cols),key=buText.name.key;if(!own)return {};
 const by=new Map();for(const c of buSources(cols))if(c.name&&key(c.name)!==key(own.name))by.set(key(c.name),[...(by.get(key(c.name))||[]),c]);
 const best=[...by.values()].sort((a,b)=>buTrust(b)-buTrust(a))[0];
 return best?{field:'name',original:own.name||null,proposed:best[0].name,proposed_by:(best.find(c=>['ATP','BRAND'].includes(buKey(c.provider)))||best[0]).provider,state:'Pending'}:{};
}
// How much a group of sources counts for. The brand's own list settles a split.
const buTrust=a=>new Set(a.map(c=>buKey(c.provider))).size+(a.some(c=>['ATP','BRAND'].includes(buKey(c.provider)))?3:0);

// The Cases page ------------------------------------------------------------------
const buBoard={kind:'',rows:[],counts:{},ai:{},at:0,all:false,sort:'priority',q:'',seq:0,top:0};
const buFilters=()=>({q:buBoard.q,brand:filters.brand||'',status:filters.status||'ACTIVE',priority:filters.priority||'',assigned:filters.assigned||'',run:filters.run||'',ai:filters.ai||'',sort:buBoard.sort,split:true,parked:true});
// Three parts. Verification tasks have a kind like task-pin: every open task, with its burp when it has one.
// Parked burps have a kind like park-unlisted, and sit under the tasks while the list shows what is open.
const buParts=['','task-','park-'],buBase=k=>k.replace(/^(?:task|park)-/,''),buShown=(b,k)=>buCount(k)||b.kind===k&&b.loading;
function buPair(r){
 const cols=r.columns||[],me=buIncoming(cols),kind=buBase(buBoard.kind),x=r.correction||(kind==='name'?buNameAsk(cols):{});
 if(kind==='same'){
  const near=(a=>a.length>1?a.filter(s=>!buHas(s,me)):a)(buStores(cols)).map(s=>({s,m:buMetres(buPin(me),buPin(s))})).sort((a,b)=>(a.m??1e9)-(b.m??1e9));if(!near.length)return [r.summary,''];
  const {s,m}=near[0],a=buHouse(me.street),b=buHouse(s.street),p=buDigits(me.phone),q=buDigits(s.phone);
  const bits=[a&&a===b?'same street number':a&&b?'street numbers differ':'street number missing',p&&p===q?'same phone':p&&q?'phones differ':'phone missing'].join(', ');
  return [near.slice(0,3).map(n=>buAddr(n.s)).join('\n')+(near.length>3?`\nand ${near.length-3} more`:''),(m===null?'Distance unknown':m<1?'Same spot':buFar(m)+' apart')+'\n'+bits[0].toUpperCase()+bits.slice(1)];
 }
 if(kind==='open'){const shut=buSources(cols).filter(c=>c.closed),up=buSources(cols).filter(c=>!c.closed);return [shut.map(c=>buName(c.provider)+', '+buDate(c.closed)).join('\n')||r.summary,[...new Set(up.map(c=>buName(c.provider)))].join(', ')||'Nobody else'];}
 if(kind==='real'||kind==='unlisted')return [r.summary.replace(/^Business existence needs validation\.\s*/,'')||'Nothing else at this address',[...new Set(buSources(cols).map(c=>buName(c.provider)))].join(', ')];
 if(kind==='food_ask'){const [what,why]=r.summary.split('\n\n');return [what,why||''];}
 if(kind==='food_file'){const [head,...rest]=r.summary.split('\n\n');return [(head.match(/"(.+?)"/)||[])[1]||head,rest.join(' ').split('\n')[0]||head];}
 if(kind==='brand')return [me.name||r.name,/^The name/.test(r.summary)?r.summary:'The name doesn’t match the brand'];
 if(kind==='pin')return [r.gap==null?r.summary:buFar(r.gap)+' apart',buName(x.proposed_by)];
 if(kind==='hours'&&x.field)return [buHoursText(x.original),buHoursText(x.proposed)];
 if(buText[kind]){const show=v=>v?kind==='name'?v:buText[kind].show(v):'None';return x.field?[show(x.original)+' · '+buTag(x.original_by),show(x.proposed)+' · '+buTag(x.proposed_by)]:[r.summary,''];}
 if(kind==='addr'){
  const from=cols.filter(c=>c.role!=='census'&&!c.nearby),off=[],same=[];
  for(const [f,label] of [['street','Street'],['city','City'],['zip','ZIP']]){const seen=new Map();for(const c of from){const v=buValue(c,f);if(v&&!seen.has(f==='zip'?v.slice(0,5):buFlat(v)))seen.set(f==='zip'?v.slice(0,5):buFlat(v),f==='zip'?v.slice(0,5):v);}
   if(seen.size>1)off.push(label+': '+[...seen.values()].join(' / '));else if(seen.size)same.push(label);}
  return [off.join('\n')||'Written differently, same place',same.join(', ')||'Nothing'];
 }
 return [r.summary,''];
}
const buAi={PENDING:'Pending AI',REVIEWED:'AI reviewed'};
const buAge=t=>{const h=Math.max(0,Date.now()-Date.parse(t))/36e5;return h<1?'now':h<24?Math.floor(h)+'h':Math.floor(h/24)+'d';};
const buLeds=have=>`<span class="br-src">${brSources.map(([k,n])=>`<span class="bu-led${have.has(k)?' g':''}" role="img" aria-label="${esc(n+(have.has(k)?': yes':': no'))}" title="${esc(n+(have.has(k)?': yes':': no'))}"></span>`).join('')}</span>`;
function buRow(r){
 const [a,b]=buPair(r),cols=r.columns||[],have=new Set();
 cols.forEach(c=>{if(c.role==='source'&&!c.nearby)have.add(buKey(c.provider));if(c.own)(c.ids||[]).forEach(i=>have.add(buKey(i.provider)));});
 return `<tr data-id="${esc(r.id)}"><td><span class="bu-p ${esc(r.priority)}">${esc(nice(r.priority))}</span></td><td><a href="#case/${esc(r.id)}">${esc(r.name)}</a>${r.rejected?' <span class="br-chip rejected">Rejected</span>':''}${r.state==='DEFERRED'?' <span class="br-chip">Parked</span>':''}${r.ai?` <span class="bu-aichip">${buAi[r.ai]}</span>`:''}<div>${esc(r.addr||'No address on the record')}</div></td>
  <td class="pre">${esc(a)}</td><td class="pre">${esc(b)}</td><td>${buLeds(have)}</td><td>${buAge(r.created_at)}</td></tr>`;
}
const buHoursText=v=>{
 const short=d=>nice(d.day).slice(0,3),runs=[];
 for(const d of v?.normalHours||[]){const say=hrsSay(d),last=runs.at(-1);if(last&&last.say===say)last.to=short(d);else runs.push({from:short(d),to:short(d),say});}
 return runs.every(r=>r.say==='Unknown')?'Unknown':runs.map(r=>(runs.length===1?'Every day':r.from+(r.to===r.from?'':'–'+r.to))+': '+r.say).join('\n');
};
// A verification task. One with a burp opens the burp.
function buAskRow(r){
 const k=buBase(buBoard.kind),n=r.answers||0,burp=!r.task,pair=burp?buPair(r):[],to=(burp?'case/':'task/')+r.id;
 const have=burp?k==='pin'&&r.gap!=null?`${buFar(r.gap)} from the ${pair[1]} pin`:k==='real'?pair[0]:pair.filter(Boolean).join('\n'):r.now==null?k==='real'?'—':'Unknown':k==='pin'?buPinText(r.now):k==='hours'?buHoursText(r.now):buText[k]?buText[k].show(r.now):humanValue(k,r.now);
 const said=n?`${r.need&&n<r.need?`${n} of ${r.need} answers`:buMany(n,'answer')}\n${r.right||0} say${r.right===1?'s':''} ${k==='real'?'it’s there':'ours is right'}`:'No answers yet';
 const from=new Set((r.have||[]).map(buKey));if(burp)(r.columns||[]).forEach(c=>{if(c.role==='source'&&!c.nearby)from.add(buKey(c.provider));if(c.own)(c.ids||[]).forEach(i=>from.add(buKey(i.provider)));});
 return `<tr data-to="${esc(to)}"><td>${burp?`<span class="bu-p ${esc(r.priority)}">${esc(nice(r.priority))}</span>`:'<span class="br-chip">Task</span>'}</td><td><a href="#${esc(to)}">${esc(r.name)}</a>${r.rejected?' <span class="br-chip rejected">Rejected</span>':''}${r.state==='DEFERRED'?' <span class="br-chip">Parked</span>':''}${r.ai?` <span class="bu-aichip">${buAi[r.ai]}</span>`:''}<div>${esc(r.addr||'No address on the record')}</div></td>
  <td class="pre">${esc(have)}</td><td class="pre">${esc(said)}</td><td>${buLeds(from)}</td><td>${buAge(r.created_at)}</td></tr>`;
}
// Tasks without a burp are counted apart, so they never add to the open burps at the top.
const buCount=(k,burps)=>{const c=buBoard.counts[k]||{};return filters.priority?c[filters.priority]||0:buLevels.reduce((n,p)=>n+(c[p]||0),burps?0:c.TASK||0);};
// AI review ------------------------------------------------------------------------
// The AI button opens this. Picking a setting never starts anything: a run needs Start, or a saved schedule on Auto.
// The AI window's choices are kept in this browser, so a refresh doesn't reset them.
const buKept=()=>{try{const k=JSON.parse(localStorage.getItem('burp-ai')||'{}');return {...buQtys.some(([v])=>v===k.n)?{n:k.n}:{},...typeof k.cap==='string'?{cap:k.cap}:{},...['no','yes','stuck'].includes(k.web)?{web:k.web}:{},...['next','list','random'].includes(k.pick)?{pick:k.pick}:{},...typeof k.kind==='string'?{kind:k.kind}:{},...k.may?{may:{keep:!!k.may.keep,close:!!k.may.close,change:!!k.may.change}}:{}};}catch{return {};}};
const buKeep=()=>{try{const {n,cap,web,pick,kind,may}=buPanel;localStorage.setItem('burp-ai',JSON.stringify({n,cap,web,pick,kind,may}));}catch{}};
const buQtys=[['1','1'],['10','Up to 10'],['25','Up to 25'],['100','Up to 100'],['1000','Up to 1,000'],['all','All']],buAll100k='100000';
const buPanel={open:false,tab:'ans',s:null,n:'10',cap:'',web:'stuck',may:{keep:true,close:false,change:false},kind:'',pick:'next',...buKept(),plan:null,list:null,shown:'',busy:false,problem:'',timer:0};
const buPlanNew=()=>{const d=new Date(Date.now()+864e5);return {rep:'week',date:buDay(d),time:'09:00',days:[1,2,3,4,5],again:false,gap:'2',unit:'h',until:'17:00',qty:'25',cap:'',total:'5',per:'month',dry:true,web:'no',may:{keep:true,close:false,change:false}};};
const buDay=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const buWhen=t=>new Date(t).toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const buModes=[['off','Off'],['test','Test'],['on','On'],['auto','Auto']],buRunning=()=>{const r=buPanel.s?.run;return r&&!r.ended_at?r:null;};
const buCents=v=>v>0&&v<.01?'under 1¢':v<1?Math.round(v*100)+'¢':'$'+Number(v).toFixed(2),buMany=(n,w)=>monNum(n)+' '+w+(n===1?'':'s');
// The next few times a schedule would run. The database works out the real one the same way.
function buTimes(p,count,now=Date.now()){
 const gap=(parseInt(p.gap,10)||0)*(p.unit==='h'?36e5:6e4),out=[];
 if(p.rep==='once'){const t=+new Date(p.date+'T'+p.time);return t>now?[t]:[];}
 if(p.rep==='every'){const t=+new Date(p.date+'T'+p.time);if(!(gap>=3e5)||!t)return [];let k=t>now?0:Math.floor((now-t)/gap)+1;while(out.length<count)out.push(t+gap*k++);return out;}
 if(p.again&&!(gap>=3e5))return [];
 for(let i=0;i<15&&out.length<count;i++){
  const d=new Date(now);d.setDate(d.getDate()+i);if(!p.days.includes(d.getDay()))continue;const from=+new Date(buDay(d)+'T'+p.time),to=p.again?+new Date(buDay(d)+'T'+p.until):from;
  for(let t=from;t<=Math.max(from,to)&&out.length<count;t+=gap||864e5)if(t>now)out.push(t);
 }
 return out;
}
// "Real store?" and "Open or closed?" can't be settled from our own data, so they're left out while the web is off. The database does the same.
const buNeedsWeb=k=>k==='open'||k==='real',buAiWaits=p=>Object.fromEntries(Object.entries(p.s?.waiting?.[p.s.setting==='on'?'on':'test']||{}).filter(([k])=>p.web!=='no'||!buNeedsWeb(k)));
// What Start would do now: how many burps the limits allow, and about what it costs.
function buAiPlanRun(){
 const p=buPanel,s=p.s||{},w=buAiWaits(p),each=s.each||{plain:.004,web:.04},kinds=Object.entries(w).filter(([k])=>!p.kind||k===p.kind),waiting=kinds.reduce((t,[,n])=>t+n,0),ask=p.n==='all'?waiting:parseInt(p.n,10)||0,n=Math.min(waiting,ask),cap=parseFloat(p.cap);
 const most=p.web==='no'?each.plain:each.web,fits=cap>0?Math.min(n,Math.floor(cap/most+1e-9)):n,look=waiting?kinds.filter(([k])=>['open','real'].includes(k)).reduce((t,[,c])=>t+c,0)/waiting:0,share=p.web==='no'?0:p.web==='yes'?1:look;
 // What our own data can't settle, so choosing it leaves these waiting.
 const web=p.web==='no'?Object.entries(s.waiting?.[s.setting==='on'?'on':'test']||{}).reduce((t,[k,c])=>t+(buNeedsWeb(k)&&(!p.kind||k===p.kind)?c:0),0):0;
 return {web,waiting,ask,n,fits,cost:fits*(share*each.web+(1-share)*each.plain),guess:each.web===.04};
}
function buAiFoot(){
 const p=buPanel,s=p.s,r=buRunning(),on=s.setting==='on';
 if(r){const pct=Math.min(100,Math.round(r.done/r.wanted*100));return `<button type="button" class="bu-apgo stop" data-ap="stop">Stop</button><div class="bu-prog"><div class="bu-bar"><span style="width:${pct}%"></span></div>${monNum(r.done)} of ${monNum(r.wanted)} done, ${buCents(r.cost)} so far${r.auto?' · scheduled run':''}</div>`;}
 const x=buAiPlanRun(),idle=!['test','on'].includes(s.setting);
 const say=s.setting==='off'?'Pick Test or On first.':s.setting==='auto'?'It’s on Auto. Pick Test or On to run one by hand.':!x.waiting?x.web?`None of these can be settled from our data. ${monNum(x.web)} need${x.web===1?'s':''} the web.`:`Nothing is waiting that AI can answer${s.setting==='test'?' and hasn’t been tested':''}.`:!x.fits?'That limit is too small for even one.':`About ${buCents(x.cost)}${x.guess?', which is a guess until it has done a few':''}. ${monNum(x.waiting)} waiting.${x.fits<x.n?' That’s all your spending limit covers.':''}${x.web?` ${monNum(x.web)} more need${x.web===1?'s':''} the web.`:''}`;
 return `<button type="button" class="bu-apgo${on?' on':''}" data-ap="start" ${idle||!x.fits||p.busy?'disabled':''}>${idle?'Start':(on?'Start: ':'Start test: ')+buMany(x.fits,'burp')}</button><span class="bu-hint">${say}</span>`;
}
const buQ=tip=>`<button type="button" class="bu-help" data-tip="${esc(tip)}" aria-label="${esc(tip)}">?</button>`;
const buMays=(may,at,off)=>`<div class="bu-mays"><b>May settle by itself:</b>${[['keep','Keep what’s on file'],['close','Close it or set it to Unknown'],['change','Change a detail or reopen it']].map(([k,l])=>`<label class="bu-chk"><input type="checkbox" data-ap="${at}:${k}" ${may[k]?'checked':''} ${off?'disabled':''}>${l}</label>`).join('')}${buQ('Anything unticked comes back to you with its answer, even when the AI is sure. Combining stores always comes back to you.')}</div>`;
// A price for one burp, like ¼¢ or 3¢.
const buBit=v=>v>=.01?Math.round(v*100)+'¢':['¼','¼','½','¾','1'][Math.max(1,Math.min(4,Math.round(v*400)))]+'¢',buPrice=()=>({plain:.0025,web:.03,...buPanel.s?.each});
const buSeg=(list,now,at,wait)=>`<div class="bu-seg">${list.map(([v,l,note])=>`<button type="button" class="${now===v?'sel '+v:''}" data-ap="${at}:${v}" aria-pressed="${now===v}" ${wait?.(v)?'disabled':''}>${l}${note?`<small>${note}</small>`:''}</button>`).join('')}</div>`;
const buFld=(name,html,tip)=>`<div class="bu-fld"><span>${name}${tip?buQ(tip):''}</span>${html}</div>`;
const buQty=(now,at,off)=>`<select class="br-f" data-${at} aria-label="Qty" ${off?'disabled':''}>${(buQtys.some(([v])=>v===now)?buQtys:[...buQtys,[now,'Up to '+monNum(+now||0)]]).map(([v,l])=>`<option value="${esc(v)}" ${v===now?'selected':''}>${l}</option>`).join('')}</select>`;
const buCap=(now,at,off)=>`<input class="br-f num" data-${at} inputmode="decimal" aria-label="Dollar limit for one run" placeholder="None" value="${esc(now??'')}" ${off?'disabled':''}>`;
const buWebs=(now,at,off)=>{const e=buPrice(),a=buBit(e.plain),b=buBit(e.web);return buSeg([['no','Our data',a],['yes','The web',b],['stuck','Both',a+' to '+b]],now,at,()=>off);};
const buWebTip='Our data: only what we already have. The web: always searches. Both: tries our data first and searches only when that can’t settle it. “Real store?” and “Open or closed?” always need the web, and “Same store?” needs it to be more than a guess.';
// The settings are always in view. On the schedule tab they belong to each scheduled run.
function buAiSet(){
 const p=buPanel,s=p.s,off=!!buRunning(),capTip='The most one run may spend. Leave it blank for no limit. The monthly limit is in Administration.';
 if(p.tab==='plan'){const x=p.plan;return `<div class="bu-set">${buFld('Qty each run',buQty(+x.qty>=+buAll100k?'all':String(x.qty??''),'ax="qty"'))}${buFld('$ limit each run',buCap(x.cap,'ax="cap"'),capTip)}${buFld('Search',buWebs(x.web,'pweb'),buWebTip)}${x.dry?'':buMays(x.may,'pmay')}</div>`;}
 const w=s.waiting?.[s.setting==='on'?'on':'test']||{},can=buAiWaits(p),all=Object.values(can).reduce((a,b)=>a+b,0);
 return `<div class="bu-set">${buFld('Which ones',`<select class="br-f" data-af="kind" aria-label="Which ones" ${off?'disabled':''}><option value="">Every kind (${monNum(all)})</option>${Object.entries({...p.kind?{[p.kind]:0}:{},...w}).map(([k,n])=>`<option value="${esc(k)}" ${p.kind===k?'selected':''} ${p.web==='no'&&buNeedsWeb(k)?'disabled':''}>${esc(buKindName(k))} (${monNum(n)}${p.web==='no'&&buNeedsWeb(k)?', needs the web':''})</option>`).join('')}</select>`)}
 ${buFld('Order',`<select class="br-f" data-af="pick" aria-label="Order" ${off?'disabled':''}>${[['next','Priority, then oldest'],['list','Only what my list shows'],['random','Random']].map(([v,l])=>`<option value="${v}" ${p.pick===v?'selected':''}>${l}</option>`).join('')}</select>`)}
 ${buFld('Qty',buQty(p.n,'af="n"',off))}${buFld('$ limit',buCap(p.cap,'af="cap"',off),capTip)}${buFld('Search',buWebs(p.web,'web',off),buWebTip)}${s.setting==='on'?buMays(p.may,'may',off):''}</div>`;
}
const buLine=(name,html)=>`<div class="bu-line"><span class="lab">${name}</span><div>${html}</div></div>`;
const buPlanBad=p=>{const each=(parseInt(p.gap,10)||0)*(p.unit==='h'?60:1);return p.rep==='week'&&!p.days.length?'Pick at least one day.':(p.rep==='every'||p.rep==='week'&&p.again)&&each<5?'Runs have to be at least 5 minutes apart.':!buTimes(p,1).length?'That time has already passed.':!((parseInt(p.qty,10)||0)>0)?'Say how many burps each run may do.':!(parseFloat(p.total)>0)?'Set a total. Auto won’t run without one.':'';};
const buPlanKey=p=>p&&JSON.stringify(['rep','date','time','days','again','gap','unit','until','qty','cap','total','per','dry','web','may'].map(k=>k==='days'?[...p.days||[]].sort():k==='may'?['keep','close','change'].map(x=>!!p.may?.[x]):['gap','qty','cap','total'].includes(k)?Number(p[k]||0):k==='again'||k==='dry'?!!p[k]:p[k]));
const buPlanSame=()=>!!buPanel.s.schedule&&buPlanKey(buPanel.plan)===buPlanKey({...buPlanNew(),...buPanel.s.schedule});
function buPlanFoot(){
 const p=buPanel.plan,s=buPanel.s,bad=buPlanBad(p),same=buPlanSame();
 return `<button type="button" class="bu-apgo" data-ap="save" ${bad||same||buPanel.busy?'disabled':''}>${s.schedule?same?'Saved':'Save changes':'Set schedule'}</button><div class="bu-prog"><strong>${esc(bad||(p.rep==='once'?'Runs ':'Next: ')+buTimes(p,3).map(buWhen).join(' · '))}</strong>${bad?'':`<br><span class="bu-hint">${same?'':'Not saved yet. '}${s.setting==='auto'?'':'It only runs while the setting is Auto.'}${s.schedule&&s.auto_left!=null?` ${buMoney(Math.max(0,s.auto_left))} of the total is left.`:''}</span>`}</div>${s.schedule?'<button type="button" class="br-btn" data-ap="drop">Delete schedule</button>':''}`;
}
function buAiPlanTab(){
 const p=buPanel.plan,num=(k,l,w=70)=>`<input class="br-f num" style="width:${w}px" data-ax="${k}" inputmode="decimal" aria-label="${l}" value="${esc(p[k]??'')}" ${k==='cap'?'placeholder="No limit"':''}>`,time=(k,l)=>`<input class="br-f" type="time" data-ax="${k}" aria-label="${l}" value="${esc(p[k]||'')}">`,date=`<input class="br-f" type="date" data-ax="date" aria-label="Date" value="${esc(p.date||'')}">`,unit=`<select class="br-f" data-ax="unit" aria-label="Minutes or hours"><option value="m" ${p.unit==='m'?'selected':''}>minutes</option><option value="h" ${p.unit==='h'?'selected':''}>hours</option></select>`;
 const when=p.rep==='once'?`<div class="bu-chips"><span>On</span>${date}<span>at</span>${time('time','Time')}</div>`:p.rep==='every'?`<div class="bu-chips"><span>Every</span>${num('gap','How many')}${unit}<span>starting</span>${date}${time('time','Start time')}</div>`
  :`<div class="bu-chips">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d,i)=>`<button type="button" class="bu-chip${p.days.includes(i)?' sel':''}" data-ap="day:${i}" aria-pressed="${p.days.includes(i)}">${d}</button>`).join('')}</div><div class="bu-chips"><span>at</span>${time('time','Time')}</div><div class="bu-chips"><label class="bu-chk"><input type="checkbox" data-ap="again" ${p.again?'checked':''}>then again every</label>${num('gap','How many')}${unit}<span>until</span>${time('until','Until')}</div>`;
 return '<div class="bu-planbox">'+buLine('When',buSeg([['once','Once'],['every','Every so often'],['week','On set days']],p.rep,'rep')+when)
  +buLine('In total',`<div class="bu-chips"><span>Up to $</span>${num('total','Dollars in total',84)}<select class="br-f" data-ax="per" aria-label="Total for"><option value="month" ${p.per==='month'?'selected':''}>a month</option><option value="ever" ${p.per==='ever'?'selected':''}>altogether</option></select>${buQ('Auto needs a total. When it’s used up, or OpenAI refuses a run, the setting goes back to Off.')}</div>`)
  +buLine('Answers',`<div class="bu-chips wide"><label class="bu-chk"><input type="radio" name="bu-dry" data-ap="dry:1" ${p.dry?'checked':''}>Write them down for me to approve</label><label class="bu-chk"><input type="radio" name="bu-dry" data-ap="dry:0" ${p.dry?'':'checked'}>Settle some by itself</label></div>`)
  +'</div>';
}
// "One store": the listed one stays. It takes the other record in only when it has no Foursquare record of its own. Otherwise that one is set to Unknown, like ingestion does.
const buProv=c=>new Set((c.ids||[]).map(i=>i.provider)),buListed=c=>[...buProv(c)].some(p=>p==='ATP'||/^FIRST_PARTY/.test(p)),buParks=cols=>(cols||[]).some(c=>c.role==='store'&&!c.gone&&buListed(c)&&buProv(c).has('FSQ'));
// One answer in words: what's on file now, what the AI would do, and what saving it is called.
function buAnswer(a){
 const s=a.shown||{},x=s.correction||{},k=s.kind,f=v=>k==='pin'?buPinText(v):buText[k]?buText[k].show(v):String(v??''),status=s.status||'Active',held=k==='brand'&&!s.business;
 // "Same store?": the one on the brand's own list stays, like the database picks it.
 const stores=k==='same'?(s.columns||[]).filter(c=>c.role==='store'&&!c.gone):[],has=c=>new Set((c.ids||[]).map(i=>i.provider)),stay=[...stores].sort((a,b)=>has(b).has('ATP')-has(a).has('ATP')||has(b).size-has(a).size)[0],parks=k==='same'&&!s.past&&buParks(s.columns);
 const now=held?'Held, no store was made':k==='open'||k==='real'?status:k==='addr'?s.addr||'No address':k==='name'?x.field?f(x.original):s.name:k==='brand'?s.brand_name:k==='same'?buMany(stores.length,'store'):x.field?f(x.original)||'Blank':'';
 const who=(a.answer.match(/^customer_(.)$/)||[])[1],to=a.answer==='open'?'Active':a.answer==='closed'?'Closed':a.answer==='not_store'?'no store here':a.answer==='gone'?'Unknown':/^address_/.test(a.answer)?s.addresses?.[a.answer]||'another address':a.answer==='use'?f(x.proposed):who?f(s.customers?.[a.answer]):'',keeps=a.answer==='keep'||a.answer==='two_stores'||held||a.answer==='open'&&status==='Active';
 const says=a.answer==='unsure'?'can’t tell':a.answer==='same'?'settle “Same store?” first':a.answer==='one_store'?`${a.sure?'':'leaning toward '}one store, ${parks?`keep ${stay?.street||'the listed one'} and set the other${stores.length>2?'s':''} to Unknown`:`combine into ${stay?.street||'the listed one'}`}${a.sure?'':', not sure'}`:a.answer==='two_stores'?`${a.sure?'':'leaning toward '}separate stores, keep ${stores.length>2?'them all':'both'}${a.sure?'':', not sure'}`:a.answer==='neither'?`${a.sure?'':'leaning toward '}${stores.length>2?'none of them is':'neither is'} there now, set ${stores.length>2?'them all':'both'} to Unknown${a.sure?'':', not sure'}`:a.answer==='only_listed'?`${a.sure?'':'leaning toward '}only ${stay?.street||'the listed one'} is there, set the other${stores.length>2?'s':''} to Unknown${a.sure?'':', not sure'}`:held?`${a.sure?'':'leaning toward '}not a restaurant, leave it out${a.sure?'':', not sure'}`:(who=>a.sure?keeps?`keep it${a.answer==='open'?' Active':''}, no change`:`change to ${to}${who}`:`leaning toward ${keeps?a.answer==='open'?'Active':'keeping it':to+who}, not sure`)(who?` (customer ${who})`:'');
 const btn=a.answer==='open'?keeps?'Keep it open':'Reopen this store':a.answer==='closed'?'Close this store':held?'Leave it out':a.answer==='not_store'?'No store here':a.answer==='keep'?'Keep ours':a.answer==='same'?'Ask “Same store?”':a.answer==='one_store'?parks?`Set the other${stores.length>2?'s':''} to Unknown`:'Combine them':a.answer==='two_stores'?'Keep them separate':a.answer==='gone'?'Set to Unknown':a.answer==='neither'?`Set ${stores.length>2?'them all':'both'} to Unknown`:a.answer==='only_listed'?`Set the other${stores.length>2?'s':''} to Unknown`:/^address_/.test(a.answer)?'Use this address':who?`Use customer ${who}’s`:'Use the new one';
 const lean={LIKELY_CLOSED:'closed',LIKELY_OPEN:'open'}[s.lean],mine=a.answer==='closed'||a.answer==='not_store'?'closed':a.answer==='open'?'open':'';
 return {now,says,btn,keeps,joins:a.answer==='one_store'&&!parks,shuts:!held&&(a.answer==='closed'||a.answer==='not_store'),look:a.answer==='unsure'||!a.sure?' idk':keeps?'':' chg',lean:k!=='open'?'':lean?`Ingestion leaned toward ${lean}${s.lean_sure?', '+s.lean_sure.toLowerCase()+' confidence':''}.${mine&&a.sure?mine===lean?' AI agrees.':' AI disagrees.':''}`:s.lean?'Ingestion couldn’t call it.':'',
  can:a.open&&!a.used&&a.sure&&a.answer!=='unsure'&&['test only','not saved','left for a person'].includes(a.outcome),state:a.outcome==='settled'?a.used?'Saved':'Settled by AI':/same store/.test(a.outcome)?'Asked “Same store?”':!a.open?'Settled since':a.answer==='unsure'||a.outcome==='left for a person'||!a.sure?'Left for you':''};
}
const buLinks=l=>(l||[]).filter(x=>/^https?:\/\//i.test(x.url||'')).map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer nofollow">${esc(buSite(x.url).split('/')[0])} ↗</a>${x.shows?' '+esc(x.shows):''}`).join('<br>');
// The same links as short names. What each page shows is in its tip.
const buSrcs=l=>(l||[]).filter(x=>/^https?:\/\//i.test(x.url||'')).map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer nofollow"${x.shows?` data-tip="${esc(x.shows)}"`:''}>${esc(buSite(x.url).split('/')[0])} ↗</a>`).join('');
function buProblem(s){try{const t=buStory({...s,columns:s.columns||[],summary:s.summary||''});return t.head+(/[.?!]$/.test(t.head)?' ':'. ')+t.why;}catch{return s.summary||'';}}
function buAiAnswersTab(){
 const l=buPanel.list;if(!l)return '<p class="bu-empty">Loading…</p>';if(!l.run)return '<p class="bu-empty">No runs yet. Answers show up here after the first one.</p>';
 const r=l.run,rows=l.answers.map(a=>({a,v:buAnswer(a)})),ready=rows.filter(x=>x.v.can),n=f=>rows.filter(f).length,name=x=>`${buWhen(x.started_at)} · ${x.auto?'Auto, ':''}${x.trial?'Test':'On'} · ${buMany(x.done,'burp')} · ${buCents(x.cost)}`;
 const keeps=n(x=>x.a.sure&&x.v.keeps),same=n(x=>x.a.answer==='same'),left=n(x=>x.a.answer==='unsure'||!x.a.sure),chg=rows.length-keeps-same-left;
 return `<div class="bu-ansum"><select class="br-f" data-af="shown" aria-label="Which run">${l.runs.map(x=>`<option value="${esc(x.id)}" ${x.id===r.id?'selected':''}>${esc(name(x))}</option>`).join('')}</select><p><strong>Keep ${keeps} as is, change ${chg}${same?`, ask “Same store?” on ${same}`:''}, ${left} for you.</strong>${r.note?' '+esc(r.note):''}${r.failed?` ${buMany(r.failed,'burp')} couldn’t be looked at.`:''}</p>${ready.length>1&&user.role==='ADMIN'?`<button type="button" class="br-btn" data-ap="useall" ${buPanel.busy?'disabled':''}>Use all ${ready.length} (change ${ready.filter(x=>!x.v.keeps).length})</button>`:''}</div>
 <div class="bu-answers">${rows.map(({a,v})=>`<div class="bu-ans"><div class="bu-anl"><span class="bu-kind">${esc(buKindName(a.shown?.kind))}</span><a href="#case/${esc(a.burp)}">${esc(a.shown?.addr||buHeldAddr(a.shown?.columns||[])||a.shown?.name||'This burp')}</a>${buQ(buProblem(a.shown||{})+(v.lean?' '+v.lean:''))}<span class="bu-flow${v.look}"><span>${esc(v.now||'Nothing')}</span><span aria-hidden="true">→</span><b>${esc(v.says)}</b></span></div><div class="bu-do">${v.can&&user.role==='ADMIN'?`<button type="button" class="br-btn small" data-ap="use:${esc(a.id)}" ${buPanel.busy?'disabled':''}>${esc(v.btn)}</button>`:`<strong class="bu-st">${esc(v.state)}</strong>`}</div>
  <p>${esc(a.reason||'')}</p>${a.links?.length?`<div class="bu-src">${buSrcs(a.links)}</div>`:a.searched?'<span class="bu-hint">It searched the web.</span>':''}</div>`).join('')||'<p class="bu-empty">Nothing answered yet.</p>'}</div>`;
}
function buAiDraw(){
 const p=buPanel,s=p.s,el=document.getElementById('bu-aip');if(!el)return;el.hidden=!p.open||!s;if(el.hidden)return;
 const at=el.contains(document.activeElement)?document.activeElement:null,spot=at&&['ap','af','ax'].map(k=>[k,at.dataset[k]]).find(x=>x[1]),down=el.querySelector('.bu-answers')?.scrollTop||0;
 const r=buRunning(),say=r?r.trial?'Test is running.':'Running. It settles only what you allowed.':s.setting==='auto'?s.next_at?`Next run ${buWhen(s.next_at)}.`:s.schedule?'Nothing is left on the schedule.':'Save a schedule first. Until then, nothing runs.':s.setting==='off'?'Nothing can start.':s.setting==='on'?'Settles what you allow. Nothing is running.':'Changes nothing. Nothing is running.';
 const problem=p.problem||s.problem||(s.limit_reached?'This month’s spending limit is used up. Raise it in Administration to run more.':'');
 const tabs=[['ans','Answers'+(p.list?.run||s.run?` (${monNum(p.list?.run?p.list.run.done:s.run.done)})`:'')],['plan','Auto schedule'+(s.schedule?'':' (none)')]];
 monPut('bu-aip',`<div class="bu-aphead"><h2>AI review</h2>${buSeg(buModes,s.setting,'mode',v=>p.busy||r&&v!=='off'&&v!==s.setting)}${buQ('Off: nothing can start. Test: writes down answers and changes nothing. On: settles what you allow and leaves the rest for you. Auto: runs by itself on your saved schedule.')}<span class="bu-hint">${esc(say)}</span><button type="button" class="br-btn" data-ap="close">Close</button></div>${problem?`<p class="bu-apwarn" role="alert">${esc(problem)}</p>`:''}
 ${buAiSet()}<div class="bu-aptabs" role="tablist">${tabs.map(([k,l])=>`<button type="button" role="tab" aria-selected="${p.tab===k}" class="${p.tab===k?'sel':''}" data-ap="tab:${k}">${l}</button>`).join('')}</div><div class="bu-apmain">${p.tab==='plan'?buAiPlanTab():buAiAnswersTab()}</div><div class="bu-apfoot"><div id="bu-apfoot">${p.tab==='plan'?buPlanFoot():buAiFoot()}</div><span class="bu-hint">${buMoney(s.spent)} spent this month · <a href="#Administration">${s.limit==null?'no monthly limit':`limit ${buMoney(s.limit)}`}</a></span></div>`);
 if(spot&&!el.contains(document.activeElement))[...el.querySelectorAll(`[data-${spot[0]}]`)].find(x=>x.dataset[spot[0]]===spot[1])?.focus();
 const box=el.querySelector('.bu-answers');if(box&&down)box.scrollTop=down;
}
// One tip for every ? and link in the AI window. It sits on top of everything, so nothing cuts it off.
function buTip(at){
 let t=document.getElementById('bu-tip');if(!at){if(t)t.hidden=true;return;}
 if(!t){t=document.createElement('div');t.id='bu-tip';t.setAttribute('aria-hidden','true');document.body.append(t);}
 t.textContent=at.dataset.tip;t.hidden=false;const r=at.getBoundingClientRect(),w=t.offsetWidth,h=t.offsetHeight;
 t.style.left=Math.max(8,Math.min(r.left-12,innerWidth-w-8))+'px';t.style.top=(r.bottom+8+h>innerHeight&&r.top-8-h>0?r.top-8-h:r.bottom+8)+'px';
}
const buTipsOn=()=>{if(buTip.on)return;buTip.on=true;
 for(const [on,off] of [['mouseover','mouseout'],['focusin','focusout']]){document.addEventListener(on,e=>{const t=e.target.closest?.('[data-tip]');if(t)buTip(t);});document.addEventListener(off,e=>{if(e.target.closest?.('[data-tip]'))buTip();});}
 addEventListener('scroll',()=>buTip(),true);addEventListener('hashchange',()=>buTip());addEventListener('keydown',e=>{if(e.key==='Escape')buTip();});
};
const buMid=()=>{const s=buPanel.s,r=buRunning();return user.role==='ADMIN'&&s?`<button type="button" class="mid${buPanel.open?' open':''}" data-do="aip" aria-expanded="${buPanel.open}" aria-label="AI review controls. ${esc((buModes.find(m=>m[0]===s.setting)||[])[1])}${r?', running':''}"><i class="${s.setting}${r?' run':''}"></i>AI${r?` ${monNum(r.done)}/${monNum(r.wanted)}`:''}</button>`:'<span aria-hidden="true">AI</span>';};
function buAiTake(s){
 const was=buRunning();buPanel.s=s;buPanel.plan||={...buPlanNew(),...s.schedule};const now=buRunning();
 if(document.getElementById('bu-strip'))buBoardRender(true);buAiDraw();clearTimeout(buPanel.timer);
 if(buPanel.open&&buPanel.tab==='ans'&&!buPanel.seq)buAiList('').catch(brSay);
 if(now)buPanel.timer=setTimeout(()=>{if(document.getElementById('bu-page')||document.getElementById('bu-one'))brRpc('fd_ai_settings',{}).then(buAiTake).catch(()=>{});},2500);
 if(was&&!now&&was.id===s.run?.id){
  toast(`AI review finished: ${buMany(s.run.done,'burp')}, ${buCents(s.run.cost)}.${s.run.note?' '+s.run.note:''}`);
  if(document.getElementById('bu-strip')){buPanel.tab='ans';buAiList('');buBoardLoad().catch(brSay);}else if(bu.d&&bu.asked===bu.d.id){bu.asked=null;buRoute();}
 }
}
async function buAiList(run){const p=buPanel,seq=p.seq=(p.seq||0)+1;p.list=null;buAiDraw();const l=await brRpc('fd_ai_run',{action:'list',...(run?{run}:{})});if(seq===p.seq){p.list=l;buAiDraw();}}
async function buAiDo(f){
 const p=buPanel;if(p.busy)return;p.busy=true;p.problem='';buAiDraw();
 try{await f();}catch(e){p.problem=e.message;}finally{p.busy=false;buAiDraw();}
}
async function buAiUse(ids){
 const r=await brRpc('fd_ai_run',{action:'use',ids});toast(`${buMany(r.saved,'answer')} saved.${r.not_saved.length?` ${buMany(r.not_saved.length,'answer')} not saved: ${r.not_saved[0].why}.`:''}`,!r.saved);return r;
}
function buAiWire(el){
 buTipsOn();
 const p=buPanel,foot=()=>{const f=document.getElementById('bu-apfoot');if(f){f.innerHTML=p.tab==='plan'?buPlanFoot():buAiFoot();delete el.dataset.html;}},digits=v=>v.replace(/\D/g,''),cash=v=>v.replace(/[^\d.]/g,''),refresh=async()=>buAiTake(await brRpc('fd_ai_settings',{}));
 el.oninput=e=>{const t=e.target,f=t.dataset.af,x=t.dataset.ax;if(t.type==='checkbox'||t.type==='radio')return;
  if(f==='cap'){p.cap=t.value=cash(t.value);buKeep();foot();}
  else if(x&&t.tagName==='INPUT'){p.plan[x]=t.value=x==='gap'?digits(t.value):['cap','total'].includes(x)?cash(t.value):t.value;foot();}};
 // Typed boxes are handled as they change. Redrawing when one loses focus would swallow the click that took it.
 el.onchange=e=>{const t=e.target,f=t.dataset.af,x=t.dataset.ax,[a,k]=(t.dataset.ap||'').split(':');if((f||x)&&t.tagName==='INPUT')return;
  if(f==='shown')return void buAiList(t.value).catch(brSay);if(f)p[f]=t.value;else if(x)p.plan[x]=x==='qty'&&t.value==='all'?buAll100k:t.value;
  else if(a==='may')p.may={...p.may,[k]:t.checked};else if(a==='pmay')p.plan.may={...p.plan.may,[k]:t.checked};else if(a==='again')p.plan.again=t.checked;else if(a==='dry')p.plan.dry=k==='1';else return;
  buKeep();delete el.dataset.html;buAiDraw();};
 el.onclick=e=>{
  const go=e.target.closest('button[data-ap]');if(!go||go.disabled)return;const [a,...rest]=go.dataset.ap.split(':'),v=rest.join(':');
  if(a==='close'){p.open=false;buAiDraw();buBoardRender(true);document.querySelector('[data-do="aip"]')?.focus();}
  if(a==='tab'){p.tab=v;delete el.dataset.html;if(v==='ans')buAiList(p.list?.run?.id||'').catch(brSay);else buAiDraw();}
  if(a==='web'){p.web=v;if(v==='no'&&buNeedsWeb(p.kind))p.kind='';buKeep();delete el.dataset.html;buAiDraw();}
  if(a==='pweb'){p.plan.web=v;delete el.dataset.html;buAiDraw();}
  if(a==='rep'){p.plan.rep=v;delete el.dataset.html;buAiDraw();}
  if(a==='day'){const d=+v;p.plan.days=p.plan.days.includes(d)?p.plan.days.filter(x=>x!==d):[...p.plan.days,d];buAiDraw();}
  if(a==='mode')buAiDo(async()=>{buAiTake(await brRpc('fd_ai_settings',{setting:v}));if(v==='auto')p.tab='plan';});
  if(a==='start')buAiDo(async()=>{const x=buAiPlanRun();await brRpc('fd_ai_run',{action:'start',n:x.fits,cap:p.cap,web:p.web,may:p.may,kind:p.kind,pick:p.pick==='random'?'random':'next',...(p.pick==='list'?{list:{...buFilters(),kind:buBoard.kind}}:{})});await refresh();});
  if(a==='stop')buAiDo(async()=>{await brRpc('fd_ai_run',{action:'stop'});await refresh();});
  if(a==='save')buAiDo(async()=>{const s=await brRpc('fd_ai_settings',{schedule:{...p.plan,tz:Intl.DateTimeFormat().resolvedOptions().timeZone}});p.plan={...buPlanNew(),...s.schedule};buAiTake(s);toast(s.setting==='auto'?`Schedule saved. Next run ${buWhen(s.next_at)}.`:'Schedule saved. It starts when you pick Auto.');});
  if(a==='drop'&&confirm('Delete the schedule?'+(p.s.setting==='auto'?' The setting goes back to Off.':'')))buAiDo(async()=>{p.plan=buPlanNew();buAiTake(await brRpc('fd_ai_settings',{schedule:null}));toast('Schedule deleted.');});
  if(a==='use'||a==='useall'){
   const pick=p.list.answers.map(x=>({x,v:buAnswer(x)})).filter(r=>r.v.can&&(a==='useall'||r.x.id===v)),shuts=pick.filter(r=>r.v.shuts).length,joins=pick.filter(r=>r.v.joins).length;
   if((a==='useall'||joins)&&!confirm(a==='useall'?`Save ${buMany(pick.length,'answer')}?${shuts?` This closes ${buMany(shuts,'store')}.`:''}${joins?` It combines the stores on ${buMany(joins,'burp')}, which can’t be undone.`:''}`:'Combine these stores? This can’t be undone.'))return;
   buAiDo(async()=>{await buAiUse(pick.map(r=>r.x.id));p.list=await brRpc('fd_ai_run',{action:'list',run:p.list.run.id});await refresh();buBoardLoad().catch(brSay);});
  }
 };
}
function buBoardRender(keep){
 const b=buBoard,every=Object.keys(b.counts).filter(k=>!k.startsWith('park-')),sum=p=>every.reduce((n,k)=>n+(b.counts[k]?.[p]||0),0),total=every.reduce((n,k)=>n+buCount(k,true),0),box=document.querySelector('.bu-box'),top=keep&&box?box.scrollTop:0;
 monPut('bu-strip',`<b>${monNum(total)}</b><span>${b.q||filters.priority||filters.brand||filters.ai?'burps match':filters.status==='ACTIVE'||!filters.status?'open burps':filters.status==='DEFERRED'?'parked burps':'burps'}</span>${buLevels.map(p=>`<button type="button" class="br-lv ${sum(p)?p:'zero'}${filters.priority&&filters.priority!==p?' off':''}" data-do="level:${p}" aria-pressed="${filters.priority===p}"><b>${monNum(sum(p))}</b>${nice(p)}</button>`).join('')}<div class="bu-ai" role="group" aria-label="AI review">${[['PENDING','pend',n=>`<b>${n}</b> Pending`,'pending AI review'],['REVIEWED','rev',n=>`Reviewed <b>${n}</b>`,'reviewed by AI and still need a decision']].map(([k,c,t,say])=>`<button type="button" class="${c}${filters.ai&&filters.ai!==k?' off':''}" data-do="ai:${k}" aria-pressed="${filters.ai===k}" aria-label="${monNum(b.ai[k]||0)} ${say}">${t(monNum(b.ai[k]||0))}</button>`).join(buMid())}</div>${buPanel.s?.problem&&!buPanel.open?`<span class="bu-aiwarn" role="status">${esc(buPanel.s.problem)}</span>`:''}`);
 const group=(part,[base,name,says,h1,h2,asks])=>{
  const k=part+base,ask=part==='task-';
  const n=buCount(k),on=b.kind===k,c=b.counts[k]||{},from=n?b.all?1:b.at+1:0,to=b.all?b.rows.length:Math.min(n,b.at+b.rows.length);
  return `<button type="button" class="bu-group${on?' on':''}" data-do="kind:${k}" aria-expanded="${on}"><i aria-hidden="true">▶</i><strong>${esc(name)}</strong><span>${esc(ask?asks:says)}</span><span class="bu-pills">${buLevels.filter(p=>c[p]&&(!filters.priority||p===filters.priority)).map(p=>`<span class="bu-p ${p}" title="${nice(p)}">${monNum(c[p])}</span>`).join('')}</span><b>${monNum(n)}</b></button>`
   +(on?`<div class="bu-nav"><span>${b.loading?'Loading…':n?`${monNum(from)}–${monNum(to)} of ${monNum(n)}`:'Nothing here'}</span><button type="button" class="br-btn small" data-do="prev" ${b.all||!b.at||b.loading?'disabled':''}>‹ Previous 50</button><button type="button" class="br-btn small" data-do="next" ${b.all||b.at+50>=n||b.loading?'disabled':''}>Next 50 ›</button>${n>50?`<button type="button" class="br-btn small" data-do="all" ${b.all||b.loading?'disabled':''}>Load all</button>`:''}
    <label>Sort <select class="br-f" data-sort>${[['priority',ask?'Answered first':'Priority'],['age','Oldest first'],['address','Address'],...(base==='pin'?[['far','Farthest off']]:[])].map(([v,l])=>`<option value="${v}" ${b.sort===v?'selected':''}>${l}</option>`).join('')}</select></label></div>
    <div class="bu-box"><table class="bu-t"><thead><tr><th scope="col" style="width:94px">Priority</th><th scope="col" style="width:27%">Store</th><th scope="col" style="width:26%">${esc(ask?'What we have':h1)}</th><th scope="col">${esc(ask?'Customers said':h2)}</th><th scope="col" style="width:172px"><span class="br-src"><span>FSQ</span><span>ATP</span><span>OSM</span><span>BRAND</span></span></th><th scope="col" style="width:52px">Age</th></tr></thead><tbody>${b.rows.map(ask?buAskRow:buRow).join('')||`<tr><td colspan="6" class="br-none">${b.loading?'Loading…':'Nothing here.'}</td></tr>`}</tbody></table></div>`:'');};
 // Groups with nothing in them are left out.
 const kinds=buKindRows([...Object.keys(b.counts),...b.kind?[b.kind]:[]]),[own,asked,parked]=buParts.map(part=>kinds.filter(([k])=>buShown(b,part+k)).map(x=>group(part,x)).join('')),head=(part,name,say)=>`<div class="bu-part"><h2>${name}</h2><span>${say}</span><b>${monNum(kinds.reduce((n,[k])=>n+buCount(part+k),0))}</b></div>`;
 const none=b.loading?'Loading…':b.q||filters.priority||filters.brand||filters.ai||filters.assigned||filters.run?'No burps match.':filters.status==='ACTIVE'||!filters.status?'No open burps.':filters.status==='DEFERRED'?'Nothing is parked.':'Nothing here.';
 monPut('bu-groups',(asked?(own?head('',filters.status==='DEFERRED'?'Parked':'Burps',filters.status==='DEFERRED'?'Nothing to do until something changes':'Only you or the AI can settle these')+own:'')+head('task-',filters.status==='DEFERRED'?'Parked, and customers are asked':'Verification tasks',filters.status==='DEFERRED'?'An answer brings it back':'Customers are being asked these')+asked:own?(filters.status==='DEFERRED'?head('','Parked','Nothing to do until something changes'):parked?head('','Burps','Only you or the AI can settle these'):'')+own:`<p class="br-none">${none}</p>`)+(parked?head('park-','Parked','Nothing to do until something changes')+parked:''));
 const now=document.querySelector('.bu-box');if(now&&top)now.scrollTop=top;
}
// A brand added since the page was opened joins the dropdown.
function buTakeBrands(list){
 const s=document.querySelector('#bu-page [data-filter="brand"]');if(!list||!s||document.activeElement===s||JSON.stringify(list)===JSON.stringify(enums.brands||[]))return;
 enums.brands=list;s.innerHTML=[['','All brands'],...list.map(x=>[x.brand_id,x.name])].map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join('');s.value=filters.brand||'';
}
async function buBoardLoad(){
 const b=buBoard,seq=++b.seq;b.loading=true;
 const ask=(offset,limit)=>brRpc('fd_burp_cases',{...buFilters(),kind:b.kind,offset,limit}),live=()=>seq===b.seq&&document.getElementById('bu-groups');
 try{
  const many=b.kind.startsWith('task-')?500:100,d=await ask(b.all?0:b.at,b.all?many:50);if(!live())return;buTakeKinds(d.kinds);buTakeBrands(d.brands);b.counts=d.counts;b.ai=d.ai||{};b.rows=d.items;
  if(b.all)for(let last=d.items.length;last===many;){buBoardRender(true);const more=await ask(b.rows.length,many);if(!live())return;last=more.items.length;b.rows=[...b.rows,...more.items];}
 }catch(e){if(live()){b.loading=false;buBoardRender();}throw e;}
 b.loading=false;buBoardRender(true);
}
queue=async()=>{
 const b=buBoard,people=enums.administrators||[],brands=enums.brands||[],pick=(rows,now,first)=>`<option value="">${first}</option>`+rows.map(([v,l])=>`<option value="${esc(v)}" ${String(now||'')===String(v)?'selected':''}>${esc(l)}</option>`).join('');
 const brand=filters.brand&&!brands.some(x=>x.brand_id===filters.brand)?[[filters.brand,'This brand']]:[];
 shell('Cases',`<div class="br bu" id="bu-page"><div class="bu-aibar"><section class="bu-strip" id="bu-strip" aria-label="Totals"></section><section class="bu-aip" id="bu-aip" role="dialog" aria-label="AI review" hidden></section></div><section class="br-card bu-list"><div class="bu-tools"><input id="bu-q" class="br-f" type="search" aria-label="Search burps and tasks" placeholder="Street number, ZIP, street, city or phone" value="${esc(b.q)}">
  <select class="br-f" data-filter="brand" aria-label="Brand">${pick([...brand,...brands.map(x=>[x.brand_id,x.name])],filters.brand,'All brands')}</select>
  <select class="br-f" data-filter="status" aria-label="Status">${[['ACTIVE','Open'],['DEFERRED','Parked'],['RESOLVED','Settled'],['ALL','All']].map(([v,l])=>`<option value="${v}" ${(filters.status||'ACTIVE')===v?'selected':''}>${l}</option>`).join('')}</select>
  <select class="br-f" data-filter="assigned" aria-label="Assigned to">${pick([['none','Nobody'],...people.map(p=>[p.user_id,p.display_name])],filters.assigned,'Anyone')}</select>${filters.run?'<button type="button" class="br-btn" data-do="run">Showing one run ✕</button>':''}</div><div id="bu-groups"></div></section></div>`);
 const root=document.getElementById('bu-page'),load=()=>buBoardLoad().catch(brSay),find=brWait(()=>{b.at=0;b.all=false;load();},220);
 root.querySelector('#bu-q').oninput=e=>{b.q=e.target.value.trim();find();};
 root.onchange=e=>{const f=e.target.dataset.filter;if(e.target.closest('#bu-aip'))return;if(f){filters={...filters,[f]:e.target.value};b.at=0;b.all=false;load();}else if(e.target.matches('[data-sort]')){b.sort=e.target.value;b.at=0;b.all=false;load();}};
 buAiWire(document.getElementById('bu-aip'));root.onkeydown=e=>{if(e.key==='Escape'&&buPanel.open&&e.target.closest('#bu-aip')){buPanel.open=false;buAiDraw();buBoardRender(true);document.querySelector('[data-do="aip"]')?.focus();}};
 root.onclick=e=>{
  if(e.target.closest('#bu-aip'))return;
  const go=e.target.closest('[data-do]'),row=e.target.closest('tr[data-id],tr[data-to]');
  if(row&&!e.target.closest('a')&&!String(getSelection())){location.hash=row.dataset.to||'case/'+row.dataset.id;return;}if(!go)return;
  const [act,id]=go.dataset.do.split(':');
  if(act==='kind'){const shut=b.kind===id;Object.assign(b,{kind:shut?'':id,at:0,all:false,rows:[],sort:'priority',top:0});if(shut){b.seq++;b.loading=false;return buBoardRender();}b.loading=true;buBoardRender();root.querySelector('.bu-group.on')?.scrollIntoView({block:'nearest'});}
  if(act==='level')filters={...filters,priority:filters.priority===id?'':id},b.at=0,b.all=false;
  if(act==='aip'){const p=buPanel;p.open=!p.open;p.problem='';buBoardRender(true);buAiDraw();if(p.open){brRpc('fd_ai_settings',{}).then(buAiTake).catch(brSay);if(p.tab==='ans')buAiList(p.list?.run?.id||'').catch(brSay);}return;}
  if(act==='ai'){filters={...filters,ai:filters.ai===id?'':id};b.at=0;b.all=false;
   // Open the first group that has any, when the open one has none.
   return buBoardLoad().then(()=>{const k=filters.ai&&!buCount(b.kind)&&buParts.flatMap(p=>buKindRows(Object.keys(b.counts)).map(([k])=>p+k)).find(k=>buCount(k));if(k){Object.assign(b,{kind:k,rows:[],sort:'priority',top:0});return buBoardLoad();}}).catch(brSay);}
  if(act==='run'){filters={...filters,run:''};b.at=0;return queue().catch(showError);}
  if(act==='prev')b.at=Math.max(0,b.at-50),document.querySelector('.bu-box').scrollTop=0;
  if(act==='next')b.at+=50,document.querySelector('.bu-box').scrollTop=0;
  if(act==='all')b.all=true,b.at=0;
  load();
 };
 buAiDraw();brRpc('fd_ai_settings',{}).then(buAiTake).catch(()=>{});
 const top=b.top;await buBoardLoad();if(top){const box=document.querySelector('.bu-box');if(box)box.scrollTop=top;}
};

// One burp ------------------------------------------------------------------------
let bu=null;
const buColors=['#5935bb','#c2570c','#0f7a6c','#1d5fbf','#8a2d6b','#7a6212','#4b5563','#a21caf'];
// Live is in the database, whatever its status. Incoming is held by ingestion. Reference is only for comparing.
const buBands={live:['Live','in your database'],in:['Incoming','not in your database yet'],ref:['Reference','for comparison only']};
const buGroup=(d,c)=>c.role==='store'?'live':!d.business&&c.role==='source'&&!c.nearby&&!buOwner(d.columns,c)?'in':'ref';
const buSort=d=>{const order=d.business?['live','ref']:['in','live','ref'];d.columns=order.flatMap(g=>d.columns.filter(c=>buGroup(d,c)===g));};
function buHeads(d){
 let letter=0;const lone=buStores(d.columns).length===1&&!buOwn(d.columns),many=d.kind==='same'&&buAll(d.columns).length>1,twins=c=>d.columns.filter(x=>x.role==='source'&&!x.nearby&&x.provider===c.provider);
 return d.columns.map(c=>{
  if(c.role==='census')return {name:'US Census',sub:'Address lookup'};
  if(c.role==='store'){const from=[...new Set((c.ids||[]).map(i=>buName(i.provider)))].join(', ');return {name:c.also?'Another '+(d.brand_name||'store'):c.own&&!many?'This store':lone?'Live store':'Store '+String.fromCharCode(65+letter++),sub:c.gone?'No longer in the database':(c.also?'Same phone. ':c.own&&d.rejected?'Rejected. ':'')+'From '+from};}
  const seen=c.seen?(c.provider==='ATP'?'Collected ':c.provider==='OSM'?'Map data, ':'Updated ')+buDate(c.seen):'',same=twins(c);
  return {name:c.nearby?c.name:buName(c.provider)+(same.length>1?' '+String.fromCharCode(65+same.indexOf(c)):''),sub:c.nearby?'Same address. '+buName(c.provider)+(seen?', '+seen[0].toLowerCase()+seen.slice(1):''):(c.competing?'Fits the same store. ':'')+seen};
 });
}
const buCountWord=n=>({2:'Two',3:'Three',4:'Four'})[n]||String(n);
// The store to keep when several are one: the one with the most sources, then a phone.
const buBest=cols=>buAll(cols).sort((a,b)=>(b.ids?.length||0)-(a.ids?.length||0)||(b.phone?1:0)-(a.phone?1:0))[0];
// What the burp says, in words. Everything here is worked out from the columns.
function buStory(d){
 const cols=d.columns,me=buIncoming(cols),stores=buStores(cols),src=buSources(cols),x=d.correction||{},brand=d.brand_name||'this brand',own=buOwn(cols)||{};
 const out={head:d.summary,why:'',suggest:'',act:null,from:Math.max(0,cols.indexOf(me))},vote=(f,v)=>src.filter(c=>buValue(c,f)&&(buText[f]?buText[f].key(c[f])===buText[f].key(v):buFlat(buValue(c,f))===buFlat(v)));
 const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1),heads=buHeads(d),each=a=>[...new Set(a.map(c=>heads[cols.indexOf(c)].name))],names=a=>list(each(a)),does=(a,one,many)=>each(a).length>1?many:one;
 if(d.kind==='same'){
  const best=buBest(cols),again=buOwner(cols,me)&&stores.length>1;if(best)out.from=cols.indexOf(best);
  const s=stores[0],first=buAll(cols)[0],rest=again||buOwn(cols)?buAll(cols).slice(1):stores,from=again||buOwn(cols)?first:me,close=rest.length&&rest.every(s=>(buMetres(buPin(from),buPin(s))??1e9)<=150&&(buHouse(from.street)&&buHouse(from.street)===buHouse(s.street)||buDigits(from.phone)&&buDigits(from.phone)===buDigits(s.phone)));
  if(d.subtype==='MULTIPLE_EXISTING_BUSINESSES'){out.head=again?`${buCountWord(stores.length)} live stores look like the same place`:`This record fits ${stores.length} live stores`;out.why=again?'A record you already have came in again and fits more than one of them, so ingestion stopped to ask.':'Ingestion couldn’t tell which one to update, so it stopped instead of guessing.';}
  else if(d.subtype==='COMPETING_GROUPS'){out.head=again?`${buCountWord(stores.length)} live stores look like the same place`:'More than one incoming record fits the same store';out.why=again?'Records you already have came in again and fit more than one of them, so ingestion stopped to ask.':'Only one of them can be that store, so ingestion stopped to ask which.';}
  else if(d.subtype==='DUPLICATE_SUSPECTED'&&d.origin==='BURP'){out.head='Two live records look like the same store';out.why=`They’re both this brand and close together. This has to be settled before asking whether one of them closed.`;}
  else if(d.subtype==='DUPLICATE_SUSPECTED'){const n=cols.filter(c=>c.role==='store'&&!c.also).length;out.head=`${buCountWord(n)} new stores may be the same place`;out.why=n>2?'All were created in the same run. Some or all of them may be one store.':'Both were created in the same run. If they’re one store, they need combining.';}
  else if(d.subtype==='BLOCKED_MATCH'){const i=s?.store||{};out.head='This store may already be live, so it wasn’t created';out.why=`It shares ${buReasons(i.matched_on)||'something in common'} with ${s?buAddr(s):'a live store'}, but ${buReasons(i.kept_apart_by)||'something kept them apart'}.`;}
  else {out.head='This record already belongs to a live store';out.why='An older run stopped here even though both sides carry the same source ID. The matching has since been fixed, so a new run shouldn’t raise this again.';}
  const label=c=>heads[cols.indexOf(c)].name;if(close)out.act='merge';
  out.suggest=!stores.length?'':close?`they look like one store.${best&&(stores.length>1||buOwn(cols))?` Keep ${label(best)}, which has the most sources behind it.`:''}`:'compare the street, phone and pins. They don’t agree on enough to call it.';
 }
 if(d.kind==='open'){
  const shut=src.filter(c=>c.closed),up=src.filter(c=>!c.closed),other=cols.find(c=>c.also);
  if(d.subtype==='LIKELY_CLOSED'){out.head='This store is probably gone, so it wasn’t created';out.why=d.summary.replace(/^Not created\. This store is probably gone\.\s*/,'').replace(/ Confirm whether.*$/,'');}
  else if(d.subtype==='CLOSED_STORE_NEW_RECORD'){out.head='This store is marked closed, but a new record turned up';out.why='A closed store doesn’t usually gain a record. It may have reopened.';}
  else{out.head=shut.length?`${names(shut)} says this store closed on ${buDate(shut[0].closed)}`:'A source says this store closed';out.why=up.length?`${names(up)} still ${does(up,'lists','list')} it, so ingestion left it open and asked.`:'Another record showed it operating at the time, so ingestion left it open and asked.';}
  // A map entry can outlive a store by years, so OpenStreetMap alone never settles it.
  const last=shut.map(c=>c.closed).sort().at(-1)||'',newer=up.filter(c=>c.provider!=='OSM'&&c.seen&&c.seen>last);
  if(d.subtype==='CLOSED_STORE_NEW_RECORD')out.suggest='check Street View to see whether it’s open again.';
  else if(other)out.suggest=`it has probably moved or was listed twice. Another live ${brand}, at ${buAddr(other)}, has the same phone.`;
  else if(shut.length&&newer.length&&d.business){out.suggest=`it’s still open. ${names(newer)} ${does(newer,'lists','list')} it, and ${newer.length>1?'those are':'that’s'} newer than the closing date.`;out.act='keep';}
  else if(up.length)out.suggest=`check Street View. Only ${names(up)} still ${does(up,'lists','list')} it${up.every(c=>c.provider==='OSM')?', and map data can be years old':''}.`;
  else if(shut.length)out.suggest='closed. No other source lists it now.';
 }
 if(d.kind==='real'){out.head='Is there really a store here?';out.why=`Only ${names(src)||'one source'} ${does(src,'lists','list')} it. ${d.summary.replace(/^Business existence needs validation\.\s*/,'')}`;out.suggest=d.unlisted?'leave it parked unless you know there’s a store.':'check the map and Street View before you answer.';}
 if(d.kind==='brand'){out.head=`This may not be a ${brand}`;out.why=`The record is named “${me.name||''}”, which doesn’t read like one of its stores.`;out.suggest=/office|corporate|headquarters|training|warehouse|distribution/i.test(me.name||'')?'not a restaurant. The name reads like an office.':'';}
 if(buText[d.kind]&&x.field){
  const k=d.kind,{show,noun}=buText[k],a=vote(k,x.original),b=vote(k,x.proposed),by=buName(x.proposed_by);out.head=`${by} has a different ${noun}`;
  out.why=`We have ${show(x.original)||'none'}${x.original_by&&x.original_by!=='ingestion'?` from ${buName(x.original_by)}`:''}. ${by} says ${show(x.proposed)}.`;
  const deep=v=>buSite(v).includes('/');let keep=k==='name'?buTrust(a)===buTrust(b)?null:buTrust(a)>buTrust(b):a.length>=b.length,reason='';
  if(k==='website'){keep=deep(x.original)===deep(x.proposed)?null:deep(x.original);reason=keep===null?'':keep?` It’s a page for one store. ${by}’s is only a home page.`:' It’s a page for one store. Ours is only a home page.';}
  if(keep===null)out.suggest=k==='website'?'open both and see which one is this store’s page.':'check Street View for the sign. The sources are split.';
  else{const back=keep?a:b;out.suggest=(k==='website'?keep?'keep ours.':`use ${by}’s.`:`${keep?'keep':'use'} ${show(keep?x.original:x.proposed)}.`)+(reason||(back.length?` ${names(back)} ${does(back,'has it','agree')}.`:''));out.act=keep?'keep':'use';}
 }
 if(d.kind==='pin'&&x.field){
  const old=x.original,neu=x.proposed,pins=cols.filter(c=>!c.own&&!c.nearby&&buPin(c)&&c.role!=='store'),by=p=>pins.filter(c=>(buMetres(buPin(c),p)??1e9)<=250),there=by(neu),here=by(old),m=buMetres(old,neu);
  out.head=`Our map pin is ${m===null?'far':buFar(m)} from ${x.proposed_by==='CENSUS'?'the address':'the one '+buName(x.proposed_by)+' has'}`;out.why=`${buName(x.proposed_by)} places ${own.street||'this address'} ${m===null?'elsewhere':buFar(m)+' away'} from our pin. Anything over 250 m is raised.`;
  const good=there.find(c=>c.provider==='ATP')||there.find(c=>c.role==='source');
  if(there.length>=2&&there.length>here.length){out.suggest=`move the pin. ${names(there)} are all near the new spot.`;out.act='move';out.move=good?buPin(good):neu;}
  else if(here.length>there.length){out.suggest='keep our pin. More sources are near it.';out.act='keep';}
  else out.suggest='look at the map first. The sources are split.';
 }
 if(d.kind==='addr'){
  const off=['street','city','zip'].filter(f=>src.some(c=>buSame(f,me,c)===false)),label={street:'street',city:'city name',zip:'ZIP'};
  out.head=d.rejected?own.street?'This store was rejected, but it now has a full address':'This store was rejected because its address is incomplete':off.length?`Sources disagree on the ${list(off.map(f=>label[f]))}`:'Sources write this address differently';
  out.why=(d.rejected?'Settling the address should bring it back. ':'')+(off.length?off.map(f=>`${label[f][0].toUpperCase()+label[f].slice(1)}: ${[...new Set([me,...src].map(c=>buValue(c,f)).filter(Boolean))].map(v=>'“'+v+'”').join(' or ')}.`).join(' '):'The street, city and ZIP match once abbreviations are ignored.');
  const back=off.map(f=>[f,vote(f,buValue(me,f)).length,src.filter(c=>buValue(c,f)).length]);const strong=!back.length||back.every(([,a,n])=>a*2>n),split=back.every(([,a,n])=>a*2>=n);
  out.suggest=strong?`keep “${off.length?list(off.map(f=>buValue(me,f))):me.street||''}”.${off.length?' Most sources agree with it.':''}`:split?'check which one is right. The sources are split.':'check which one is right. Most sources don’t agree with ours.';if(strong&&!d.rejected&&d.business)out.act='keep';
 }
 return out;
}
const buReasonWords={identity:'the same source ID',address:'the same address',phone:'the same phone',proximity:'a pin within 150 m',census:'the same US Census address',brand:'the names don’t look like one brand',region:'the states differ',distance:'the pins are more than 150 m apart',street_tokens:'the street names differ',shared_pin:'several different stores share that pin'};
const buReasons=a=>(a||[]).map(r=>buReasonWords[r]||String(r).replace(/_/g,' ')).join(' and ');
function buChecks(d){
 const cols=d.columns,both=d.kind==='same'&&buAll(cols).length>1&&(buOwn(cols)||buOwner(cols,buIncoming(cols))),me=both?buAll(cols)[0]:buIncoming(cols),said=[...(buOwn(cols)?[me]:[]),...buSources(cols)].map(c=>buShut(buStatus(c))),rest=both?buAll(cols).slice(1):d.kind==='same'?buStores(cols):cols.filter(c=>c!==me&&!c.also&&!c.nearby),out=d.kind==='open'?[said.includes(true)&&said.includes(false)?['x','Open or closed: sources disagree']:['y',said[0]?'All say closed':'All say open']]:[];
 if(d.kind==='website'||d.kind==='name'){const x=d.correction||{},t=buText[d.kind];out.push(x.field&&t.key(x.original)!==t.key(x.proposed)?['x',d.kind==='name'?'Names differ':'Websites differ']:['y',d.kind==='name'?'Names match':'Websites match']);}
 const add=(vals,yes,no,none)=>{const known=vals.filter(v=>v!==null);out.push(!known.length?['?',none]:known.every(Boolean)?['y',yes]:['x',no]);};
 add(rest.map(c=>{const a=buHouse(me.street),b=buHouse(c.street);return a&&b?a===b:null;}),'Street number matches','Street numbers differ','No street number to compare');
 add(rest.map(c=>buSame('zip',me,c)),'ZIP matches','ZIPs differ','No ZIP to compare');add(rest.map(c=>buSame('city',me,c)),'City matches','City is written differently','No city to compare');
 add(rest.map(c=>buSame('phone',me,c)),'Phone matches','Phones differ','No phone to compare');
 const far=Math.max(...rest.map(c=>buMetres(buPin(me),buPin(c))??-1));out.push(far<0?['?','No pins to compare']:far<=250?['y',far<1?'Pins are in the same spot':`Pins are within ${buFar(far)}`]:['x',`Pins are up to ${buFar(far)} apart`]);
 return out;
}
// Each answer: key, label, what it does, and whether its path is proven.
function buActs(d,story){
 const x=d.correction||{},held=!d.business,kept='Closes this burp and remembers your answer.\n',soon=false,pending=x.state==='Pending',cols=d.columns;
 if(buText[d.kind]&&x.field){
  const k=d.kind,{show,noun}=buText[k],task=k==='name'?'':'\nCloses the community task.',site=k==='website',can=pending&&!held;
  return [['keep',site?'Keep our website':'Keep '+(show(x.original)||'no '+noun),`Keeps it${k==='name'?' and remembers your answer':' and marks it checked by a person'}.${task}${task?' ':'\n'}The other ${k==='phone'?'number':noun} isn’t raised again.`,can&&!!x.original],
   ['use',site?`Use ${buName(x.proposed_by)}’s website`:'Use '+show(x.proposed),`Saves it instead. ${k==='phone'?'The old number':'The old '+noun} isn’t raised again.${task}`,can],
   ['type','Neither, I’ll type it',`Saves the ${noun} you type in “Final record”.${task}`,can]];
 }
 if(d.kind==='pin'&&x.field)return [['move','Move the pin','Saves the pin in “Final record” and marks it checked by a person.\nCloses the community task.',pending],['keep','Our pin is right','Keeps it. This disagreement isn’t raised again.\nCloses the community task.',pending&&!!x.original],['hand','Place it by hand','Drag the big pin on the map, then save.\nCloses the community task.',pending]];
 if(d.kind==='same'){
  const all=buAll(cols),heads=buHeads(d),name=c=>heads[cols.indexOf(c)].name,best=buBest(cols),others=all.filter(c=>c!==best),list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1),fresh=buSources(cols).some(c=>!buOwner(cols,c));
  if(!all.length)return [];
  const ids=new Map();[...all.flatMap(c=>c.ids||[]),...buSources(cols).map(c=>({provider:c.provider,id:c.id}))].forEach(i=>ids.set(i.provider+i.id,buName(i.provider)));
  const have=[...new Set(ids.values())].map(n=>{const k=[...ids.values()].filter(x=>x===n).length;return k>1?`${k===2?'both':'all '+k} ${n} IDs`:n;}),people=list(others.map(c=>buPeople(d,c.id)).filter(Boolean));
  const more=fresh?[['new','It’s a new store','Creates a store from the “Final record” column.',soon],['bad','Incomplete record','There isn’t enough to go on, so it’s rejected and hidden from the app.',soon]]:[];
  if(all.length===1)return [['merge','It’s the same store',`Saves the “Final record” on the live store${fresh?' and adds this record’s source ID to it':''}.`,true],...more];
  return [['merge','Combine into one store',`Keeps ${name(best)} and moves everything from ${list(others.map(name))} onto it. ${name(best)} ends up with ${list(have)}.\n${people?`${people} from customers move with it.\n`:''}${list(others.map(name))} ${others.length>1?'are':'is'} then deleted. This can’t be undone.`,true],
   ['two','Keep them separate','Saves a final record for each store and remembers they’re separate, so this isn’t raised again.\nPick a status for each one.',true],...more];
 }
 if(d.kind==='open')return [...(d.subtype==='CLOSED_STORE_NEW_RECORD'?[['open','It’s open again','Marks the store Active.',!held]]:[['shut','It’s closed','Marks the store closed and cancels its other burps and tasks.',!held]]),...(held?[['new','It’s open','Creates the store.',soon]]:[d.subtype==='CLOSED_STORE_NEW_RECORD'?['keep','It’s still closed',kept+'This record isn’t raised again.',true]:['keep','It’s still open',kept+'It’s only raised again if a source reports a new closing date.',true]]),['ask','Can’t tell yet, ask the community','Opens a task for people nearby.',soon]];
 if(d.unlisted)return [['open','Yes, there’s a store here','Marks the store Active, so customers see it.',!held],['bad','No, there’s no store here','Rejects the store and closes this burp.',!held]];
 if(d.kind==='real')return [...(held?[]:[['keep','Yes, there’s a store here',kept+'It isn’t raised again.',true]]),['bad','No, there’s no store here','Rejects the store, hides it from the app and cancels its other burps and tasks.',!held],['ask','Can’t tell yet, ask the community','Opens a task for people nearby.',soon]];
 if(d.kind==='brand')return [['bad','Not a restaurant',held?'Saves it as Rejected, hidden from the app.\nIt isn’t raised again.':'Rejects the store, hides it from the app and cancels its other burps and tasks.',true],held?['open',`Yes, it’s a ${d.brand_name||'store'}`,'Creates the store from “Final record” as Active.\nThis name isn’t raised again.',true]:['keep',`Yes, it’s a ${d.brand_name||'store'}`,kept+'This name isn’t raised again.',true]];
 if(d.kind==='addr'&&d.rejected)return [['reopen','Save the address and reopen the store','Saves the “Final record” column.\nChanges the store from Rejected to Active.',!held],['bad','Incomplete record','There still isn’t enough to go on, so it stays rejected.\nIf a later record fills in the address, it runs as new.',soon]];
 if(d.kind==='addr')return [...(held?[]:[['keep','Keep the address we have',kept+'It’s only raised again if a source reports a new address.',true]]),['save','Save the changed address','Saves the street, city, state and ZIP in “Final record”.\nThe addresses you didn’t pick aren’t raised again.',!held],['ask','Can’t tell yet, ask the community','Opens a task for people nearby.',soon]];
 return [];
}
// Every field on a live store can be changed from any burp. On a burp that asks about the status, it goes with the answer.
const buPlace=['street','city','state','zip'],buMine={phone:['phone'],website:['website'],name:['name'],pin:['pin'],open:['status'],real:[],brand:[],addr:buPlace,same:[]};
// A record held for its name, being saved as a store: every field can be changed first.
const buNew=()=>bu.d.kind==='brand'&&!bu.d.business&&bu.act==='open';
const buStatusFree=()=>!bu.shut&&!!bu.d.business&&!['same','open','real'].includes(bu.d.kind)&&!bu.d.rejected&&user.role==='ADMIN';
const buOpen=f=>bu.d.kind==='same'?f!=='status':bu.d.business?f==='status'?bu.d.kind==='open'||buStatusFree():true:buNew()?f!=='status':buMine[bu.d.kind].includes(f);
const buTypes=f=>{const k=bu.d.kind;if(k==='same')return f!=='status';if(buText[k]&&k===f)return bu.act==='type';if(k==='pin'&&f==='pin')return ['move','hand'].includes(bu.act);return f!=='status'&&(!!bu.d.business||buNew()||k==='addr'&&buPlace.includes(f));};
// Some held records have their whole address in the street. Only the street is saved.
const buStart=f=>{const c=bu.d.columns[bu.story.from]||{},v=buValue(c,f);return f==='street'&&!bu.d.business&&bu.d.kind==='brand'&&c.city&&v.toLowerCase().includes(', '+c.city.toLowerCase())?v.split(',')[0].trim():v;};
// The final records on a "Same store?" burp: one when combining, one for each store that stays when not.
function buFinals(){
 const cols=bu.d.columns,all=buAll(cols),heads=buHeads(bu.d),one=bu.act!=='two';
 const make=(c,rest)=>({id:c.id,col:c,at:cols.indexOf(c),retire:rest,name:one?'Final record':'Final '+heads[cols.indexOf(c)].name.replace('Store ','')});
 if(!all.length)return [];
 if(one){const best=buBest(cols);return [make(best,all.filter(c=>c!==best))];}
 return all.filter(c=>!bu.into[c.id]).map(c=>make(c,all.filter(x=>bu.into[x.id]===c.id)));
}
// How far apart the pins of the stores going into one record are, when that is far enough to be a pin burp.
function buPinsApart(x){
 const p=[x.col,...x.retire].map(buPin).filter(Boolean);let far=0;p.forEach((a,i)=>p.slice(i+1).forEach(b=>{far=Math.max(far,buMetres(a,b)??0);}));return far>250?far:0;
}
const buKeyOf=x=>bu.act==='two'?x.id:'one';
// What a final record starts as. A blank is filled from the stores and sources going into it.
function buFrom(x,f){
 if(f==='pin'&&buPinsApart(x))return '';
 const cols=bu.d.columns,own=buValue(x.col,f);if(own||f==='status')return own;
 const place=buPlace.includes(f)&&x.col.street;if(place)return '';
 for(const c of [...x.retire,...buSources(cols).filter(c=>{const o=buOwner(cols,c);return o===x.col||x.retire.includes(o);})]){const v=buValue(c,f);if(v)return v;}return '';
}
const buFinal=(x,f)=>bu.fin[buKeyOf(x)]?.[f]??buFrom(x,f);
const buSetFinal=(x,f,v)=>{(bu.fin[buKeyOf(x)]??={})[f]=v;};
const buWorking=()=>{const a=buFinals();return a.find(x=>x.id===bu.on)||a[0];};
// Combining saves the store as open, unless a burp or a closed store puts that in question. Then it has to be picked.
const buAskOpen=()=>(bu.d.also||[]).some(o=>o.kind==='open')||buAll(bu.d.columns).some(c=>/closed|unknown/i.test(c.status||''));
const buFinalStatus=x=>bu.fin[buKeyOf(x)]?.status??(bu.act==='two'||buAskOpen()?'':'open');
const buStatuses=[['open','Active'],['closed','Closed'],['not_store','Not a store'],['unsure','Can’t tell yet']];
function buSaves(f){
 const x=bu.d.correction||{},k=bu.d.kind;
 if(k==='same'){const w=buWorking();return w?buFinal(w,f):buStart(f);}
 if(f==='status'&&bu.right.status)return bu.right.status;
 if(k===f&&buText[f]&&x.field){const own=v=>f==='phone'?brTel(v):v||'';return bu.act==='use'?own(x.proposed):bu.act==='type'?bu.over[f]??'':own(x.original);}
 if(k===f&&f==='pin'&&x.field)return bu.act==='keep'||!bu.act?buPinText(x.original):bu.over.pin??buPinText(bu.story.move||x.proposed);
 if(f==='status'&&bu.act==='shut'){const c=buSources(bu.d.columns).find(c=>c.closed);return c?buStatus(c):'Closed';}
 if(f==='status'&&bu.act==='bad')return 'Not a store';
 if(f==='status'&&['open','new','reopen'].includes(bu.act))return 'Active';
 return bu.over[f]??buStart(f);
}
// Turn typed values into what gets saved, only for what differs from the live store.
function buChanged(now,was,skip=[]){
 const out={},differ=f=>!skip.includes(f)&&now(f).trim()!==was(f);
 if(differ('name')){if(!now('name').trim())throw Error('The store needs a name.');out.name=now('name').trim();}
 if(buPlace.some(differ))out.address=buReadPlace(now);
 if(differ('phone')&&buDigits(now('phone'))!==buDigits(was('phone'))){const n=buDigits(now('phone'));if(n&&n.length!==10)throw Error('Type a 10-digit phone number, or leave it blank.');out.phone=n?'+1'+n:null;}
 if(differ('pin')){const p=buReadPin(now('pin'));if(!p)throw Error('The pin needs a latitude and longitude, like 37.56923, -97.24503.');out.pin=p;}
 return out;
}
function buReadPlace(now){
 const [street,city,state,zip]=buPlace.map(f=>now(f).trim().replace(/\s+/g,' '));if(!street||!city||!/^[a-z]{2}$/i.test(state)||!/^\d{5}(-\d{4})?$/.test(zip))throw Error('The address needs a street, city, two-letter state and ZIP.');
 return [street,city.replace(/,/g,''),state.toUpperCase(),zip].join(', ');
}
const buExtras=()=>(bu.d.business||buNew())&&bu.d.kind!=='same'?buChanged(buSaves,buStart,buMine[bu.d.kind]):{};
const buExtraNames=()=>{if(!bu.d.business&&!buNew()||bu.d.kind==='same')return [];const mine=buMine[bu.d.kind],off=buFields.filter(([f])=>f!=='status'&&!mine.includes(f)&&buSaves(f).trim()!==buStart(f)).map(([f,l])=>buPlace.includes(f)?'address':l.toLowerCase());return [...new Set(off)];};
// Two final records that the next run would still see as one place.
function buAlike(){
 const a=buFinals();if(bu.act!=='two')return '';const out=[];
 for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const g=(x,f)=>buFinal(x,f),m=buMetres(buReadPin(g(a[i],'pin')),buReadPin(g(a[j],'pin'))),h=buHouse(g(a[i],'street')),p=buDigits(g(a[i],'phone')),why=[];
  if(h&&h===buHouse(g(a[j],'street'))&&g(a[i],'zip').slice(0,5)===g(a[j],'zip').slice(0,5))why.push('same street number and ZIP');if(p&&p===buDigits(g(a[j],'phone')))why.push('same phone');if(m!==null&&m<=50)why.push(m<1?'pins in the same spot':'pins '+buFar(m)+' apart');
  if(why.length)out.push(`${a[i].name} and ${a[j].name.replace('Final ','')} still look alike: ${why.join(', ')}.`);}
 return out.join(' ');
}
const buPeopleWords={ratings:['rating','ratings'],reviews:['review','reviews'],photos:['photo','photos'],videos:['video','videos'],shares:['share','shares'],check_ins:['check-in','check-ins']};
const buPeople=(d,id)=>Object.entries(d.customers?.[id]||{}).map(([k,n])=>`${monNum(n)} ${(buPeopleWords[k]||[k,k])[n===1?0:1]}`).join(', ');
// A value and an answer are one choice: picking either sets the other.
function buAgree(f,v){
 const d=bu.d,x=d.correction||{},has=k=>buActs(d,bu.story).some(a=>a[0]===k),to=(...ks)=>ks.find(has)||null;if(!buMine[d.kind].includes(f))return;
 if(buText[d.kind]){const key=buText[d.kind].key;bu.act=key(v)===key(x.original)?d.kind==='name'&&v!==x.original?'type':'keep':key(v)===key(x.proposed)?'use':'type';}
 if(d.kind==='pin')bu.act=(buMetres(buReadPin(v),x.original)??9)<2?'keep':'move';
 if(d.kind==='open')bu.act=buShut(v)===buShut(buStart('status'))&&d.business?to('keep'):buShut(v)?to('shut'):to('open','new');
 // Fixing only the capitals or spelling is still a change.
 if(d.kind==='addr'){const same=buPlace.every(k=>buSaves(k).trim()===buStart(k));bu.act=d.rejected?to('reopen'):same?to('keep'):to('save');}
}
const buReadPin=v=>{const m=String(v).trim().match(/^(-?\d+(?:\.\d+)?)[,\s]+(-?\d+(?:\.\d+)?)$/),p=m&&{latitude:+m[1],longitude:+m[2]};return p&&window.FeediaMaps.validPin(p)?p:null;};
function buTable(){
 const d=bu.d,all=d.columns,heads=buHeads(d),same=d.kind==='same'&&!bu.shut,two=same&&bu.act==='two',cols=two?all.filter(c=>c.role!=='store'||c.also):all,at=c=>all.indexOf(c);
 // With the live stores folded into the final records, compare against the one being worked on.
 const finals=same?buFinals():[null],pinned=x=>two?` style="right:${(finals.length-1-finals.indexOf(x))*150}px"`:'',work=same?buWorking():null,base=two&&all[bu.base]?.role==='store'?work.col:all[bu.base]||cols[0]||{},name=base===buIncoming(all)&&!buOwner(all,base)?d.business?'the live store':'the incoming record':heads[at(base)]?.name||'';
 const edge=i=>i&&buGroup(d,cols[i])!==buGroup(d,cols[i-1])?' class="edge"':'',tone=f=>{const v=two?buFinal(work,f):null;return v;};
 const rows=buFieldsFor(d.kind).map(([f,label])=>{
  // In "keep separate", green and red follow what is typed in the final record being worked on.
  const probe=two&&base===work.col?{...base,...(f==='pin'?buReadPin(tone('pin'))||{}:f==='status'?{}:{[f]:tone(f)})}:base;
  const cells=cols.map(c=>{const text=buValue(c,f),same=c===base?null:buSame(f,probe,c),shown=f==='pin'&&text?c===base?'Pin '+(at(c)+1):buPin(probe)?(m=>m<1?'Same spot':buFar(m)+' away')(buMetres(buPin(probe),buPin(c))):text:f==='website'?buSite(text):text;return {text,shown,same,c};});
  const differs=cells.some(c=>c.same===false)||two&&finals.some(x=>buFlat(buFinal(x,f))!==buFlat(buFinal(finals[0],f))),save=buSaves(f),live=buOpen(f)&&!bu.shut;
  if(bu.only&&!differs)return '';
  const last=finals.map(x=>{
   if(!x&&f==='status'&&buStatusFree()){const was=buStart(f);return `<td class="save"><select class="br-f" data-status aria-label="Status in the final record">${[...(['Active','Closed'].includes(was)?[]:[was]),'Active','Closed'].map(v=>`<option ${v===save?'selected':''}>${esc(v)}</option>`).join('')}</select>${save!==was?`<small>was ${esc(was)}</small>`:''}</td>`;}
   if(!x)return `<td class="save">${bu.shut||!buTypes(f)?`<span class="bu-keep">${esc((f==='website'?buSite(save):save)||'—')}</span>`:`<input class="br-f" data-save="${f}" aria-label="${label} in the final record" value="${esc(save)}">`}${!bu.shut&&buTypes(f)&&!buMine[d.kind].includes(f)&&save.trim()!==buStart(f)?`<small>was ${esc(buStart(f)||'blank')}</small>`:''}</td>`;
   const v=f==='status'?buFinalStatus(x):buFinal(x,f),was=buValue(x.col,f),on=two&&x===work||two&&x.id===work.id;
   return `<td class="save${on?' on':''}"${pinned(x)}>${f==='status'?`<select class="br-f${v?'':' need'}" data-fin="${x.id}:status" aria-label="Status for ${esc(x.name)}">${v?'':'<option value="">Pick one</option>'}${buStatuses.filter(([k])=>two||['open','closed'].includes(k)).map(([k,l])=>`<option value="${k}" ${k===v?'selected':''}>${l}</option>`).join('')}</select>`:`<input class="br-f${f==='pin'&&!v&&buPinsApart(x)?' need':''}" ${f==='pin'&&!v&&buPinsApart(x)?'placeholder="Pick one" ':''}data-fin="${x.id}:${f}" aria-label="${label} for ${esc(x.name)}" value="${esc(v)}">${v.trim()!==was?`<small>was ${esc(was||'blank')}</small>`:''}`}</td>`;}).join('');
  return `<tr><th scope="row">${label}</th>${cells.map((c,i)=>`<td${edge(i)}><button type="button" class="bu-v${!c.text?' n':c.same===null?'':c.same?' y':' x'}${live&&differs&&c.text&&(f==='status'&&buStatusFree()?buShut(c.text)===buShut(save):c.text===save)?' on':''}" data-do="use:${f}:${at(c.c)}" ${!c.text||!live||buLookOnly(c.c)?'disabled':''} title="${esc(c.text?c.text+(live&&buLookOnly(c.c)?'. OpenStreetMap is only for comparing':''):'Not given')}">${c.same===null||!c.text?'':`<b>${c.same?'✓':'✕'}</b>`}<span${f==='phone'?' class="tel"':''}>${esc(c.shown||'—')}</span></button></td>`).join('')}${last}</tr>`;}).join('');
 // Which store each source goes with. Known from its ID, or picked here when it is new.
 const stores=buAll(all),letter=c=>heads[at(c)].name,go=same||d.kind==='same';
 const belongs=go&&stores.length?`<tr class="bu-goes"><th scope="row">Belongs to</th>${cols.map((c,i)=>{const o=buOwner(all,c);return `<td${edge(i)}>${c.role!=='source'||c.nearby?'<span>—</span>':o?`<span>${esc(letter(o))}</span>`:two?`<select class="br-f${bu.give[c.provider+'|'+c.id]?'':' need'}" data-give="${esc(c.provider+'|'+c.id)}" aria-label="Which store this record belongs to"><option value="">Pick one</option>${finals.map(x=>`<option value="${x.id}" ${bu.give[c.provider+'|'+c.id]===x.id?'selected':''}>${esc(x.name.replace('Final','Store'))}</option>`).join('')}</select>`:'<span>New to you</span>'}</td>`;}).join('')}${finals.map(x=>x?`<td class="save${two&&x.id===work.id?' on':''}"${pinned(x)}><span>${esc([...new Set([x.col,...x.retire].flatMap(c=>(c.ids||[]).map(i=>buName(i.provider))))].join(', ')||'—')}</span></td>`:'<td class="save"></td>').join('')}</tr>`:'';
 const some=stores.some(c=>buPeople(d,c.id)),people=go&&some?`<tr class="bu-goes"><th scope="row">From users</th>${cols.map((c,i)=>`<td${edge(i)}><span>${esc(c.role==='store'&&buPeople(d,c.id)||'—')}</span></td>`).join('')}${finals.map(x=>x?`<td class="save"${pinned(x)}><span>${esc([x.col,...x.retire].map(c=>buPeople(d,c.id)).filter(Boolean).join(' + ')||'—')}</span></td>`:'<td class="save"></td>').join('')}</tr>`:'';
 const bands=['in','live','ref'].map(g=>[g,cols.filter(c=>buGroup(d,c)===g).length]).filter(([g,n])=>n).sort((a,b)=>cols.findIndex(c=>buGroup(d,c)===a[0])-cols.findIndex(c=>buGroup(d,c)===b[0])),can=!bu.shut&&buFieldsFor(d.kind).some(([f])=>buOpen(f));
 return `<div class="bu-key"><span><strong class="y">Green</strong> matches ${esc(two&&base===work.col?work.name:name)}, <strong class="x">red</strong> doesn’t. ${!can?'':two?`Click a value to put it in ${esc(work.name)}. Click the other Final heading to switch. `:'Click a value to use it, click it again to undo. '}${can&&d.columns.some(buLookOnly)?'OpenStreetMap is only for comparing. ':''}Click a heading to compare against it.</span><label><input type="checkbox" data-only ${bu.only?'checked':''}> Only differences</label></div>
 <div class="bu-wide"><table class="bu-c${two?' two':''}" style="min-width:${two?82+150*finals.length+cols.length*(cols.length>5?138:112):82+168+cols.length*132}px"><thead><tr class="bu-bands"><td class="first"></td>${bands.map(([g,n])=>`<th scope="colgroup" colspan="${n}" class="${g}"><span><strong>${buBands[g][0]}</strong> ${n>1?buBands[g][1]:{live:'in database',in:'not saved yet',ref:'to compare'}[g]}</span></th>`).join('')}${finals.map(x=>`<td class="save"${pinned(x)}></td>`).join('')}</tr>
  <tr><th scope="col" class="first"><span class="bu-hide">Field</span></th>${cols.map((c,i)=>{const h=heads[at(c)],on=base===c;return `<th scope="col"${edge(i)}><button type="button" class="bu-h" data-do="base:${at(c)}" aria-pressed="${on}"><strong${cols.length>4?' class="tight"':''}><i style="background:${buColors[at(c)%8]}">${at(c)+1}</i>${esc(h.name)}</strong>${on?'<em>Comparing to this.</em> ':''}${esc(h.sub)}</button></th>`;}).join('')}${finals.map(x=>!two?`<th scope="col" class="save"><strong>Final record</strong>${bu.shut?'':'What gets saved'}</th>`:`<th scope="col" class="save${x.id===work.id?' on':''}"${pinned(x)}><button type="button" class="bu-h" data-do="work:${x.id}" aria-pressed="${x.id===work.id}"><strong><i style="background:${buColors[x.at%8]}">${x.at+1}</i>${esc(x.name)}</strong>${x.id===work.id?'<em>Working on this one.</em> ':'Click to work on it. '}Starts as ${esc(letter(x.col))}.</button>${stores.length>2&&!x.retire.length?`<select class="br-f" data-into="${x.id}" aria-label="Combine ${esc(letter(x.col))} with another store"><option value="">Its own store</option>${finals.filter(y=>y!==x).map(y=>`<option value="${y.id}">Same as ${esc(letter(y.col))}</option>`).join('')}</select>`:''}${x.retire.map(c=>`<button type="button" class="br-btn small" data-do="split:${c.id}">${esc(letter(c))} goes in here ✕</button>`).join('')}</th>`).join('')}</tr></thead><tbody>${belongs}${rows||`<tr><td colspan="${cols.length+1+finals.length}" class="br-none">Nothing differs.</td></tr>`}${people}</tbody></table></div>${two&&buAlike()?`<p class="bu-note warn">${esc(buAlike())} Fix what’s wrong if you can. You won’t be asked about them again either way.</p>`:''}`;
}
const buSettled=d=>d.resolution==='no_action'?d.resolution_notes||'Closed with no change':({'settled_by_ai':d.resolution_notes||'Settled by the AI reviewer','Factual correction: original':'Kept the live value','Factual correction: proposed':'Used the other value','Factual correction: corrected':'Saved a corrected value'})[d.resolution]||nice(d.resolution||d.state);
function buMissing(){
 const left=buFinals().filter(x=>!buFinalStatus(x)).map(x=>x.name),lost=bu.act==='two'&&buSources(bu.d.columns).some(c=>!buOwner(bu.d.columns,c)&&!bu.give[c.provider+'|'+c.id]);
 const spread=buFinals().find(x=>buPinsApart(x)&&!buReadPin(buFinal(x,'pin')));
 return bu.act==='two'&&buFinals().length<2?'That puts every store together. Use Combine instead.':left.length&&bu.act!=='two'?'One of these is or may be closed. Pick Active or Closed before you save.':left.length?'Pick a status for '+left.join(' and ')+' before you save.':lost?'Pick which store the new record belongs to before you save.':spread?`The pins are ${buFar(buPinsApart(spread))} apart. Pick one${bu.act==='two'?' for '+spread.name:''}, or type it, before you save.`:'';
}
function buDecide(){
 const d=bu.d,acts=buActs(d,bu.story),on=acts.find(a=>a[0]===bu.act),dark=acts.length&&!acts.some(a=>a[3]),missing=bu.shut||d.kind!=='same'||!on?'':buMissing(),go=(on?.[3]||!on&&d.kind!=='same'&&buAsks().some(r=>r.done))&&!bu.busy&&!missing,asked=buAsks().map(r=>buAskFor(r.kind)[0]),also=bu.shut||!on?[]:buExtraNames().filter(n=>!asked.includes(n));
 if(bu.shut)return `<h3>Settled${d.resolved_at?' '+esc(brDay(d.resolved_at)):''}</h3><p><strong>${esc(buSettled(d))}</strong>${d.resolved_by?' by '+esc(d.resolved_by):''}</p>`;
 return `<h3>What’s right?</h3>${bu.story.suggest?`<p><strong>Suggested:</strong> ${esc(bu.story.suggest)}</p>`:''}${d.kind==='website'?`<p class="bu-open">${[['ours',d.correction?.original],[buName(d.correction?.proposed_by)+'’s',d.correction?.proposed]].filter(x=>buWeb(x[1])).map(([n,u])=>`<a class="br-btn" href="${esc(u)}" target="_blank" rel="noopener noreferrer">Open ${esc(n)} ↗</a>`).join('')}</p>`:''}<div class="bu-acts">${acts.map(([k,label,does,ok])=>`<button type="button" class="bu-act${bu.act===k?' on':''}" data-do="act:${k}" aria-pressed="${bu.act===k}" ${ok?'':'disabled'} title="${ok?'':esc(does)}">${esc(label)}${ok?'':'<em>Not working yet</em>'}${bu.act===k?`<span>${esc(does)}</span>`:''}</button>`).join('')}</div>
  ${dark?'<p class="br-soft">None of these work yet. You can set it aside for now.</p>':''}${user.role!=='ADMIN'&&['phone','pin','website','name','same'].includes(d.kind)?'<p class="br-soft">Only an administrator can settle this one.</p>':''}<input class="br-f" id="bu-note" aria-label="Note" placeholder="Add a note (optional)" value="${esc(bu.note)}">
  ${also.length?`<p class="bu-note">Also saves the ${esc(also.length<2?also[0]:also.slice(0,-1).join(', ')+' and '+also.at(-1))} you changed.</p>`:''}${missing?`<p class="bu-note">${esc(missing)}</p>`:''}
  <div id="bu-sum">${bu.shut||missing?'':buAskSum()}</div>
  <div class="bu-go"><button type="button" class="br-btn dark" data-do="save:next" ${go?'':'disabled'}>Save and open next</button><button type="button" class="br-btn" data-do="save" ${go?'':'disabled'}>Save</button><button type="button" class="br-btn" data-do="${d.state==='DEFERRED'?'unpark':'aside'}" ${bu.busy?'disabled':''}>${d.state==='DEFERRED'?'Unpark':'Park'}</button><button type="button" class="br-btn" data-do="reset" ${bu.busy?'disabled':''}>Start over</button></div><p class="br-problem" role="alert" ${bu.problem?'':'hidden'}>${esc(bu.problem||'')}</p>`;
}
// Everything open on this store --------------------------------------------------
// One row per question: its burps and tasks, what customers answered, and what this save does to it.
const buAskOf={addr:['address','Right address?',buPlace],name:['name','Right name?',['name']],phone:['phone','Right phone?',['phone']],website:['website','Right website?',['website']],pin:['pin','Is the pin on the store?',['pin']],status:['status','Open or closed?',['status']]};
// Any other question shows too when a customer answered it or this save closes it, like the hours of a store that is closed.
const buAskFor=k=>buAskOf[k]||[buKindName(k).replace(/^Right (.*)\?$/,'$1'),buKindName(k),[]];
const buLeadKind=()=>({open:'status',real:'status'})[bu.d.kind]||bu.d.kind;
function buAsks(){
 const d=bu.d,same=d.kind==='same',rows=new Map();if(bu.shut||!same&&!d.business)return [];
 const finals=same?buFinals():[];
 for(const q of d.questions||[]){
  if(!same&&q.business!==d.business)continue;
  const x=same?finals.find(x=>x.id===q.business||x.retire.some(c=>c.id===q.business)):null;if(same&&!x)continue;
  const key=(x?x.id+':':'')+q.kind,r=rows.get(key)||rows.set(key,{key,x,kind:q.kind,lead:!same&&q.kind===buLeadKind(),kept:false,burps:[],tasks:[],answers:[],need:0,ai:''}).get(key);
  r.burps.push(...q.burps);r.tasks.push(...q.tasks);r.answers.push(...q.answers.map(a=>({...a,business:q.business,task:q.tasks[0]})));r.need=Math.max(r.need,q.need||0);r.ai=r.ai==='PENDING'?r.ai:q.ai||r.ai;r.kept||=!x||x.id===q.business;
 }
 if(!same&&bu.right.status&&buLeadKind()!=='status'&&!rows.has('status'))rows.set('status',{key:'status',x:null,kind:'status',lead:false,kept:true,burps:[],tasks:[],answers:[],need:0,ai:''});
 const who=new Map(),out=[...rows.values()];out.flatMap(r=>r.answers).sort((a,b)=>a.at<b.at?-1:1).forEach(a=>{if(!who.has(a.person))who.set(a.person,String.fromCharCode(65+who.size%26));});
 return out.map(r=>{
  const own=!!buAskOf[r.kind],f=buAskFor(r.kind)[2],now=k=>r.x?buFinal(r.x,k):buSaves(k),was=k=>r.x?buValue(r.x.col,k):buStart(k),act=r.lead&&buActs(d,bu.story).find(a=>a[0]===bu.act&&a[3]);
  const moved=r.kind!=='status'&&f.some(k=>now(k).trim()!==was(k)),state=r.x?buFinalStatus(r.x):buSaves('status'),shutNow=/closed|not.a.store/i.test(state);
  // Closing a store drops its other questions, except anything a customer answered. Not a store drops everything.
  const decided=r.x?!!bu.act:!!bu.right.status||['shut','bad'].includes(bu.act),gone=r.kind!=='status'&&decided&&(/^not.a.store$/i.test(state)||/closed/i.test(state)&&!r.answers.length);
  // On a "Same store?" burp the save turns down every other phone, website, name and address shown, so those questions close with it. The pin has to be looked at.
  const auto=!!r.x&&!!bu.act&&r.kept&&!moved&&['phone','website','name','addr'].includes(r.kind)&&!!now(f[0]).trim(),right=bu.right[r.key]??auto;
  const done=gone||(!own?!!r.x&&!!bu.act&&!r.kept:r.x?!!bu.act&&(!r.kept||r.kind==='pin'&&!!buPinsApart(r.x)&&!!now('pin')||moved||!!right||r.kind==='status'&&!['','unsure'].includes(buFinalStatus(r.x))):r.lead?!!act:moved||!!bu.right[r.key]);
  const value=!own?'':r.kind==='addr'?`${now('street')}, ${now('city')}, ${now('state')} ${now('zip')}`:r.kind==='status'?r.x?(buStatuses.find(([k])=>k===buFinalStatus(r.x))||[])[1]||'Not picked yet':shutNow?/closed/i.test(state)?'Closed':'Not a store':'Active':r.kind==='website'?buSite(now('website')):now(f[0]);
  const same=(a,b)=>r.kind==='addr'?buFlat(a)===buFlat(value):buText[r.kind].key(a)===buText[r.kind].key(b);
  const fits=a=>{if(!own)return false;if(r.kind==='status')return (a.choice==='proposed')===!shutNow;if(a.value==null||a.choice==='neither')return false;if(r.kind==='pin')return (buMetres(a.value,buReadPin(now('pin')))??1e9)<=25;return same(a.value,now(r.kind));};
  // An answer on a store that is being combined goes with it, whatever happens to the question on the store that stays.
  const key=value+'|'+gone,answers=r.answers.map(a=>{const m=r.kind==='pin'&&a.value?buMetres(a.value,buReadPin(now('pin'))):null,off=r.kind==='pin'&&a.value?buMetres(a.value,buReadPin(was('pin'))):null,ok=fits(a),on=done&&!gone&&ok&&(m===null||m<1),leaves=!!r.x&&!!bu.act&&a.business!==r.x.id,shuts=done||leaves;
   return {...a,who:who.get(a.person),ok,on,leaves,shuts,bad:bu.bad.has(a.id),apart:shuts&&(gone||!ok)&&bu.looked[a.id]!==key,key,text:r.kind==='status'?a.choice==='proposed'?'It’s there':'It’s not there':a.value==null||a.choice==='neither'?'None of these is right':r.kind==='pin'?off===null?'Put the pin at '+buPinText(a.value):off<1?'Our pin is right':`Put the pin ${buFar(off)} from ours`:r.kind==='hours'?buHoursText(a.value):!own?humanValue(r.kind,a.value):(buText[r.kind]?buText[r.kind].show(a.value):String(a.value))+' is right',
    credit:!shuts?'':(bu.bad.has(a.id)?'✕ No credit':'✓ Gets credit')+(gone||m===null?'':m<1?', your pin':`, ${buFar(m)} from your pin`)};});
  return {...r,auto,right:!!right,name:buAskFor(r.kind)[1],own,apart:answers.some(a=>a.apart),value:value||(own?'Blank':'—'),blank:own&&!now(f[0])&&r.kind!=='status',moved,done,gone,answers};
 }).filter(r=>r.own||r.answers.length||r.done);
}
const buAskSet=(r,k,v)=>{if(r.x)buSetFinal(r.x,k,v);else{bu.over[k]=v;buAgree(k,v);}};
function buAskUndo(r){
 if(r.auto)bu.right[r.key]=false;else delete bu.right[r.key];
 for(const k of buAskFor(r.kind)[2])if(r.x)delete bu.fin[buKeyOf(r.x)]?.[k];else delete bu.over[k];
 if(r.lead)bu.act=null;if(r.kind==='pin')bu.drag=false;
}
// Takes back the burp's own answer, whether or not it has a row below.
function buUnpick(){const r=buAsks().find(r=>r.lead);if(r)return buAskUndo(r);bu.act=null;(buMine[bu.d.kind]||[]).forEach(f=>delete bu.over[f]);}
function buShots(i,j){
 const r=buAsks()[i],list=r.answers.flatMap(a=>(a.photos||[]).map(p=>({a,get url(){return p.url;}}))),live=a=>{const r2=buAsks().find(x=>x.key===r.key);return [r2,r2.answers.find(x=>x.id===a.id)];};
 photoWindow(list,Math.max(0,list.findIndex(s=>s.a.id===r.answers[j].id)),{bad:a=>bu.bad.has(a.id),title:()=>r.name,said:a=>a.text,ours:()=>r.value,use:a=>bu.shut||!r.own||a.value==null&&r.kind!=='status'?null:()=>{const [x,y]=live(a);if(!y.on)buAskUse(x,y);buLooked(r.key);bu.problem='';buDraw('table');buDraw('decide');buDraw('map');},
  flip:a=>bu.shut?null:()=>{bu.bad.has(a.id)?bu.bad.delete(a.id):bu.bad.add(a.id);buDraw('decide');}});
}
// What customers answered goes into the Final record. Clicking it again takes it back.
function buAskUse(r,a){
 if(a.on)return buAskUndo(r);
 if(r.kind==='status'){if(r.x)buSetFinal(r.x,'status',a.choice==='proposed'?'open':'closed');else if(r.lead)bu.act=buAskLead(a.choice==='proposed');else bu.right.status=a.choice==='proposed'?'Active':'Closed';return;}
 buAskSet(r,r.kind,r.kind==='pin'?buPinText(a.value):r.kind==='phone'?brTel(a.value):String(a.value));if(!r.lead)bu.right[r.key]=true;
}
// The burp's own answer that means "open" or "closed".
const buAskLead=open=>{const has=k=>buActs(bu.d,bu.story).some(a=>a[0]===k&&a[3]),shut=buShut(buStart('status'));return (open===!shut?['keep']:open?['open','reopen']:['shut','bad']).find(has)||null;};
function buAsk(){
 const rows=buAsks();if(!rows.length)return '';const d=bu.d,many=d.kind==='same'&&new Set(rows.map(r=>r.x.id)).size>1,admin=user.role==='ADMIN';
 return `<div class="bu-askhead"><h3>Everything open on ${d.kind==='same'?'these stores':'this store'}</h3><span>One save closes every question you answer. Click a customer’s answer to use it, click it again to undo.</span></div>
 <div class="bu-q head"><span>Question</span><span>Final record says</span><span>What customers said</span><span>When you save</span></div>${rows.map((r,i)=>{
  const why=r.gone?'The store is '+(/closed/i.test(r.x?buFinalStatus(r.x):buSaves('status'))?'closed':'not a store')+', so this goes too.':r.x&&!r.kept?'This store is being combined.':r.lead&&bu.act!=='keep'&&!r.moved?(buActs(d,bu.story).find(a=>a[0]===bu.act)||[])[1]:r.moved?'You changed it.':r.x&&r.kind==='status'?'Settled by the status you pick.':r.auto&&!bu.right[r.key]?'It’s in the final record.':'You said it’s right.';
  const keep=r.lead?buActs(d,bu.story).find(a=>a[0]==='keep'&&a[3]):null,asks=r.done||!r.own||!admin&&r.kind!=='addr'&&r.kind!=='name'||r.x&&r.kind==='status'?[]:r.lead?keep?r.kind==='status'?[['right',keep[1]]]:[['right','The '+buAskOf[r.kind][0]+' is right']]:[]:r.kind==='status'?[['open','It’s open'],['closed','It’s closed']]:r.blank?[]:[['right','The '+buAskOf[r.kind][0]+' is right']];
  return `<div class="bu-q${r.done?' done':''}${bu.halt&&r.apart?' look':''}"><div><strong>${esc(r.name)}</strong>${many?`<small>${esc(r.x.name.replace('Final','Store'))}</small>`:''}<span class="bu-qtags">${r.burps.length?`<span>${r.burps.length>1?r.burps.length+' burps':'Burp'}</span>`:''}${r.tasks.length?`<span class="t">Task</span>`:''}${r.answers.length?`<span>${r.need&&r.answers.length<r.need?`${r.answers.length} of ${r.need} answers`:r.answers.length+(r.answers.length>1?' answers':' answer')}</span>`:''}${r.ai?`<span class="ai">${buAi[r.ai]}</span>`:''}</span></div>
  <div class="bu-qv">${esc(r.value)}</div>
  <div class="bu-said">${r.answers.map((a,j)=>`<div class="bu-ua"><button type="button" class="bu-u${a.on?' on':''}" data-do="say:${i}:${j}" aria-pressed="${a.on}" ${!r.own||a.value==null&&r.kind!=='status'?'disabled':''}><i>${esc(a.who)}</i><span><strong>${esc(a.text)}</strong><small>Customer ${esc(a.who)}, level ${esc(String(a.level??0))} · ${esc(buAge(a.at))}</small>${a.said?`<small>“${esc(a.said)}”</small>`:''}</span></button>${a.photos?.length?`<button type="button" class="bu-shot" data-do="shot:${i}:${j}" aria-label="Open Customer ${esc(a.who)}’s photos">${a.photos[0].url?`<img alt="" src="${esc(a.photos[0].url)}">`:''}<span>${a.photos.length>1?a.photos.length+' photos':'Photo'}</span></button>`:''}</div>${a.credit?`<button type="button" class="bu-cr${a.bad?' no':''}" data-do="credit:${i}:${j}" aria-pressed="${a.bad}" title="${a.bad?'Give the credit back':'Click if their answer is clearly wrong'}">${esc(a.credit)}</button>`:''}`).join('')||`<span class="bu-none">${r.tasks.length?'No answers yet.':'Not asked.'}</span>`}</div>
  <div class="bu-when">${r.done?'<b>✓ Closes</b>':''}<span>${esc(r.done?why:'Stays open. You haven’t answered it.')}</span>${asks.map(([k,l])=>`<button type="button" class="br-btn small" data-do="ask:${i}:${k}">${esc(l)}</button>`).join('')}${r.done&&!r.gone&&(r.lead||r.moved||r.right)?`<button type="button" class="br-btn small" data-do="ask:${i}:undo">Undo</button>`:''}${!r.own&&!r.done?`<a class="br-btn small" href="#task/${esc(r.tasks[0]||'')}">Open the task</a>`:''}</div>${bu.halt&&r.apart?buLook(r,i):''}</div>`;}).join('')}`;
}
// The save would close this question, and a customer answered it differently.
function buLook(r,i){
 const apart=r.answers.map((a,j)=>({a,j})).filter(x=>x.a.apart),names=[...new Set(apart.map(x=>x.a.who))],who='Customer'+(names.length>1?'s ':' ')+buList(names),stuck=r.gone||apart.some(x=>x.a.leaves),btn=(k,l,dark)=>`<button type="button" class="br-btn small${dark?' dark':''}" data-do="look:${i}:${k}">${esc(l)}</button>`;
 const say=r.gone?`You’re saying there’s no store here, but ${who} answered this question about it.`:!r.own?`${who} answered this for the store you’re combining. It goes away with that store.`:`${who} said something different, and this save would close it.`;
 const use=r.gone||!r.own?[]:apart.filter((x,k)=>(x.a.value!=null||r.kind==='status')&&apart.findIndex(y=>y.a.text===x.a.text)===k);
 return `<div class="bu-look" role="alert"><strong>${esc(say)}</strong><span>${use.map(x=>btn('use-'+x.j,use.length>1?`Use Customer ${x.a.who}’s: ${x.a.text.replace(/ is right$/,'')}`:'Use theirs')).join('')}${btn('keep',r.gone?'It’s still not a store':!r.own?'That’s fine, close it':'Keep ours')}${stuck?apart[0].a.task&&!r.own?`<a class="br-btn small" href="#task/${esc(apart[0].a.task)}">Look at it first</a>`:'':btn('open','Leave it open')}</span></div>`;
}
// Their answer has been looked at. It counts for the value on screen now: change it and they are shown again.
const buLooked=key=>{const r=buAsks().find(r=>r.key===key);r?.answers.forEach(a=>{bu.looked[a.id]=a.key;});if(!buAsks().some(r=>r.apart))bu.halt=false;};
// What the save will do, in one line each.
const buList=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
function buTotal(){
 const rows=buAsks(),on=buActs(bu.d,bu.story).find(a=>a[0]===bu.act),shut=rows.filter(r=>r.done),n=k=>shut.reduce((t,r)=>t+r[k].length,0),many=(n,w)=>n+' '+w+(n===1?'':'s'),burps=n('burps')+(on?.[3]&&!rows.some(r=>r.lead)?1:0),tasks=n('tasks');
 return buList([burps?many(burps,'burp'):'',tasks?many(tasks,'task'):''].filter(Boolean));
}
function buAskSum(){
 const rows=buAsks();if(!rows.length)return '';
 const all=buTotal(),open=rows.filter(r=>!r.done),from=bad=>[...new Set(rows.flatMap(r=>r.answers.filter(a=>a.shuts&&a.bad===bad).map(a=>a.who)))].sort(),got=from(false),not=from(true);
 return `<div class="bu-sum" aria-live="polite"><strong>${all?`This save closes ${all}.`:'Nothing answered yet.'}</strong>${got.length?`<br>Customer${got.length>1?'s':''} ${buList(got)} get${got.length>1?'':'s'} credit.`:''}${not.length?`<br>No credit for ${not.length>1?'some answers':'one answer'} from Customer${not.length>1?'s':''} ${buList(not)}: clearly wrong.`:''}${open.length?`<br><span>Stays open: ${esc(open.map(r=>r.name).join(' '))}</span>`:''}</div>`;
}
// The other questions this save settles, in the words the database takes.
function buAskSend(){
 const rows=buAsks().filter(r=>r.done&&!r.x&&!r.gone&&r.own),right=[],out={};
 for(const r of rows){
  if(r.lead){if(r.burps.length>1&&['addr','name'].includes(r.kind))right.push(buAskOf[r.kind][0]);
   if(r.kind==='status'&&bu.act==='keep'&&(r.burps.length>1||r.tasks.length))out.store_status=buShut(buStart('status'))?'closed':'open';}
  else if(r.kind==='status')out.store_status=bu.right.status==='Closed'?'closed':'open';
  else if(!r.moved)right.push(buAskOf[r.kind][0]);
 }
 if(right.length)out.right=right;return out;
}
const buTaskName=f=>({phone:'confirm the phone number',pin:'confirm the map pin',website:'confirm the website',hours:'confirm the hours'})[f]||'confirm the '+f;
const buTurned=a=>{const v=a.value,from=a.source?buName(a.source)+'’s ':'';return a.field==='status'?`${from}closing date, ${buDate(v?.closed)}`:a.field==='brand'?`the doubt about the name “${v}”`:a.field==='pin'?`${from}pin, ${buPinText(v)}`:a.field==='phone'?`${from}phone, ${brTel(v)}`:`${from}${a.field}, “${typeof v==='string'?v:JSON.stringify(v)}”`;};
function buMore(){
 const d=bu.d,people=enums.administrators||[],raise=buLevels.slice(0,Math.max(0,buLevels.indexOf(d.priority)));
 if(bu.more==='ids')return `<div class="bu-more">${d.columns.map((c,i)=>{const h=buHeads(d)[i],ids=c.role==='store'?[['Store in BURP',c.id],...(c.ids||[]).map(x=>[buName(x.provider),x.id])]:c.id?[[buName(c.provider),c.id]]:[];return ids.length?`<p><strong>${i+1}. ${esc(h.name)}</strong>${ids.map(([n,v])=>`<br>${esc(n)}: <code>${esc(v)}</code>`).join('')}</p>`:'';}).join('')}<p>Burp: <code>${esc(d.id)}</code></p></div>`;
 if(bu.more==='log')return `<div class="bu-more">${bu.shut?'':`<div class="bu-row"><label>Assigned to <select class="br-f" data-assign><option value="">Nobody</option>${people.map(p=>`<option value="${esc(p.user_id)}" ${p.user_id===d.assigned_to?'selected':''}>${esc(p.display_name)}</option>`).join('')}</select></label>${raise.length?`<label>Raise priority <select class="br-f" data-raise><option value="">Choose</option>${raise.map(p=>`<option value="${p}">${nice(p)}</option>`).join('')}</select></label>`:''}<button type="button" class="br-btn small" data-do="note">Save the note on its own</button></div>`}
  ${bu.shut?`<p>${esc(brDay(d.resolved_at))}: settled. ${esc(buSettled(d))}</p>`:''}${(d.answers||[]).length?`<p><strong>Already turned down on this store</strong>${d.answers.map(a=>`<br>${esc(brDay(a.at))}: ${esc(buTurned(a))}`).join('')}</p>`:''}<p>${esc(brDay(d.created_at)+', '+new Date(d.created_at).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}))}: raised by ${esc(d.origin==='INGESTION'?'ingestion':nice(d.origin||'BURP').toLowerCase())}.</p>${(d.history||[]).filter(h=>h.action).slice().reverse().map(h=>`<p>${esc(brDay(h.at)+', '+new Date(h.at).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}))}: ${esc(({'case.no_action':'closed with no change','case.defer':'parked','case.unpark':'taken out of Parked','case.assign':'assignment changed','case.escalate':'priority raised','case.note':'note added','case.review':'review started'})[h.action]||nice(String(h.action).replace('.',' ')).toLowerCase())}${h.actor_name?' by '+esc(h.actor_name):''}${h.note?'. '+esc(h.note):''}</p>`).join('')}<p><a href="#case-old/${esc(d.id)}">Open this burp on the old screen</a></p></div>`;
 return '';
}
function buSide(){
 const d=bu.d,rows=buAsks(),name=buKindName,also=d.also.filter(o=>!rows.some(r=>r.burps.some(b=>b.id===o.id))),tasks=d.tasks.filter(t=>!rows.some(r=>r.tasks.includes(t.id)));if(!also.length&&!tasks.length)return '';
 return `<h3>Also ${buStores(d.columns).length?'on these stores':'on this store'}</h3>${also.map(o=>`<a class="br-open" href="#case/${esc(o.id)}"><span class="br-chip ${esc(o.priority)}">${esc(nice(o.priority))}</span><span>${esc(name(o.kind))}</span><b>Open</b></a>`).join('')}${tasks.map(t=>t.mine?`<p>A community task is open: ${esc(buTaskName(t.field))}. Your answer closes it.</p>`:`<a class="br-open" href="#task/${esc(t.id)}"><span class="br-chip">Task</span><span>${esc(buTaskName(t.field)[0].toUpperCase()+buTaskName(t.field).slice(1))}</span><b>Open</b></a>`).join('')}`;
}
const buSpot=()=>buReadPin(buSaves('pin'))||bu.d.columns.map(buPin).find(Boolean)||null;
let buMap=null,buKeyValue;
// Any burp that can save a pin can have it dragged. A pin burp calls that "Place it by hand".
const buCanDrag=()=>!bu.shut&&!!buSpot()&&(bu.d.kind==='pin'?buActs(bu.d,bu.story).some(a=>a[0]==='hand'&&a[3]):bu.d.kind==='same'?!!buWorking():buOpen('pin')&&buTypes('pin'));
const buDragging=()=>buCanDrag()&&(bu.d.kind==='pin'?bu.act==='hand':!!bu.drag);
function buDragged(p){
 const v=buPinText(p);if(bu.d.kind==='same')buSetFinal(buWorking(),'pin',v);else bu.over.pin=v;
 bu.problem='';buDraw('table');buDraw('decide');
}
function buPinBack(){
 bu.drag=false;const w=bu.d.kind==='same'?buWorking():null,r=buAsks().find(r=>r.kind==='pin'&&r.x?.id===w?.id);
 if(r)buAskUndo(r);else if(w)delete bu.fin[buKeyOf(w)]?.pin;else delete bu.over.pin;
}
const buPins=()=>bu.d.columns.map((c,i)=>({pin:buPin(c),label:String(i+1),color:buColors[i%8],title:buHeads(bu.d)[i].name,look:buLookOnly(c)})).filter(p=>p.pin).concat(buAsks().filter(r=>r.kind==='pin').flatMap(r=>r.answers).filter(a=>a.value).map(a=>({pin:a.value,label:a.who,color:'#1f3f6e',title:'Customer '+a.who})));
// The same map, big, with Street View beside it. The pin comes back as if it had been moved on the small one.
function buPinBig(){
 const w=bu.d.kind==='same'?buWorking():null,was=buPin(w?w.col:bu.d.columns[bu.story.from]||{})||null,own=k=>w?buFinal(w,k):buSaves(k),spots=buPins();
 return pinWindow({where:buAddr({street:own('street'),city:own('city'),state:own('state'),zip:own('zip')})+(bu.act==='two'&&w?' · '+w.name:''),was,now:buSpot(),pins:spots.map(p=>({...p,name:p.title})),color:'#111827',called:'black',use:buCanDrag()?(p,moved)=>buPinUse(p,moved,spots):null});
}
function buPinUse(p,moved,spots){
 const lead=bu.d.kind==='pin',same=bu.d.kind==='same',r=lead?null:buAsks().find(r=>r.kind==='pin'&&r.x?.id===(same?buWorking().id:undefined));bu.view==='map'||buView('map');
 if(lead){bu.act=!moved?'keep':spots.some(s=>window.FeediaMaps.distance(s.pin,p)<1)?'move':'hand';if(moved)bu.over.pin=buPinText(p);else delete bu.over.pin;}
 else if(!moved&&!same){if(bu.drag)buPinBack();if(r)bu.right[r.key]=true;}
 else{bu.drag=moved;buDragged(p);if(r)delete bu.right[r.key];}
 bu.problem='';buDraw('table');buDraw('decide');buDraw('map');
}
function buMapDraw(){
 const mv=document.getElementById('bu-move'),drag=buDragging();if(mv){mv.hidden=!buCanDrag();mv.setAttribute('aria-pressed',drag);mv.classList.toggle('dark',drag);}
 const big=document.getElementById('bu-big');if(big){big.hidden=!buSpot();big.textContent=buCanDrag()?'✎ Edit':'⤢ Bigger';}
 buMap?.destroy();buMap=null;const box=document.getElementById('bu-map');if(!box)return;const spot=buSpot();
 if(bu.view==='street'){
  const link=spot&&`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${spot.latitude},${spot.longitude}`;
  box.innerHTML=!spot?'<p>No pin to look from.</p>':buKeyValue?`<iframe title="Google Street View" loading="lazy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" src="https://www.google.com/maps/embed/v1/streetview?key=${encodeURIComponent(buKeyValue)}&location=${spot.latitude},${spot.longitude}&source=outdoor"></iframe>`:`<p>Street View shows here once the Google key is in ${user.role==='ADMIN'?'<a href="#Administration">Administration</a>':'Administration'}.</p>`;
  document.getElementById('bu-map-foot').innerHTML=link?`<a href="${esc(link)}" target="_blank" rel="noopener noreferrer">See this spot in Google Street View ↗</a>`:'';return;
 }
 box.innerHTML='';const pins=buPins(),hand=drag;
 document.getElementById('bu-map-foot').textContent=pins.length?hand?`Drag the big pin to the right spot${bu.act==='two'?' for '+buWorking().name:''}. Click “Move the pin” again to put it back.`:'Numbers match the columns.'+(pins.length>bu.d.columns.filter(buPin).length?' Letters are customers.':''):'';
 if(!pins.length){box.innerHTML='<p>No pins to show.</p>';return;}
 buMap=window.FeediaMaps.pinsMap(box,pins,hand?{start:spot,move:buDragged}:null);
 if(buMap.failed){box.innerHTML=buSketch(pins,hand?spot:null);if(hand)buSketchDrag(box.firstElementChild,pins[0].pin);document.getElementById('bu-map-foot').innerHTML=`${hand?`Drag the big pin${bu.act==='two'?' for '+buWorking().name:''}. Click “Move the pin” again to put it back. `:''}Simple drawing: real positions and distances, no streets. ${esc(buMap.failed)}`;}
}
// The pins without the street map, for a browser that can't draw one.
function buSketch(pins,hand,aside){
 const at=pins[0].pin,k0=Math.cos(at.latitude*Math.PI/180),flat=p=>[(p.longitude-at.longitude)*111195*k0,(at.latitude-p.latitude)*111195],xy=[...pins.map(p=>p.pin),...(hand?[hand]:[])].map(flat),xs=xy.map(p=>p[0]),ys=xy.map(p=>p[1]),mid=[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2];
 const k=Math.min(290/Math.max(30,Math.max(...xs)-Math.min(...xs)),140/Math.max(30,Math.max(...ys)-Math.min(...ys))),spots=xy.slice(0,pins.length).map((p,i)=>{const near=xy.slice(0,i).filter(q=>Math.hypot(q[0]-p[0],q[1]-p[1])*k<16).length;return [180+(p[0]-mid[0])*k+near*24+(aside&&Math.hypot(p[0]-xy.at(-1)[0],p[1]-xy.at(-1)[1])*k<16?24:0),106+(p[1]-mid[1])*k];});
 const step=[10,25,50,100,250,500,1e3,2500,5e3,1e4,25e3,5e4].filter(m=>m*k<=130).pop()||10;
 return `<svg class="bu-sketch" data-at="${mid[0]},${mid[1]},${k}" viewBox="0 0 360 250" role="img" aria-label="Where each source puts the store">${spots.slice(1).map(p=>`<line x1="${spots[0][0].toFixed(1)}" y1="${spots[0][1].toFixed(1)}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}"/>`).join('')}${spots.map((p,i)=>`<g><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="12" fill="${pins[i].color}"/><text x="${p[0].toFixed(1)}" y="${(p[1]+4.5).toFixed(1)}">${esc(pins[i].label)}</text><title>${esc(pins[i].title)}</title></g>`).join('')}<path d="M16 228h${(step*k).toFixed(1)}"/><text class="scale" x="16" y="221">${buFar(step)}</text>${hand?(p=>`<path class="hand" transform="translate(${(180+(p[0]-mid[0])*k).toFixed(1)} ${(106+(p[1]-mid[1])*k).toFixed(1)})" d="M0 0C-5-9-17-19-17-31A17 17 0 0 1 17-31C17-19 5-9 0 0ZM0-37A6 6 0 0 0 0-25A6 6 0 0 0 0-37Z"/>`)(xy.at(-1)):''}</svg>`;
}
// The drawing is to scale, so a drag on it is a real move.
function buSketchDrag(svg,at,move=buDragged){
 const el=svg.querySelector('.hand'),[mx,my,k]=svg.dataset.at.split(',').map(Number),spot=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return [p.x,p.y];};let from=null,now=el.getAttribute('transform').match(/-?[\d.]+/g).map(Number);
 el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);const p=spot(e);from=[now[0]-p[0],now[1]-p[1]];};
 el.onpointermove=e=>{if(!from)return;const p=spot(e);now=[Math.min(350,Math.max(10,p[0]+from[0])),Math.min(245,Math.max(40,p[1]+from[1]))];el.setAttribute('transform',`translate(${now[0].toFixed(1)} ${now[1].toFixed(1)})`);};
 el.onpointerup=el.onpointercancel=()=>{if(!from)return;from=null;move({latitude:at.latitude-(my+(now[1]-106)/k)/111195,longitude:at.longitude+(mx+(now[0]-180)/k)/(111195*Math.cos(at.latitude*Math.PI/180))});};
}
function buDraw(what){
 if(!what||what==='table')monPut('bu-table',buTable());if(!what||what==='decide')monPut('bu-decide',buDecide());
 if(!what||what==='table'||what==='decide'){const h=buAsk(),box=document.getElementById('bu-ask');if(box){box.hidden=!h;monPut('bu-ask',h);}const o=buSide(),also=document.getElementById('bu-also');if(also){also.hidden=!o;monPut('bu-also',o);}}
 if(!what||what==='more')monPut('bu-more',buMore());if(!what||what==='map')buMapDraw();
}
async function buAct(action,extra={}){return api('/api/cases/'+bu.d.id+'/action',{action,version:bu.d.version,business_version:bu.d.business_version,note:bu.note.trim(),next:false,...extra});}
// Stops the save and shows what customers said differently. look: answers the server found, in case the page missed one.
function buHalt(look=[]){
 const known=buAsks().flatMap(r=>r.answers),missed=look.filter(x=>!known.some(a=>a.id===x.id&&a.apart));missed.forEach(x=>{bu.looked[x.id]='';});bu.halt=true;const n=buAsks().filter(r=>r.apart).length;
 bu.problem=n?`Not saved yet. ${n>1?n+' questions have':'One question has'} a different answer from a customer. ${n>1?'They’re':'It’s'} marked in orange.`:`Not saved yet. A customer also answered “${buKindName(missed[0]?.field)}” on this store. Open it from the list on the right, or save again to close it.`;
 buDraw('table');buDraw('decide');document.querySelector('.bu-q.look')?.scrollIntoView({block:'center',behavior:'smooth'});
}
// Food information a run couldn't get: add the file, paste it, or say the brand doesn't publish it.
const buFoodNames={menu:['menu','Menu'],nutrition:['nutrition','Nutrition'],allergens:['allergens','Allergens'],ingredients:['ingredients','Ingredients'],recipes:['recipes','Recipes']};
function buFoodAsk(d,id){
 const f=d.food,[what,type]=buFoodNames[f.kind]||[f.kind,'Nutrition'],open=buActive(d.state),admin=user.role==='ADMIN',nav=d.nav||{},busy=f.files.some(x=>['WAITING','READING'].includes(x.state)),link=/^https?:\/\//i.test(f.url||'')?f.url:'';buTakeKinds(d.kinds);
 shell('Cases',`<div class="br bu" id="bu-missing"><section class="br-card bu-top"><div class="bu-who"><span class="bu-p ${esc(d.priority)}">${esc(nice(d.priority))}</span><strong>${esc(d.brand_name||'Brand')}</strong><span>Raised ${esc(brDay(d.created_at))}</span><span class="bu-links">${d.brand?`<a class="br-btn" href="#brand/${encodeURIComponent(d.brand)}">${esc(d.brand_name||'Brand')} brand</a>`:''}</span></div>
  <h2>${open?`We don’t have ${esc(d.brand_name||'this brand')}’s ${esc(what)}`:'This one is settled'}</h2><p>${esc(open?f.why||'We couldn’t get it from their website.':d.resolution_notes||'')}</p></section>
  ${f.files.length?`<section class="br-card bu-filewhy"><h3>Files added</h3>${f.files.map(x=>`<p><strong>${esc(x.name)}</strong><br><span class="br-read ${esc(x.state)}">${brFileState(x)}</span></p>`).join('')}</section>`:''}
  ${open&&admin?`<section class="br-card bu-filewhy"><h3>Add it</h3><div class="bu-fileacts">${link?`<a class="br-btn" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Open their page</a>`:''}<label class="br-btn dark">Upload a file<input type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.csv,.xls,.xlsx,.doc,.docx"></label><button type="button" class="br-btn" data-do="paste">Paste text</button><button type="button" class="br-btn" data-do="none">They don’t publish this</button></div><form class="bu-repaste" hidden>${brPasteBox()}<button class="br-btn dark">Add this</button></form><p class="br-soft">${f.kind==='menu'?'This burp closes when a menu is added. Menus aren’t read yet.':f.kind==='recipes'?'A recipe says what each food is made of, part by part. It fills in the ingredients too. A plain list of ingredients doesn’t close this burp.':f.kind==='ingredients'?'This burp closes when the file is read. A recipe file closes it too.':'This burp closes when the file is read.'}</p></section>`:''}</div>`);
 buFileTitle('food_ask',nav);
 const root=document.getElementById('bu-missing'),keep=(action,value)=>brRpc('fd_brand_maintain',{action,brand:d.brand,value});
 const run=async work=>{root.querySelectorAll('button,input').forEach(b=>{b.disabled=true;});try{const say=await work();if(say){toast(say);await detail(id);return;}}catch(e){brSay(e);}root.querySelectorAll('button,input').forEach(b=>{b.disabled=false;});};
 root.onclick=e=>{const b=e.target.closest('[data-do]');if(!b||b.disabled)return;
  if(b.dataset.do==='paste'){const box=root.querySelector('.bu-repaste');box.hidden=!box.hidden;if(!box.hidden)box.elements.pasted.focus();return;}
  if(b.dataset.do==='none'&&confirm(`${d.brand_name||'This brand'} doesn’t publish its ${what}? This won’t be asked again. You can still add a file on the brand’s page.`))run(async()=>{await keep('food_none',{id:d.id});return 'Saved. It won’t be asked again.';});};
 const add=file=>run(async()=>{await brUpload(file,v=>keep('document_add',{...v,type,source_url:link}));return type==='Menu'?file.name+' was added.':file.name+' was added and is being read.';});
 root.onchange=e=>{const file=e.target.files?.[0];if(file)add(file);};
 root.onsubmit=e=>{e.preventDefault();try{add(brPastedFile(e.target.elements.pasted.value,type));}catch(z){brSay(z);}};
 // While a file is being read, look again every few seconds. Never while someone is typing in the box.
 clearTimeout(buFoodAsk.wait);if(open&&busy)buFoodAsk.wait=setTimeout(async function again(){if(document.getElementById('bu-missing')!==root)return;const box=root.querySelector('[name=pasted]');if(!box?.value.trim())try{const n=await window.FeediaHosted.rpc('fd_burp_case',{request:{id}});if(document.getElementById('bu-missing')!==root)return;if(JSON.stringify([n.state,n.food?.files])!==JSON.stringify([d.state,f.files])&&!box?.value.trim())return detail(id);}catch{}buFoodAsk.wait=setTimeout(again,3000);},3000);
}
// The bar at the top of a burp about a file, with the way to the next one.
function buFileTitle(kind,nav){
 document.querySelector('.topbar h1').innerHTML=`<a class="br-back" href="#Cases">← Cases</a><span class="br-name">${esc(buKindName(kind))}</span>${nav.total?`<span class="bu-place">${monNum(nav.n)} of ${monNum(nav.total)}</span><span class="bu-step"><a class="br-btn small" ${nav.prev?`href="#case/${esc(nav.prev)}"`:'aria-disabled="true"'}>‹ Previous</a><a class="br-btn small" ${nav.next?`href="#case/${esc(nav.next)}"`:'aria-disabled="true"'}>Next ›</a></span>`:''}`;scrollTo(0,0);
}
// A nutrition or allergen file that couldn't be used: drop it, or put a better copy in its place.
function buFile(d,id){
 const x=d.document,pasted=/^Pasted /.test(x?.name||''),open=buActive(d.state)&&x,admin=user.role==='ADMIN',nav=d.nav||{},says=(d.problems||[]).map(p=>(p.food?p.food+': ':'')+p.says),kind=(buTakeKinds(d.kinds),buKindName('food_file'));
 shell('Cases',`<div class="br bu" id="bu-file"><section class="br-card bu-top"><div class="bu-who"><span class="bu-p ${esc(d.priority)}">${esc(nice(d.priority))}</span><strong>${esc(d.brand_name||'Brand')}</strong><span>Raised ${esc(brDay(d.created_at))}</span><span class="bu-links">${d.brand?`<a class="br-btn" href="#brand/${encodeURIComponent(d.brand)}">${esc(d.brand_name||'Brand')} brand</a>`:''}</span></div>
  <h2>${open?`This ${({Allergens:'allergen',Recipes:'recipe',Ingredients:'ingredient'})[x.type]||x.type.toLowerCase()} ${pasted?'paste':'file'} couldn’t be used`:'This one is settled'}</h2><p>${open?'Nothing from it was saved. The foods we already had are unchanged.':esc(d.resolution_notes||'')}</p></section>
  ${x?`<section class="br-card bu-filecard"><p><strong>${esc(x.name)}</strong><br><span class="br-soft">${x.source_url?esc(brShort(x.source_url))+' · ':''}${monNum(Math.max(1,Math.round(x.bytes/1024)))} KB · added ${esc(brDay(x.added_at))}</span></p><button type="button" class="br-btn" data-do="open">Open the file</button></section>`:''}
  ${open?`<section class="br-card bu-filewhy"><h3>What’s wrong</h3><ul>${says.map(t=>`<li>${esc(t)}</li>`).join('')||`<li>${esc(d.summary)}</li>`}</ul>${admin?`<div class="bu-fileacts"><label class="br-btn dark">Upload a better copy<input type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.csv,.xls,.xlsx,.doc,.docx"></label><button type="button" class="br-btn" data-do="paste">Paste it again</button><button type="button" class="br-btn" data-do="drop">Drop this ${pasted?'one':'file'}</button></div><form class="bu-repaste" hidden>${brPasteBox()}<button class="br-btn dark">Use this copy</button></form><p class="br-soft">Any of these closes this burp. A better copy takes its place and is read right away.</p>`:''}</section>`:''}</div>`);
 const h=document.querySelector('.topbar h1');h.innerHTML=`<a class="br-back" href="#Cases">← Cases</a><span class="br-name">${esc(kind)}</span>${nav.total?`<span class="bu-place">${monNum(nav.n)} of ${monNum(nav.total)}</span><span class="bu-step"><a class="br-btn small" ${nav.prev?`href="#case/${esc(nav.prev)}"`:'aria-disabled="true"'}>‹ Previous</a><a class="br-btn small" ${nav.next?`href="#case/${esc(nav.next)}"`:'aria-disabled="true"'}>Next ›</a></span>`:''}`;
 scrollTo(0,0);const root=document.getElementById('bu-file'),keep=(action,value)=>brRpc('fd_brand_maintain',{action,brand:d.brand,value}),drop=async()=>{await keep('document_remove',{id:x.id});if(!x.with_doc)await brFiles().remove([x.object]);};
 const run=async work=>{root.querySelectorAll('button,input').forEach(b=>{b.disabled=true;});try{const say=await work();if(say){toast(say);await detail(id);return;}}catch(e){brSay(e);}root.querySelectorAll('button,input').forEach(b=>{b.disabled=false;});};
 root.onclick=e=>{const b=e.target.closest('[data-do]');if(!b||b.disabled)return;
  if(b.dataset.do==='paste'){const f=root.querySelector('.bu-repaste');f.hidden=!f.hidden;if(!f.hidden)f.elements.pasted.focus();return;}
  if(b.dataset.do==='open')run(()=>brOpenDocument(x.id,x));
  if(b.dataset.do==='drop'&&confirm('Drop “'+x.name+'”? The file is deleted.'))run(async()=>{await drop();return x.name+' was dropped.';});};
 const swap=file=>run(async()=>{await brUpload(file,v=>keep('document_add',{...v,type:x.type,source_url:x.source_url||''}));await drop();return file.name+' took its place and is being read. The Documents window on the brand shows how it went.';});
 root.onchange=e=>{const file=e.target.files?.[0];if(file)swap(file);};
 root.onsubmit=e=>{e.preventDefault();try{swap(brPastedFile(e.target.elements.pasted.value,x.type));}catch(z){brSay(z);}};
}
async function buSave(next){
 const d=bu.d,x=d.correction||{},act=buActs(d,bu.story).find(a=>a[0]===bu.act),to=next?d.nav?.next||d.nav?.prev:null,more=d.kind==='same'?{}:buAskSend(),some=d.kind!=='same'&&buAsks().some(r=>r.done);if(!(act?act[3]:some)||bu.busy)return;
 if(buAsks().some(r=>r.apart))return buHalt();
 const seen=()=>({looked:Object.keys(bu.looked),no_credit:[...bu.bad]}),sent=(n,request)=>window.FeediaHosted.rpc(n,{request:{...request,...seen()}}).then(r=>{if(r?.ok===false&&r.look)throw {look:r.look};return r;});
 bu.busy=true;bu.problem='';buDraw('decide');
 try{
  const shuts=buTotal();let said=act?act[1]:'Saved';const status={shut:'closed',open:'open',reopen:'open',bad:'not_store'}[bu.act],extra=buExtraNames();
  if(d.kind==='same'){
   const records=buFinals().map(x=>({keep:x.id,retire:x.retire.map(c=>c.id),status:buFinalStatus(x),checked:[...new Set([...(buPinsApart(x)?['pin']:[]),...buAsks().filter(r=>r.x?.id===x.id&&r.right&&!r.moved&&!r.gone&&r.kind!=='status').map(r=>buAskOf[r.kind][0])])],values:buChanged(f=>buFinal(x,f),f=>buValue(x.col,f),[])}));
   const r=await sent('fd_burp_settle',{id:d.id,version:d.version,note:bu.note.trim(),records,sources:Object.entries(bu.give).map(([k,business])=>({provider:k.split('|')[0],id:k.slice(k.indexOf('|')+1),business}))});said=r?.said||said;
  }else if(status){
   const values=buExtras();if(bu.act==='reopen'||buNew())values.address=buReadPlace(buSaves);
   await sent('fd_burp_save',{id:d.id,version:d.version,status,label:act[1],values,note:bu.note.trim(),...more});
  }else if(!act){
   await sent('fd_burp_save',{id:d.id,version:d.version,values:buExtras(),note:bu.note.trim(),...more});
  }else if(['phone','pin','website'].includes(d.kind)){
   let choice='original',value=null;
   if(bu.act!=='keep'){
    if(d.kind==='phone'){const n=buDigits(buSaves('phone'));if(n.length!==10)throw Error('Type a 10-digit phone number in “Final record”.');value='+1'+n;choice=n===buDigits(x.proposed)?'proposed':n===buDigits(x.original)?'original':'corrected';said='Phone is '+brTel(n);}
    else if(d.kind==='website'){const key=buText.website.key;let u=buSaves('website').trim();if(u&&!buWeb(u))u='https://'+u;if(!/^https?:\/\/[^\s/]+\.[^\s/]+(\/\S*)?$/i.test(u))throw Error('Type a web address in “Final record”, like https://locations.tacobell.com/….');value=u;choice=key(u)===key(x.proposed)?'proposed':key(u)===key(x.original)?'original':'corrected';said=choice==='original'?'Website kept':'Website changed';}
    else{const p=buReadPin(buSaves('pin'));if(!p)throw Error('The pin needs a latitude and longitude, like 37.56923, -97.24503.');value=p;const near=q=>q&&(buMetres(p,q)??9)<1;choice=near(x.proposed)?'proposed':near(x.original)?'original':'corrected';said=choice==='original'?'Pin kept':'Pin moved';}
   }else said=d.kind==='phone'?'Kept '+brTel(x.original):d.kind==='website'?'Website kept':'Pin kept';
   const body={id:x.id,revision:x.revision,choice,reason:bu.note.trim()||'Answered on the burp screen: '+said,confirmed:true};if(choice==='corrected')body.value=value;
await sent('fd_burp_save',{id:d.id,correction:{action:'resolve',operation_id:crypto.randomUUID(),body},values:buExtras(),note:bu.note.trim(),...more});
  }else{
   const ask={id:d.id,version:d.version,answer:'keep',label:act[1],note:bu.note.trim()};
   if(d.kind==='name'&&bu.act!=='keep'){ask.answer='use';ask.value=buSaves('name').trim();ask.label='Name changed';if(!ask.value)throw Error('Type a name in “Final record”.');}
   if(d.kind==='addr'&&bu.act==='save'){
    ask.answer='use';ask.value=buReadPlace(buSaves);ask.label='Address changed';if(buPlace.every(f=>buSaves(f).trim()===buStart(f)))throw Error('Nothing changed yet. Click a red value or type the right one, or pick Keep.');
   }
   if(ask.answer==='use')said=ask.label+' to '+ask.value;
   const {id,version,...answer}=ask;await sent('fd_burp_save',{id,version,answer,values:buExtras(),note:bu.note.trim(),...more});
  }
  if(extra.length)said+=act?`, and saved the ${extra.join(', ')}`:` the ${buList(extra)}`;else if(!act)said=more.store_status==='closed'?'Store closed':'Saved your answers';
  toast(`${bu.where}: ${said}.${shuts?` Closed ${shuts}.`:''}${act||more.store_status==='closed'&&buAsks().some(r=>r.lead&&r.gone)?'':' This burp is still open.'}`);
  if(to)location.hash='case/'+to;else if(next)location.hash='Cases';else await detail(d.id);
 }catch(e){bu.busy=false;if(e.look)return buHalt(e.look);bu.problem=e.message;sessionNote(e.message,true);buDraw('decide');}
}
const buOldDetail=detail;
detail=async id=>{
 buMap?.destroy();buMap=null;
 const [d,k]=await Promise.all([brRpc('fd_burp_case',{id,filters:buFilters()}),buKeyValue===undefined?window.FeediaHosted.rpc('fd_map_key',{request:{}}).catch(()=>null):{key:buKeyValue}]);
 if(decodeURIComponent(location.hash.slice(1))!=='case/'+id)return;
 // Answered like "Real store?", except that the store is Unknown and a yes brings it back.
 if(d.kind==='unlisted'){d.kind='real';d.unlisted=true;}
 buKeyValue=k?.key||null;if(d.task_page)return location.replace('#task/'+d.task_page);if(d.group==='food_file')return buFile(d,id);if(d.food&&d.group==='food_ask')return buFoodAsk(d,id);if(d.manual_food||d.kind==='other'||!d.columns.length)return buOldDetail(id);
 // A pin compared with the Census has no Census record on the store, so its point joins the lineup.
 if(d.kind==='name'&&buActive(d.state)&&!d.correction)d.correction=buNameAsk(d.columns);
 const x=d.correction||{};if(d.kind==='website'&&x.proposed){const c=d.columns.find(c=>c.role==='source'&&!c.nearby&&c.provider===x.proposed_by);if(c)c.website=x.proposed;else d.columns.push({role:'source',provider:x.proposed_by,website:x.proposed});}
 if(['pin','phone'].includes(d.kind)&&x.proposed&&!d.columns.some(c=>!c.own&&(d.kind==='pin'?(buMetres(buPin(c),x.proposed)??9)<1:buDigits(c.phone)===buDigits(x.proposed))))
  d.columns.push({role:x.proposed_by==='CENSUS'?'census':'source',provider:x.proposed_by,...(d.kind==='pin'?x.proposed:{phone:x.proposed})});
 buSort(d);const story=buStory(d),me=buIncoming(d.columns),nav=d.nav||{},kind=(buTakeKinds(d.kinds),buKindName(d.group||d.kind)),shut=!buActive(d.state),page=d.columns.find(c=>c.own&&c.page)?.page||d.columns.find(c=>c.provider==='ATP'&&!c.nearby&&c.page)?.page;
 bu={d,story,act:shut?null:story.act,over:{},right:{},fin:{},into:{},give:{},on:null,base:Math.max(0,d.kind==='same'&&buAll(d.columns).length>1?story.from:d.columns.indexOf(me)),only:false,more:'',note:'',view:'map',busy:false,shut,where:buAddr(me),bad:new Set(),looked:{},halt:false};
 shell('Cases',`<div class="br bu" id="bu-one"><section class="br-card bu-top"><div class="bu-who"><span class="bu-p ${esc(d.priority)}">${esc(nice(d.priority))}</span>${d.rejected?'<span class="br-chip rejected">Rejected</span>':''}${d.state==='DEFERRED'?'<span class="br-chip">Parked</span>':''}<strong>${esc((me.name||d.brand_name||'Store')+', '+buAddr(me))}</strong><span>Raised ${esc(brDay(d.created_at))}</span>
   <span class="bu-links">${user.role==='ADMIN'&&!shut&&d.state!=='DEFERRED'?'<button type="button" class="br-btn" id="bu-flag" data-do="ai"></button><button type="button" class="br-btn bu-one-ai" data-do="aione:no" hidden></button><button type="button" class="br-btn bu-one-ai" data-do="aione:yes" hidden></button>':''}${/^https?:\/\//i.test(page||'')?`<a class="br-btn" href="${esc(page)}" target="_blank" rel="noopener noreferrer">Store page ↗</a>`:''}<a class="br-btn" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent((d.brand_name||me.name||'')+' '+buAddr(me))}" target="_blank" rel="noopener noreferrer">Google Maps ↗</a>${d.brand?`<a class="br-btn" href="#brand/${encodeURIComponent(d.brand)}">${esc(d.brand_name||'Brand')} brand</a>`:''}</span></div>
   ${d.changed&&!shut?`<p class="bu-again"><strong>Look again before you decide.</strong> This store’s ${esc(d.changed.field)} changed on ${esc(brDay(d.changed.at))}, after this burp was raised.</p>`:''}
   ${d.woke&&!shut&&d.state!=='DEFERRED'?`<p class="bu-again"><strong>Back from Parked on ${esc(brDay(d.woke.at))}.</strong> ${esc(d.woke.why)}</p>`:''}
   <p class="bu-ainote" id="bu-ainote" hidden></p>
   <h2>${esc(story.head)}</h2><p>${esc(story.why)}</p><div class="bu-checks">${buChecks(d).map(([m,t])=>`<span class="${m==='?'?'q':m}"><b>${{y:'✓',x:'✕','?':'?'}[m]}</b>${esc(t)}</span>`).join('')}</div></section>
  <div class="bu-cols"><div class="bu-left"><section class="br-card bu-main" aria-label="Side by side"><div id="bu-table"></div><div class="bu-foot"><button type="button" class="br-btn small" data-do="more:ids">Source IDs</button><button type="button" class="br-btn small" data-do="more:log">History and assignment</button></div><div id="bu-more"></div></section><section class="br-card bu-ask" id="bu-ask" aria-label="Everything open on this store" hidden></section></div>
  <div class="bu-side"><section class="br-card bu-decide" id="bu-decide" aria-label="Decide"></section><section class="br-card" aria-label="Map"><div class="bu-tabs"><button type="button" class="br-btn small dark" data-do="view:map" aria-pressed="true">Map</button><button type="button" class="br-btn small" data-do="view:street" aria-pressed="false">Street View</button><button type="button" class="br-btn small bu-move" id="bu-move" data-do="drag" hidden>Move the pin</button><button type="button" class="br-btn small" id="bu-big" data-do="big" hidden></button></div><div id="bu-map"></div><p class="bu-mapfoot" id="bu-map-foot"></p></section><section class="br-card bu-also" id="bu-also" hidden></section></div></div></div>`);
 const h=document.querySelector('.topbar h1');h.innerHTML=`<a class="br-back" href="#Cases">← Cases</a><span class="br-name">${esc(kind)}</span>${nav.total?`<span class="bu-place">${monNum(nav.n)} of ${monNum(nav.total)}</span><span class="bu-step"><a class="br-btn small" ${nav.prev?`href="#case/${esc(nav.prev)}"`:'aria-disabled="true"'}>‹ Previous</a><a class="br-btn small" ${nav.next?`href="#case/${esc(nav.next)}"`:'aria-disabled="true"'}>Next ›</a></span>`:''}`;
 buDraw();buFlagDraw();scrollTo(0,0);const shots=(d.questions||[]).flatMap(q=>q.answers.flatMap(a=>a.photos||[])),now=bu;if(shots.length)photoLinks(shots).then(()=>{if(bu===now&&document.getElementById('bu-one'))buDraw('decide');});
 const root=document.getElementById('bu-one'),fail=e=>{brSay(e);};
 root.oninput=e=>{if(e.target.id==='bu-note')bu.note=e.target.value;if(e.target.dataset.save)bu.over[e.target.dataset.save]=e.target.value;if(e.target.dataset.fin){const [i,f]=e.target.dataset.fin.split(':');buSetFinal({id:i},f,e.target.value);}};
 root.addEventListener('focusin',e=>{const i=e.target.dataset?.fin?.split(':')[0];if(i&&bu.act==='two'&&buWorking()?.id!==i){bu.on=i;const f=e.target.dataset.fin;buDraw('table');if(bu.drag)buDraw('map');root.querySelector(`[data-fin="${f}"]`)?.focus();}});
 root.onchange=async e=>{const t=e.target;
  if(t.matches('[data-only]')){bu.only=t.checked;buDraw('table');}
  if(t.dataset.fin){bu.problem='';buDraw('table');buDraw('decide');if(t.dataset.fin.endsWith(':pin'))buDraw('map');}
  if(t.matches('[data-status]')){if(['Active','Closed'].includes(t.value))bu.right.status=t.value;else delete bu.right.status;bu.problem='';buDraw('table');buDraw('decide');}
  if(t.dataset.give){bu.give[t.dataset.give]=t.value;buDraw('table');buDraw('decide');}
  if(t.dataset.into&&t.value){bu.into[t.dataset.into]=t.value;bu.on=t.value;buDraw('table');buDraw('decide');}
  if(t.dataset.save){if(d.kind==='addr'){buAgree(t.dataset.save,t.value);}buDraw('decide');buDraw('table');if(t.dataset.save==='pin')buDraw('map');}
  try{if(t.matches('[data-assign]')){await buAct('assign',{assigned_to_user_id:t.value});toast(t.value?'Assigned to '+t.selectedOptions[0].textContent+'.':'Nobody is assigned now.');await detail(id);}
   if(t.matches('[data-raise]')&&t.value){await buAct('escalate',{priority:t.value,note:bu.note.trim()||'Priority raised'});toast('Priority raised to '+nice(t.value)+'.');await detail(id);}}catch(err){fail(err);}};
 root.onclick=async e=>{
  const b=e.target.closest('[data-do]');if(!b||b.disabled)return;const [act,a,i]=b.dataset.do.split(':');
  if(act==='base'){bu.base=+a;buDraw('table');}
  if(act==='use'&&a==='status'&&buStatusFree()){const v=buShut(buValue(d.columns[+i],a))?'Closed':'Active';if(bu.right.status===v)delete bu.right.status;else bu.right.status=v;bu.problem='';buDraw('table');buDraw('decide');return;}
  if(act==='use'){const v=buValue(d.columns[+i],a),r=buAsks().find(r=>buAskOf[r.kind][2].includes(a)&&(!r.x||r.x.id===buWorking()?.id)),cur=d.kind==='same'?buFinal(buWorking(),a):buSaves(a);
   // Clicking the value that is already picked takes it back.
   if(v===cur&&(r?r.lead?!!bu.act:r.moved||r.right:v!==buStart(a))){if(r)buAskUndo(r);else if(d.kind==='same')delete bu.fin[buKeyOf(buWorking())]?.[a];else delete bu.over[a];bu.problem='';buDraw('table');buDraw('decide');buDraw('map');return;}
   if(d.kind==='same'){const w=buWorking();if(w)buSetFinal(w,a,v);}else bu.over[a]=v;
   buAgree(a,v);if(d.kind==='open')delete bu.over.status;bu.problem='';
   // Clicking a value that matches what we have is an answer too.
   if(r&&!r.lead&&['phone','pin','website','name'].includes(a)){if(buAsks().find(q=>q.key===r.key)?.moved)delete bu.right[r.key];else bu.right[r.key]=true;}
   buDraw('decide');
   buDraw('table');if(a==='pin'&&(bu.view==='street'||document.getElementById('bu-move').matches('[aria-pressed=true]')))buDraw('map');}
  if(act==='act'&&bu.act===a&&d.kind!=='same'){buUnpick();bu.problem='';buDraw('table');buDraw('decide');buDraw('map');return;}
  if(act==='act'){const was=bu.act;bu.act=a;bu.problem='';if(d.kind==='brand'&&!d.business){if(a==='bad')Object.assign(bu,{over:{},drag:false});buDraw('map');}if(buText[d.kind]&&a==='type')bu.over[d.kind]='';if(d.kind==='pin'&&a!==was)delete bu.over.pin;if(d.kind==='addr'&&a==='keep')buPlace.forEach(f=>delete bu.over[f]);buDraw('decide');buDraw('table');if(d.kind==='pin'){if(a==='hand')buView('map');buDraw('map');}if(bu.drag)buDraw('map');if(a==='type')root.querySelector('[data-save=phone]')?.focus();}
  if(act==='say'||act==='ask'){const r=buAsks()[+a];if(!r)return;
   if(act==='say')buAskUse(r,r.answers[+i]);else if(i==='undo')buAskUndo(r);else if(r.lead)bu.act='keep';else bu.right[r.key]=i==='right'?true:i==='closed'?'Closed':'Active';
   bu.problem='';buDraw('table');buDraw('decide');buDraw('map');}
  if(act==='credit'){const x=buAsks()[+a]?.answers[+i];if(x){bu.bad.has(x.id)?bu.bad.delete(x.id):bu.bad.add(x.id);buDraw('decide');}}
  if(act==='look'){const r=buAsks()[+a];if(!r)return;const key=r.key;bu.problem='';
   if(i==='open'){buAskUndo(r);if(r.x)bu.right[key]=false;}else if(i.startsWith('use-')){const x=r.answers[+i.slice(4)];if(!x.on)buAskUse(r,x);}
   if(i!=='open')buLooked(key);if(!buAsks().some(r=>r.apart))bu.halt=false;buDraw('table');buDraw('decide');buDraw('map');}
  if(act==='shot')buShots(+a,+i);
  if(act==='work'){bu.on=a;buDraw('table');buDraw('decide');buDraw('map');}
  if(act==='split'){delete bu.into[a];buDraw('table');buDraw('decide');}
  if(act==='view'){buView(a);buDraw('map');}
  if(act==='more'){bu.more=bu.more===a?'':a;buDraw('more');}
  if(act==='big')buPinBig();
  if(act==='drag'){
   if(d.kind==='pin'){if(bu.act==='hand')buUnpick();else{bu.act='hand';delete bu.over.pin;}}else if(bu.drag)buPinBack();else bu.drag=true;
   bu.problem='';buView('map');buDraw('table');buDraw('decide');buDraw('map');}
  if(act==='reset'){Object.assign(bu,{act:bu.story.act,over:{},right:{},fin:{},into:{},give:{},on:null,drag:false,problem:'',bad:new Set(),looked:{},halt:false});buDraw('table');buDraw('decide');buDraw('map');}
  if(act==='save')buSave(a==='next');
  try{
   if(act==='aione'){b.disabled=true;try{const s=await brRpc('fd_ai_settings',{});await brRpc('fd_ai_run',{action:'start',n:1,one:d.id,web:a});bu.asked=d.id;bu.askedWeb=a;buPanel.s=s;buFlagDraw();toast('AI is looking. Nothing changes until you use its answer.');buAiTake(await brRpc('fd_ai_settings',{}));if(!buRunning()){bu.asked=null;buRoute();}}catch(e){toast(e.message,true);}finally{buFlagDraw();}return;}
   if(act==='aiuse'){if(d.ai.test.answer==='one_store'&&(/^You, /.test(d.ai.test.by||'')||!buParks(d.columns))&&!confirm('Combine these stores? This can’t be undone.'))return;b.disabled=true;try{await buAiUse([d.ai.test.id]);buRoute();}catch(e){b.disabled=false;toast(e.message,true);}return;}
   if(act==='ai'){const on=d.ai?.state!=='PENDING';b.disabled=true;try{const r=await window.FeediaHosted.rpc('fd_burp_ai',{request:{kind:'burp',id:d.id,on}});d.ai={...d.ai,state:r.state};buFlagDraw();toast(on?'Flagged. The next AI pass will look at it.':'Taken off AI review.');}finally{b.disabled=false;}}
   if(act==='note'){if(!bu.note.trim())throw Error('Type the note first.');await buAct('note');toast('Note saved.');await detail(id);}
   if(act==='unpark'){await brRpc('fd_burp_unpark',{id:d.id});toast(bu.where+': back in the open burps.');await detail(id);}
   if(act==='aside'){const next=d.nav?.next;await buAct('defer',{note:bu.note.trim()||'Parked'});toast(bu.where+': parked until something changes.');if(next)location.hash='case/'+next;else await detail(id);}
  }catch(err){fail(err);}
 };
};
const buAiSays={open:'It’s open',closed:'It’s closed',not_store:'There’s no store here',gone:'It’s probably gone. Set it to Unknown',one_store:'It’s one store. Combine them',two_stores:'They’re separate stores',neither:'None of these is there now. Set them to Unknown',only_listed:'Only the listed store is there. Set the other to Unknown',keep:'Keep what we have',use:'Use the proposed value',unsure:'A person should look',same:'Settle “Same store?” first'};
function buFlagDraw(){
 const a=bu.d.ai||{},b=document.getElementById('bu-flag'),n=document.getElementById('bu-ainote'),ones=document.querySelectorAll('.bu-one-ai'),busy=bu.asked===bu.d.id;
 if(b){b.textContent=a.state==='PENDING'?'✓ Pending AI':'Flag for AI review';b.setAttribute('aria-pressed',a.state==='PENDING');}
 // "Real store?" and "Open or closed?" only get the web. Our own data already couldn't settle them.
 ones.forEach(o=>{const web=o.dataset.do.endsWith('yes');o.hidden=!a.can||bu.shut||!web&&buNeedsWeb(bu.d.kind);o.disabled=busy;o.innerHTML=busy&&(bu.askedWeb==='yes')===web?'AI is looking…':`AI Review, ${web?'web':'our data'}<small>${buBit(buPrice()[web?'web':'plain'])}</small>`;});
 if(!n)return;const t=a.test&&!a.test.used&&(a.state==='PENDING'||a.state==='REVIEWED'&&Date.parse(a.test.at)>=Date.parse(a.at))?a.test:null,links=t?t.links:a.links,first=!t&&!a.state&&/^Settle the “Same store\?”/.test(a.note||'');n.hidden=a.state!=='REVIEWED'&&!t&&!first;
 const mine=/^You, /.test(t?.by||''),says=t&&(t.answer==='one_store'&&!mine&&buParks(bu.d.columns)?'It’s one store. Keep the listed one and set the other to Unknown':buAiSays[t.answer]||(/^address_/.test(t.answer)?'Use a different address':'Use customer '+t.answer.slice(-1)+'’s value'));
 n.innerHTML=t?`<strong>${mine?`You already settled this (${esc(t.by.slice(5))}): `:'AI says: '}${esc(says)}${t.answer!=='unsure'&&!t.sure?', but not sure':''}.</strong> ${esc(t.reason||'')} ${bu.d.state==='DEFERRED'?'':'Nothing changes until you use it.'}${links?.length?`<br>${buLinks(links)}`:''}${user.role==='ADMIN'&&!bu.shut&&a.can&&bu.d.state!=='DEFERRED'&&t.sure&&t.answer!=='unsure'?` <button type="button" class="br-btn small" data-do="aiuse">Use this answer</button>`:''}`:a.state==='REVIEWED'?`<strong>AI reviewed this${a.at?' on '+esc(brDay(a.at)):''} and left it for you.</strong> ${esc(a.note||'')}${links?.length?`<br>${buLinks(links)}`:''}`:first?esc(a.note):'';
}
function buView(v){bu.view=v;document.querySelectorAll('.bu-tabs [data-do^="view:"]').forEach(b=>{const on=b.dataset.do==='view:'+v;b.classList.toggle('dark',on);b.setAttribute('aria-pressed',on);});}
const buRoute=route;
route=async()=>{
 const raw=decodeURIComponent(location.hash.slice(1)||'Overview'),box=document.querySelector('.bu-box');if(box)buBoard.top=box.scrollTop;if(!raw.startsWith('case/')){buMap?.destroy();buMap=null;}tkMap?.destroy();tkMap=null;
 if(user&&raw.startsWith('task/')){try{return await tkOpen(raw.slice(5));}catch(e){return showError(e);}}
 if(user&&raw.startsWith('case-old/')){try{return await buOldDetail(raw.slice(9));}catch(e){return showError(e);}}
 return buRoute();
};
window.removeEventListener('hashchange',buRoute);window.addEventListener('hashchange',route);

// One verification task: what is on file beside what each customer answered -----------------
// Reads fd_task, saves with fd_task_save. Everyone who answered gets credit unless their answer is marked clearly wrong.
let tk=null,tkMap=null;
const tkDayNames=['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'],tkWords={hours:['hours','are','they’re'],phone:['phone number','is','it’s'],pin:['pin','is','it’s'],website:['website','is','it’s']};
const tkNum=n=>['No','One','Two','Three','Four','Five'][n]||String(n),tkS=(n,w)=>w+(n===1?'':'s'),tkDate=t=>{if(!t)return '';const d=new Date(/^\d{4}-\d\d-\d\d$/.test(t)?t+'T12:00:00':t);return d.toLocaleDateString('en-US',{month:'short',day:'numeric',...(d.getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})});};
const tkPlay=d=>({isClosed:d?.isClosed??null,intervals:(d?.intervals||[]).map(i=>{const start=String(i.start).padStart(4,'0'),end=String(i.end).padStart(4,'0').replace('2400','0000');return {start,end,endDayOffset:end<=start?1:0};})});
const tkWeek=v=>tkDayNames.map(day=>({day,...tkPlay((v?.normalHours||[]).find(d=>d.day===day))}));
// One value as text that only matches when it means the same thing. Hours are compared a day at a time.
const tkDayKey=d=>d.isClosed?'closed':d.intervals.map(i=>i.start+'-'+i.end).sort().join(',')||'?';
const tkKeys=v=>v==null?null:tk.kind==='hours'?tkWeek(v).map(tkDayKey):tk.kind==='pin'?[buPinText(v)]:[buText[tk.kind].key(v)];
const tkSame=(a,b)=>a==null||b==null?a==null&&b==null:tk.kind==='pin'?window.FeediaMaps.distance(a,b)<1:tkKeys(a).join()===tkKeys(b).join();
const tkClock=t=>hrsClock(t).replace(':00',''),tkDaySay=d=>d.isClosed?['Closed','']:!d.intervals.length?['Not known','']:[d.intervals.map(i=>hrsAll(i)?'Open 24 hours':`${tkClock(i.start)}–${tkClock(i.end)}`).join(', '),d.intervals.some(i=>!hrsAll(i)&&hrsLate(i.start,i.end))?'next day':''];
const tkText=v=>v==null?'Nothing on file':tk.kind==='hours'?buHoursText(v):tk.kind==='pin'?buPinText(v):buText[tk.kind].show(v);
const tkList=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1),tkWho=a=>'Customer'+(a.length>1?'s ':' ')+tkList(a);
// Customers who said the same thing count together, the biggest group first.
function tkGroups(){
 const out=[];for(const c of tk.people){const g=out.find(g=>tk.kind==='pin'&&g.v&&c.value?window.FeediaMaps.distance(g.v,c.value)<=25:tkSame(g.v,c.value));if(g)g.who.push(c.letter);else out.push({v:c.value,who:[c.letter],ours:c.value!=null&&!!c.same});}
 return out.sort((a,b)=>b.who.length-a.who.length);
}
const tkNow=()=>{if(tk.kind==='hours')return {normalHours:tk.fin,exceptions:tk.d.ours?.exceptions||[]};if(tk.kind==='pin')return buReadPin(tk.fin);return tk.fin.trim()||null;};
const tkPut=v=>{tk.fin=tk.kind==='hours'?tkWeek(v):v==null?'':tk.kind==='pin'?buPinText(v):tk.kind==='phone'?brTel(v):String(v);};
const tkUse=v=>{tkPut(v);tk.exact=tk.kind==='pin'?v:null;tk.set=true;tk.mine=false;tk.problem='';};
function tkFrom(){
 const d=tk.d,at=x=>x?', '+tkDate(x):'';if(d.ours==null)return 'We don’t have one';
 if(d.ours_from==='BOSS')return 'From the owner'+at(d.ours_at);if(d.ours_from==='BURP')return 'Set in BURP'+at(d.ours_at);if(d.ours_from==='incrEdible')return 'From a customer'+at(d.ours_at);
 if(tk.kind==='hours')return d.seen?'Brand’s list, '+tkDate(d.seen):'From ingestion'+at(d.ours_at);
 const hit=d.lists.find(l=>tk.kind==='pin'?Number.isFinite(l.latitude)&&window.FeediaMaps.distance(l,d.ours)<1:l[tk.kind]&&buText[tk.kind].key(l[tk.kind])===buText[tk.kind].key(d.ours));
 return hit?buName(hit.provider)+at(hit.seen):d.checked_at?'Checked'+at(d.checked_at):'From ingestion'+at(d.ours_at);
}
// Where the task stands, in one tag, one heading and one line.
function tkStand(){
 const d=tk.d,[word,are,they]=tkWords[tk.kind],g=tk.groups,n=tk.people.length,need=d.correction?.need||2,left=need-n,owner=d.correction?.channel==='BOSS',first=d.correction?.effective&&d.correction.before==null&&!owner&&tk.people.some(c=>c.raised);
 const theirs=g.filter(x=>!x.ours),ours=g.find(x=>x.ours);
 if(d.state!=='Open')return ['Settled'+(d.resolved_at?' '+tkDate(d.resolved_at):''),'done','This task is settled','What’s on file now is on the left.'];
 if(!n)return ['Waiting for customers','',owner?`The owner changed this store’s ${word}. We’re asking customers to check`:d.ours==null?`We don’t have ${tk.kind==='hours'?'hours':'a '+word} for this store`:`We’re asking customers to check this ${tk.kind==='hours'?'store’s hours':word}`,'Nobody has answered yet. You can settle it now if you already know, or leave it for customers.'];
 // Saying only that ours is wrong doesn’t go against someone who gave the right one.
 const split=g.filter(x=>x.v!=null).length>1||!!ours&&g.length>1,stat=split?[g[0].who.length>g[1].who.length?`Needs you: ${g.map(x=>x.who.length).join(' against ')}`:`Needs you: ${tkNum(g.length).toLowerCase()} different answers`,'you']:left>0?[`Waiting for ${left} more ${tkS(left,'customer')}`,'']:[n>1?`Ready: all ${tkNum(n).toLowerCase()} agree`:'Ready: a customer agrees','go'];
 const no=theirs.reduce((t,x)=>t+x.who.length,0),says=k=>`${tkNum(k)} ${tkS(k,'customer')} say${k===1?'s':''}`;
 const head=first&&!split?`A customer sent ${tk.kind==='hours'?'hours':'a '+word}, and we had nothing`:!no?`${says(n)} our ${word} ${are} right`:ours?`${says(no)} our ${word} ${are} wrong, ${tkNum(ours.who.length).toLowerCase()} say${ours.who.length===1?'s':''} ${they} right`:split&&theirs.length>1&&theirs.every(x=>x.who.length===1)?`${tkNum(n)} customers gave ${tkNum(theirs.length).toLowerCase()} different answers`:`${says(no)} our ${word} ${are} wrong`;
 const story=tk.filled?split?'The final record starts with what most of them said. Change it if they’re wrong.':'The final record already has their answer. Check it and save.':split?'None of them back each other up, so nothing is filled in for you.':`It takes ${left} more ${tkS(left,'customer')} to back this up. You can settle it now, or leave it with them.`;
 // Customers settle a pin by themselves. The database says when it can't be, and why.
 if(tk.kind==='pin'&&!owner)return d.why?['Needs you','you',d.why,(d.expected?'E on the map is where we expect this store. ':'')+(tk.filled?'The final record starts with what most of them said.':'Nothing is filled in for you.')]
  :['Waiting for more customers','',head,`It settles by itself once ${need} of them agree within 25 m${d.expected?' and near where we expect the store':'. There’s nothing to check them against, so it takes three'}. You can also settle it now.`];
 return [stat[0],stat[1],head,story];
}
const tkTimes=Array.from({length:96},(_,i)=>String(Math.floor(i/4)).padStart(2,'0')+String(i%4*15).padStart(2,'0'));
// Every quarter hour, plus any other time already on this screen.
const tkOpts=()=>[...new Set([...tkTimes,...[tk.fin,...[tk.d.ours,...tk.people.map(c=>c.value)].map(tkWeek)].flat().flatMap(d=>d.intervals.flatMap(i=>[i.start,i.end]))])].filter(Boolean).sort();
function tkDayBoxes(d,i,times,off){
 const name=nice(d.day),next=nice(tkDayNames[(i+1)%7]).slice(0,3),all=d.intervals.some(hrsAll),opt=(v,on,label)=>`<option value="${v}" ${on?'selected':''}>${label}</option>`,sets=d.isClosed||all||!d.intervals.length?[null]:d.intervals;
 return sets.map((s,j)=>{
  const at=s?times.indexOf(s.start):-1,open=`<select id="tk-o-${i}-${j}" aria-label="${name} opens" ${off}>${j?'':opt('','','Not set')+opt('closed',d.isClosed,'Closed')+opt('all',all,'Open 24 hours')}${times.map(t=>opt(t,s?.start===t,hrsClock(t))).join('')}</select>`;
  const shut=s?`<select id="tk-c-${i}-${j}" aria-label="${name} closes" ${off}>${times.slice(at+1).map(t=>opt(t,s.end===t,hrsClock(t))).join('')}<option disabled>— ${next} morning —</option>${times.slice(0,at).map(t=>opt(t,s.end===t,hrsClock(t))).join('')}</select>`:'';
  const more=!s||off?'':j?`<button type="button" class="tk-x" id="tk-x-${i}-${j}" data-do="drop:${i}:${j}" aria-label="Remove these ${name} hours" title="Remove these hours">×</button>`:sets.length<2?`<button type="button" class="tk-x" id="tk-a-${i}" data-do="split:${i}" aria-label="Add a second set of ${name} hours" title="Add a second set of hours, for a day that closes in between">+</button>`:'';
  return `<div class="tk-sel">${open}${shut}${more}</div>${s&&hrsLate(s.start,s.end)?`<div class="tk-nx">Closes ${next} morning</div>`:''}`;}).join('');
}
function tkTable(){
 const d=tk.d,hours=tk.kind==='hours',off=tk.shut?'disabled':'',cols=[{letter:'',value:d.ours,sub:tkFrom()},...tk.people],week=hours?cols.map(c=>c.value==null?null:tkWeek(c.value)):null,fin=tkNow(),shots=tk.people.some(c=>c.photos.length),times=hours?tkOpts():[];
 const said=c=>c.raised?'Raised it':c.same?'Says '+(hours?'ours are':'ours is')+' right':(g=>g&&g.who[0]!==c.letter?'Agrees with '+g.who[0]:'Answered')(tk.groups.find(g=>g.who.includes(c.letter))),empty='<td class="save"></td>';
 const cell=(c,j,i)=>{
  if(c.value==null)return i?'<td></td>':`<td><span class="tk-v n">${j?'Says ours is wrong':'Nothing on file'}</span></td>`;
  const v=hours?week[j][i]:c.value,[text,late]=hours?tkDaySay(v):[tk.kind==='pin'&&j&&d.ours?(m=>m<1?'Same spot':buFar(m)+' from ours')(window.FeediaMaps.distance(c.value,d.ours)):tkText(c.value),''],hit=j&&d.ours!=null&&(hours?tkDayKey(v)===tkDayKey(week[0][i]):c.same);
  const on=tk.set&&(hours?tkDayKey(v)===tkDayKey(tk.fin[i]):fin&&tkSame(c.value,fin)),differ=hours?cols.some((x,k)=>week[k]&&tkDayKey(week[k][i])!==tkDayKey(v)):cols.some(x=>x.value!=null&&!tkSame(x.value,c.value));
  return `<td><button type="button" class="tk-v${j&&d.ours!=null?hit?' y':' x':''}${on&&differ?' on':''}" id="tk-v-${j}-${i}" data-do="cell:${j}:${i}" aria-pressed="${!!on}" ${off}>${j&&d.ours!=null?`<b>${hit?'✓':'✕'}</b>`:''}<span>${esc(text)}${late?` <small>${late}</small>`:''}</span></button></td>`;};
 return `<div class="tk-key">${tk.people.length&&d.ours!=null?'<strong class="y">Green</strong> matches what we have, <strong class="x">red</strong> doesn’t. ':''}Click a value to use it.</div><div class="bu-wide"><table class="tk-t"><thead><tr><th scope="col" class="first"></th>${cols.map((c,j)=>`<th scope="col"><span class="tk-hd"><strong>${c.letter?`<i>${c.letter}</i>Customer ${c.letter}`:'On file'}</strong>${esc(c.letter?`${said(c)}. Level ${c.level??0}, ${tkDate(c.at)}`:c.sub)}</span>${hours&&c.value!=null?`<button type="button" class="tk-mini" data-do="use:${j}" ${off}>Use all 7 days</button>`:''}</th>`).join('')}<th scope="col" class="save"><span class="tk-hd"><strong>Final record</strong>${tk.set?'What gets saved':'Still what’s on file'}</span></th></tr></thead><tbody>
 ${shots?`<tr><th scope="row">Photos</th>${cols.map(c=>`<td>${c.photos?.length?`<button type="button" class="tk-shot" data-do="shot:${c.letter}" aria-label="Open Customer ${c.letter}’s photos">${c.photos[0].url?`<img alt="Photo from Customer ${c.letter}" src="${esc(c.photos[0].url)}">`:`<span class="none">${c.photos[0].url===''?'Didn’t load':'Loading…'}</span>`}<span>${c.photos.length>1?`Open ${c.photos.length} photos`:'Open photo'}</span></button>`:''}</td>`).join('')}${empty}</tr>`:''}
 ${(hours?tkDayNames.map(x=>nice(x).slice(0,3)):[{phone:'Phone',pin:'Pin',website:'Website'}[tk.kind]]).map((label,i)=>`<tr><th scope="row">${label}</th>${cols.map((c,j)=>cell(c,j,i)).join('')}<td class="save">${hours?tkDayBoxes(tk.fin[i],i,times,off):`<input class="br-f" id="tk-fin" aria-label="${label} in the final record" value="${esc(tk.fin)}" placeholder="${{phone:'(555) 555-0100',pin:'Latitude, longitude',website:'https://'}[tk.kind]}" autocomplete="off" spellcheck="false" ${off}>`}</td></tr>`).join('')}
 ${tk.people.length?`<tr><th scope="row">Note</th>${cols.map(c=>`<td><div class="tk-said">${esc(c.said||'')}</div></td>`).join('')}${empty}</tr><tr><th scope="row">Credit</th>${cols.map(c=>c.letter?`<td>${tkCredit(c,off)}</td>`:'<td></td>').join('')}<td class="save"><div class="tk-said">Everyone who helps gets credit, unless their answer is clearly wrong.</div></td></tr>`:''}</tbody></table></div>
 ${hours&&!tk.shut?`<div class="tk-foot"><span>${tk.guess}</span><button type="button" class="br-btn" data-do="copy">Make every day like Monday</button></div>`:''}`;
}
function tkCredit(c,off){
 if(tk.shut)return `<div class="tk-said">${c.state==='rejected'?'No credit':c.state==='accepted'?'Got credit':''}</div>`;const bad=tk.bad.has(c.id);
 return `<button type="button" class="tk-cr${bad?' no':''}" id="tk-cr-${c.letter}" data-do="credit:${c.letter}" aria-pressed="${bad}" ${off}>${bad?'✕ No credit':'✓ Gets credit'}</button><div class="tk-crs">${bad?'Clearly wrong. Undo':'Click if it’s clearly wrong'}</div>`;
}
function tkDecide(){
 const d=tk.d,[word,are]=tkWords[tk.kind],n=tk.people.length,fin=tkNow();if(tk.shut)return `<h3>${esc(tk.stand[0])}</h3><p>Nothing is left to do here.</p>`;
 const theirs=tk.groups.filter(g=>g.v!=null&&!tkSame(g.v,d.ours)),isOurs=d.ours!=null&&tkSame(fin,d.ours),hit=theirs.find(g=>tkSame(g.v,fin)),changed=!isOurs,yes=tk.people.filter(c=>!tk.bad.has(c.id)).map(c=>c.letter),no=tk.people.filter(c=>tk.bad.has(c.id)).map(c=>c.letter);
 const acts=[...(d.ours!=null?[['use:0',`Ours ${are} right`,tk.set&&isOurs]]:[]),...theirs.map(g=>[`use:${tk.people.findIndex(c=>c.letter===g.who[0])+1}`,g.who.length===n&&n>1?'Use what they all said':`Use what ${tkWho(g.who)} said`,tk.set&&hit===g]),['mine','Use my own answer',tk.set&&!isOurs&&!hit||tk.mine]];
 const days=tk.kind==='hours'&&tk.set?tk.fin.map((x,i)=>tkDayKey(x)===tkDayKey(tkWeek(d.ours)[i])?'':nice(x.day).slice(0,3)).filter(Boolean):[],bad=tk.set?tkWrong():'';
 return `<h3>What’s right?</h3><div class="bu-acts">${acts.map(([k,l,on])=>`<button type="button" class="bu-act${on?' on':''}" data-do="${k}" aria-pressed="${!!on}">${esc(l)}</button>`).join('')}</div>
 <div class="tk-sum" aria-live="polite"><strong>${!tk.set?'Nothing decided yet.':bad?esc(bad):changed?(days.length?`Changes ${days.length>6?'every day':tkList(days)}`:d.ours==null?`Adds the ${word}`:`Changes the ${word}`)+' and closes this task.':'Keeps what’s on file and closes this task.'}</strong><br>${!tk.set?'Pick an answer, or move on.':!n?'No customers to credit.':!no.length?n>1?`${n===2?'Both':'All '+n} customers get credit.`:'Customer A gets credit.':(yes.length?`${tkWho(yes)} get${yes.length>1?'':'s'} credit. `:'')+`${tkWho(no)} do${no.length>1?'':'es'}n’t: clearly wrong.`}</div>
 ${user.role==='ADMIN'?'':'<p class="br-soft">Only an administrator can settle this one.</p>'}<div class="bu-go"><button type="button" class="br-btn dark" data-do="save" ${tk.set&&!bad&&!tk.busy&&user.role==='ADMIN'?'':'disabled'}>Save and open next</button><button type="button" class="br-btn" data-do="leave">${n<(d.correction?.need||2)&&tk.groups.length<2?'Leave it with customers':'Skip for now'}</button></div><p class="br-problem" role="alert" ${tk.problem?'':'hidden'}>${esc(tk.problem)}</p>`;
}
// What still has to be fixed before the final record can be saved.
function tkWrong(){
 if(tk.kind==='phone')return buDigits(tk.fin).length===10?'':'Type a 10-digit phone number.';if(tk.kind==='website')return /^(https?:\/\/)?[^\s/]+\.[^\s/]+(\/\S*)?$/i.test(tk.fin.trim())?'':'Type a web address.';
 if(tk.kind==='pin')return buReadPin(tk.fin)?'':'The pin needs a latitude and longitude, like 37.56923, -97.24503.';
 if(tk.fin.every(d=>tkDayKey(d)==='?'))return 'Pick the hours for at least one day.';
 for(const d of tk.fin){const s=d.intervals.map(i=>{const m=t=>+t.slice(0,2)*60+ +t.slice(2),a=m(i.start);return [a,m(i.end)+(i.end<=i.start?1440:0)];}).sort((a,b)=>a[0]-b[0]);if(s.some((x,i)=>i&&x[0]<s[i-1][1]))return `${nice(d.day)}’s two sets of hours overlap.`;}
 return '';
}
function tkSide(){
 const d=tk.d,page=d.lists.find(l=>buBrandish(l.provider)&&l.page)?.page||d.lists.find(l=>l.provider==='ATP'&&l.page)?.page,look=(d.brand_name||d.name)+' '+(d.address||''),row=(href,label,out,extra='')=>`<a class="tk-lk" href="${esc(href)}" ${out?'target="_blank" rel="noopener noreferrer"':''} ${extra}>${esc(label)}<span aria-hidden="true">${out?'↗':'›'}</span></a>`;
 const other=d.others.map(q=>({...q,tasks:q.tasks.filter(t=>t!==d.id),burps:q.burps.filter(b=>b.id!==d.burp_open)})).filter(q=>q.tasks.length||q.burps.length);
 return `<section class="br-card" aria-label="Check it yourself"><h3>Check it yourself</h3>${/^https?:/i.test(page||'')?row(page,'Store’s own page',true):''}${row('https://www.google.com/search?q='+encodeURIComponent(look+(tk.kind==='hours'?' hours':tk.kind==='phone'?' phone':'')),'Search Google for this store',true)}${row('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(look),'Google Maps',true)}${d.brand?row('#brand/'+encodeURIComponent(d.brand),'Open the store’s record',false,'data-do="record"'):''}</section>
 ${other.length?`<section class="br-card" aria-label="Also open on this store"><h3>Also open on this store</h3>${other.map(q=>{const b=q.burps[0],kind=q.kind==='status'?b?.kind||'real':q.kind;return `<a class="tk-lk" href="#${b?'case/'+esc(b.id):'task/'+esc(q.tasks[0])}">${esc(buKindName(kind))}<span class="say">${b?'Burp':'Task'}${q.answers.length?`, ${buMany(q.answers.length,'answer')}`:''}</span></a>`;}).join('')}</section>`:''}`;
}
const tkPins=()=>[...(tk.d.ours?[{pin:tk.d.ours,label:'1',color:'#5935bb',title:'On file'}]:[]),...tk.people.filter(c=>c.value).map(c=>({pin:c.value,label:c.letter,color:'#1f3f6e',title:'Customer '+c.letter}))];
function tkMapDraw(){
 const box=document.getElementById('tk-map');if(!box)return;const pins=tkPins(),spot=buReadPin(tk.fin)||pins[0]?.pin||null,foot=document.getElementById('tk-map-foot'),move=document.getElementById('tk-move');tkMap?.destroy();tkMap=null;
 for(const b of document.querySelectorAll('[data-do^="view:"]')){const on=b.dataset.do==='view:'+tk.view;b.classList.toggle('dark',on);b.setAttribute('aria-pressed',on);}if(move){move.hidden=tk.shut||!spot;move.classList.toggle('dark',tk.drag);move.setAttribute('aria-pressed',tk.drag);}
 if(tk.view==='street'){box.innerHTML=!spot?'<p>No pin to look from.</p>':buKeyValue?`<iframe title="Google Street View" loading="lazy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" src="https://www.google.com/maps/embed/v1/streetview?key=${encodeURIComponent(buKeyValue)}&location=${spot.latitude},${spot.longitude}&source=outdoor"></iframe>`:'<p>Street View shows here once the Google key is in Administration.</p>';foot.innerHTML=spot?`<a href="https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${spot.latitude},${spot.longitude}" target="_blank" rel="noopener noreferrer">See this spot in Google Street View ↗</a>`:'';return;}
 const far=tk.d.expected&&tk.kind==='pin'?[{pin:tk.d.expected,label:'E',color:'#8a5a00',title:'Where we expect it'}]:[],show=pins.length?[...pins,...far]:spot?[{pin:spot,label:'•',color:'#4b5563',title:'Final record'}]:[];box.innerHTML='';if(!show.length){box.innerHTML='<p>No pin yet. Use Edit to place one.</p>';foot.textContent='';return;}
 const hand=tk.drag||tk.set&&spot&&!pins.some(p=>window.FeediaMaps.distance(p.pin,spot)<1),dragged=p=>{tk.fin=buPinText(p);tk.exact=null;tk.set=true;tk.problem='';tkDraw('data');};
 foot.textContent=(tk.drag?'Drag the big pin to the right spot. ':'')+`1 is ours.${tk.people.some(c=>c.value)?' Letters are customers.':''}${far.length?` E is where ${{STREET:'the closest street numbers put',ATP:'the brand’s list puts',CENSUS:'the Census puts'}[tk.d.expected.source]||'we expect'} this address.`:''}`;tkMap=window.FeediaMaps.pinsMap(box,show,hand?{start:spot,move:dragged}:null);
 if(tkMap.failed){box.innerHTML=buSketch(show,hand?spot:null);if(hand)buSketchDrag(box.firstElementChild,show[0].pin,dragged);foot.textContent=`${tk.drag?'Drag the big pin. ':''}Simple drawing: real positions and distances, no streets. ${tkMap.failed}`;}
}
function tkDraw(what){monPut('tk-table',tkTable());monPut('tk-decide',tkDecide());if(!what){monPut('tk-side',tkSide());}if(what!=='data')tkMapDraw();}
// Customer photos, big. Used by tasks and burps: list has one entry per photo.
function photoWindow(list,at,{title,said,ours,use,flip,bad}){
 const el=document.createElement('dialog');el.className='br-win tk-win';el.setAttribute('aria-label','Customer photos');
 const draw=()=>{const s=list[at],a=s.a,no=bad(a);el.innerHTML=`<div class="tk-pic">${s.url?`<img alt="Photo from Customer ${esc(a.who||a.letter)}" src="${esc(s.url)}">`:`<p>${s.url===''?'This photo didn’t load.':'Loading…'}</p>`}<div class="tk-picbar"><button type="button" class="br-btn" data-p="-1" ${list.length>1?'':'disabled'}>‹ Previous photo</button><button type="button" class="br-btn" data-p="1" ${list.length>1?'':'disabled'}>Next photo ›</button><span>Photo ${at+1} of ${list.length}</span>${s.url?`<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">Full size ↗</a>`:''}</div></div>
  <div class="tk-info"><div><h2>Customer ${esc(a.who||a.letter)}</h2><button type="button" class="br-btn" data-p="x">Close</button></div><p>Level ${esc(String(a.level??0))}, sent ${esc(tkDate(a.at))}</p><div class="tk-box"><strong>${esc(title(a))}</strong><div>${esc(said(a))}</div></div>${a.said?`<p>${esc(a.said)}</p>`:''}<p>We have: ${esc(ours(a))}</p>${use(a)?'<button type="button" class="br-btn dark" data-p="use">Use this answer</button>':''}${flip(a)?`<button type="button" class="br-btn" data-p="bad" aria-pressed="${no}">${no?'No credit: clearly wrong. Undo':'Wrong store or clearly wrong: no credit'}</button>`:''}</div>`;};
 el.onclick=e=>{if(e.target===el)return el.close();const b=e.target.closest('[data-p]');if(!b)return;const k=b.dataset.p,a=list[at].a;if(k==='x')return el.close();if(k==='use'){use(a)();return el.close();}if(k==='bad')flip(a)();else at=(at+ +k+list.length)%list.length;draw();el.querySelector(`[data-p="${k}"]`)?.focus();};
 el.onkeydown=e=>{const k={ArrowLeft:'-1',ArrowRight:'1'}[e.key];if(k)el.querySelector(`[data-p="${k}"]`)?.click();};
 const off=()=>el.close();addEventListener('hashchange',off,{once:true});el.addEventListener('close',()=>{removeEventListener('hashchange',off);el.remove();});document.body.append(el);draw();el.showModal();
}
// The store keeps photos private, so each one is asked for by name. An hour is plenty.
async function photoLinks(photos){
 const by=new Map();for(const p of photos)if(p.url===undefined)by.set(p.bucket,[...(by.get(p.bucket)||[]),p]);
 await Promise.all([...by].map(async([bucket,list])=>{const {data}=await window.FeediaHosted.client.storage.from(bucket).createSignedUrls(list.map(p=>p.path),3600).catch(()=>({}));list.forEach((p,i)=>{p.url=data?.[i]?.signedUrl||'';});}));
}
function tkShots(letter){
 const list=tk.people.flatMap(c=>c.photos.map(p=>({a:c,get url(){return p.url;}}))),hours=tk.kind==='hours',ours=tk.d.ours;
 photoWindow(list,Math.max(0,list.findIndex(s=>s.a.letter===letter)),{bad:c=>tk.bad.has(c.id),ours:()=>tkText(ours),use:c=>tk.shut||c.value==null?null:()=>{tkUse(c.value);tkDraw();},flip:c=>tk.shut?null:()=>{tkFlip(c);tkDraw('data');},
  title:c=>c.value==null?'Says ours is wrong':hours&&ours&&!c.same?'Says these days are different':'Says',said:c=>c.value==null?'They didn’t give the right one.':c.same?'Same as ours':hours&&ours?tkWeek(c.value).map((d,i)=>tkDayKey(d)===tkDayKey(tkWeek(ours)[i])?'':`${nice(d.day).slice(0,3)} ${tkDaySay(d).filter(Boolean).join(' ')}`).filter(Boolean).join('\n'):tk.kind==='pin'&&ours?buFar(window.FeediaMaps.distance(c.value,ours))+' from ours':tkText(c.value)});
}
const tkFlip=c=>{if(tk.bad.has(c.id))tk.bad.delete(c.id);else tk.bad.add(c.id);};
const tkGo=n=>{location.hash=n?(n.burp?'case/':'task/')+n.id:'Cases';};
async function tkSave(){
 const d=tk.d;if(tk.busy||!tk.set||tkWrong())return;tk.busy=true;tk.problem='';tkDraw('data');const mine=tk;
 try{
  let value=tkNow();if(tk.kind==='hours')value={...value,normalHours:tk.fin.map(x=>({day:x.day,isClosed:x.isClosed?true:x.intervals.length?false:null,intervals:x.isClosed?[]:x.intervals.map(i=>({start:i.start,end:i.end,endDayOffset:i.end<=i.start?1:0}))}))};
  if(tk.kind==='pin'&&tk.exact&&buPinText(tk.exact)===tk.fin.trim())value={latitude:tk.exact.latitude,longitude:tk.exact.longitude};
  if(tk.kind==='phone')value='+1'+buDigits(tk.fin);if(tk.kind==='website'&&!buWeb(value))value='https://'+value;
  const r=await window.FeediaHosted.rpc('fd_task_save',{request:{id:d.id,version:d.version,answers:d.correction?.revision??null,value,no_credit:[...tk.bad]}}),[word]=tkWords[tk.kind];
  toast(`${tk.where}: ${r?.changed?`${word} changed`:`${word} kept`}.${tk.people.length?` ${tk.people.length-tk.bad.size} of ${buMany(tk.people.length,'customer')} got credit.`:''}`);if(tk===mine)tkGo(d.nav?.next||d.nav?.prev);
 }catch(e){mine.busy=false;mine.problem=e.message;sessionNote(e.message,true);if(tk===mine)tkDraw('data');}
}
async function tkOpen(id){
 const here=()=>decodeURIComponent(location.hash.slice(1))==='task/'+id,[d,k]=await Promise.all([brRpc('fd_task',{id,filters:buFilters()}),buKeyValue===undefined?window.FeediaHosted.rpc('fd_map_key',{request:{}}).catch(()=>null):{key:buKeyValue}]);if(!here())return;
 buKeyValue=k?.key||null;if(d.burp||d.old)return location.replace(d.burp?'#case/'+d.burp:'#ops/verification/'+d.id);
 buTakeKinds(d.kinds);tk={d,kind:d.kind,people:d.customers.map((c,i)=>({...c,letter:String.fromCharCode(65+i)})),bad:new Set(),set:false,mine:false,busy:false,problem:'',view:'map',drag:false,shut:d.state!=='Open',where:d.address||d.name};
 tk.groups=tkGroups();const top=tk.groups[0],need=d.correction?.need||2;tkPut(d.ours);
 if(!tk.shut&&top&&top.v!=null&&(top.who.length>1&&top.who.length>(tk.groups[1]?.who.length||0)||tk.groups.length===1&&tk.people.length>=need)){tkUse(top.ours?d.ours:top.v);tk.filled=true;}
 tk.stand=tkStand();const days=(d.guess||[]).map(i=>nice(tkDayNames[i])),t=tk,nav=d.nav||{},photos=tk.people.flatMap(c=>c.photos),step=(n,l)=>`<a class="br-btn small" ${n?`href="#${n.burp?'case':'task'}/${esc(n.id)}"`:'aria-disabled="true"'}>${l}</a>`;
 tk.guess=days.length&&d.ours?`Our ${tkList(days)} ${days.length>1?'are guesses':'is a guess'}. The brand’s list was collected around a holiday, so ${days.length>1?'those copy':'it copies'} a normal day.`:'';
 const who=d.correction?.channel==='BOSS'?'Changed by the owner':tk.people[0]?.raised?'Raised by Customer A':d.correction?.channel==='incrEdible'?'Raised by a customer':'Asked by ingestion';
 shell('Cases',`<div class="br bu tk" id="tk-one"><section class="br-card bu-top"><div class="bu-who">${d.priority?`<span class="bu-p ${esc(d.priority)}">${esc(nice(d.priority))}</span>`:'<span class="br-chip tk-task">Task</span>'}${d.status!=='active'?`<span class="br-chip ${esc(d.status)}">${esc(nice(d.status))}</span>`:''}<strong>${esc([d.name,d.address].filter(Boolean).join(', '))}</strong><span>${who}, ${tkDate(d.correction?.at||d.created_at)}</span><span class="bu-links">${photos.length?`<button type="button" class="br-btn" data-do="shot:">${photos.length===1?'1 customer photo':photos.length+' customer photos'}</button>`:''}<span class="tk-stat ${tk.stand[1]}">${esc(tk.stand[0])}</span></span></div><h2>${esc(tk.stand[2])}</h2><p>${esc(tk.stand[3])}</p></section>
 <div class="bu-cols"><section class="br-card tk-main" id="tk-table" aria-label="What we have beside what customers said"></section><div class="bu-side"><section class="br-card bu-decide" id="tk-decide" aria-label="Decide"></section>${tk.kind==='pin'?`<section class="br-card" aria-label="Map"><div class="bu-tabs"><button type="button" class="br-btn small" data-do="view:map">Map</button><button type="button" class="br-btn small" data-do="view:street">Street View</button><button type="button" class="br-btn small bu-move" id="tk-move" data-do="drag">Move the pin</button><button type="button" class="br-btn small" data-do="big">${tk.shut?'⤢ Bigger':'✎ Edit'}</button></div><div id="tk-map" class="tk-mapbox"></div><p class="bu-mapfoot" id="tk-map-foot"></p></section>`:''}<div class="tk-rest" id="tk-side"></div></div></div></div>`);
 document.querySelector('.topbar h1').innerHTML=`<a class="br-back" href="#Cases">← Cases</a><span class="br-name">${esc(buKindName(d.kind))}</span>${nav.total?`<span class="bu-place">${monNum(nav.n)} of ${monNum(nav.total)}</span><span class="bu-step">${step(nav.prev,'‹ Previous')}${step(nav.next,'Next ›')}</span>`:''}`;
 tkDraw();scrollTo(0,0);if(photos.length)photoLinks(photos).then(()=>{if(tk===t&&document.getElementById('tk-one'))tkDraw('data');});
 const root=document.getElementById('tk-one');
 root.oninput=e=>{if(e.target.id==='tk-fin'){tk.fin=e.target.value;tk.exact=null;tk.set=true;tk.problem='';monPut('tk-decide',tkDecide());}};
 root.onchange=e=>{
  if(e.target.id==='tk-fin'){const v=tkNow();if(tk.kind==='phone'&&buDigits(tk.fin).length===10)tk.fin=brTel(tk.fin);tkDraw(v&&tk.kind==='pin'?'pin':'data');return;}
  const m=e.target.id.match(/^tk-([oc])-(\d)-(\d)$/);if(!m)return;const day=tk.fin[+m[2]],v=e.target.value,j=+m[3];tk.set=true;tk.problem='';
  if(m[1]==='c')day.intervals[j]={...day.intervals[j],end:v};
  else if(v==='closed'||v==='')Object.assign(day,{isClosed:v?true:null,intervals:[]});else if(v==='all')Object.assign(day,{isClosed:false,intervals:[{start:'0000',end:'0000'}]});
  else{const was=day.intervals[j],our=tkWeek(d.ours)[+m[2]].intervals.find(i=>!hrsAll(i)),end=was&&!hrsAll(was)?was.end:our?.end,late=String((+v.slice(0,2)+12)%24).padStart(2,'0')+v.slice(2);day.isClosed=false;day.intervals=day.intervals.some(hrsAll)?[]:day.intervals;day.intervals[j]={start:v,end:end&&end!==v?end:late};}
  const at=day.intervals[j];if(at)at.endDayOffset=at.end<=at.start?1:0;tkDraw('data');};
 root.onclick=e=>{
  const b=e.target.closest('[data-do]');if(!b||b.disabled)return;const [act,a,i]=b.dataset.do.split(':'),cols=[d.ours,...tk.people.map(c=>c.value)];
  if(act==='record'){brFind={id:d.business,q:(d.address||d.name).split(',')[0]};return;}
  if(act==='cell'){if(tk.kind==='hours'){tk.fin[+i]=structuredClone(tkWeek(cols[+a])[+i]);tk.set=true;tk.problem='';}else tkUse(cols[+a]);tkDraw();}
  if(act==='use'){tkUse(cols[+a]);tk.drag=false;tkDraw();}
  if(act==='mine'){tk.set=true;tk.mine=true;if(tk.kind==='pin'&&buReadPin(tk.fin)){tk.drag=true;tk.view='map';}tkDraw();document.getElementById(tk.kind==='hours'?'tk-o-0-0':'tk-fin')?.focus();}
  if(act==='copy'){const m=tk.fin[0];tk.fin=tk.fin.map(x=>({...structuredClone(m),day:x.day}));tk.set=true;tk.problem='';tkDraw('data');}
  if(act==='split'){const x=tk.fin[+a],end=x.intervals[0].end,t=n=>String(n).padStart(2,'0')+'00',h=Math.min(22,(end<=x.intervals[0].start?20:+end.slice(0,2)+1));x.intervals.push({start:t(h),end:t(h+1),endDayOffset:0});tk.set=true;tkDraw('data');document.getElementById(`tk-o-${a}-1`)?.focus();}
  if(act==='drop'){tk.fin[+a].intervals.splice(+i,1);tk.set=true;tkDraw('data');document.getElementById(`tk-a-${a}`)?.focus();}
  if(act==='credit'){tkFlip(tk.people.find(c=>c.letter===a));tkDraw('data');}
  if(act==='shot')tkShots(a);if(act==='save')tkSave();if(act==='leave')tkGo(d.nav?.next);
  if(act==='view'){tk.view=a;tkMapDraw();}if(act==='drag'){tk.drag=!tk.drag;tk.view='map';tkMapDraw();}
  if(act==='big'){const pins=[...tkPins(),...d.lists.filter(l=>window.FeediaMaps.validPin(l)&&!(d.ours&&window.FeediaMaps.distance(l,d.ours)<1)).map((l,i)=>({pin:l,label:String(i+(d.ours?2:1)),color:buColors[(i+1)%8],title:buName(l.provider),look:buLookOnly(l)}))].map(p=>({...p,name:p.title})).filter(p=>p.title!=='On file');
   pinWindow({where:tk.where,was:d.ours||null,now:buReadPin(tk.fin)||d.ours||null,pins,color:'#111827',called:'black',use:tk.shut?null:p=>{tkUse(p);tk.drag=false;tk.view='map';tkDraw();}});}};
}

// Administration: the Google key for Street View -------------------------------------
const buAdministration=opsAdministration;
opsAdministration=async()=>{
 await buAdministration();const now=await window.FeediaHosted.rpc('fd_map_key',{request:{}}),box=document.createElement('section');box.className='panel';
 const draw=k=>{buKeyValue=k.key||null;box.innerHTML=`<h2>Google Street View key</h2><p>${k.key?`A key ending in <strong>${esc(k.key.slice(-4))}</strong> is saved${k.updated_at?' (added '+esc(brDay(k.updated_at))+')':''}. Street View shows on every burp.`:'Paste the Google key here and Street View will show on every burp.'}</p><form><label class="stack">${k.key?'Replace it with':'Google key'}<input name="key" type="password" autocomplete="off" spellcheck="false" required></label><button class="primary">Save key</button>${k.key?' <button type="button" data-remove>Remove key</button>':''}</form>`;
  const save=async key=>{try{draw(await window.FeediaHosted.rpc('fd_map_key',{request:{key}}));toast(key?'Google key saved.':'Google key removed.');}catch(e){toast(e.message,true);}};
  box.querySelector('form').onsubmit=e=>{e.preventDefault();save(e.target.elements.key.value.trim());};box.querySelector('[data-remove]')?.addEventListener('click',()=>{if(confirm('Remove the Google key? Street View will stop showing.'))save('');});};
 draw(now);const first=document.querySelector('.content .panel');first?first.before(box):document.querySelector('.content').append(box);
 const spend=document.createElement('section');spend.className='panel';box.before(spend);buSpendDraw(spend,await window.FeediaHosted.rpc('fd_ai_settings',{request:{}}));
};
// What AI has cost this month, and the most it may spend.
const buMoney=v=>'$'+(v>0&&v<0.1?v.toFixed(3):Number(v||0).toFixed(2));
function buSpendDraw(box,a){
 const has=a.limit!==null&&a.limit!==undefined;
 box.innerHTML=`<h2>AI spending</h2><p><strong>${buMoney(a.spent)}</strong> spent this month${has?` of a <strong>${buMoney(a.limit)}</strong> limit`:'. No limit is set here'}.${a.limit_reached?' The limit is used up, so paid AI is paused.':''}${a.problem?' '+esc(a.problem):''}</p>${a.by_use.length?`<table class="br-t bu-spend"><thead><tr><th scope="col">Used for</th><th scope="col">Model</th><th scope="col">Requests</th><th scope="col">Searches</th><th scope="col">Cost</th></tr></thead><tbody>${a.by_use.map(u=>`<tr><td>${esc(u.purpose)}</td><td>${esc(u.model)}</td><td>${monNum(u.calls)}</td><td>${monNum(u.searches||0)}</td><td>${buMoney(u.cost)}</td></tr>`).join('')}</tbody></table>`:''}<form><label class="stack">Monthly limit in dollars<input name="limit" inputmode="decimal" autocomplete="off" placeholder="No limit" value="${has?esc(String(a.limit)):''}"></label><p class="br-soft">Leave it blank for no limit. When it’s used up, AI review stops until next month or until you raise it. Each run and the schedule have their own limits too, under the AI button on Cases.</p><button class="primary">Save limit</button></form>`;
 box.querySelector('form').onsubmit=async e=>{e.preventDefault();try{const now=await window.FeediaHosted.rpc('fd_ai_settings',{request:{limit:e.target.elements.limit.value.replace(/[$,\s]/g,'')}});buSpendDraw(box,now);toast(now.limit===null||now.limit===undefined?'AI spending limit removed.':'AI spending limit saved.');}catch(err){toast(err.message,true);}};
}

/* The Overview page: how everything is doing, in one look. It reads fd_overview and changes nothing.
   Every number opens the page it came from, already filtered. */
const ovGo={},ovAt={part:'',n:0},ov={d:null,timer:0,busy:false,problem:'',at:0};
// Gives a button its place to go, numbered within its part of the page.
const ovTo=(fn,tip)=>{const k=`${ovAt.part}:${ovAt.n++}`;ovGo[k]=fn;return `type="button" data-do="${k}"${tip?` title="${esc(tip)}"`:''}`;};
const ovSum=o=>Object.values(o||{}).reduce((a,b)=>a+Number(b),0),ovMany=(n,one,many)=>monNum(n)+' '+(n===1?one:many||one+'s');
const ovShare=(n,of)=>brPct(n,of);
const ovHash=h=>()=>{location.hash=h;};
const ovCases=(f={},b={})=>()=>{filters={status:'ACTIVE',limit:50,offset:0,...f};Object.assign(buBoard,{kind:'',q:'',at:0,all:false,rows:[],sort:'priority',top:0,...b});location.hash='Cases';};
const ovPanel=()=>{if(user.role==='ADMIN'){buPanel.open=true;buPanel.tab='ans';buPanel.problem='';}ovCases()();};
const ovIngest=(key,item,tab)=>()=>{mon.want={key,item,tab};location.hash='Ingestion';};
const ovStores=(id,need)=>()=>{brNeed=need||'';location.hash='brand/'+encodeURIComponent(id);};
const ovBoard=(missing=null)=>()=>{Object.assign(board,{q:'',missing,sort:'businesses',dir:'desc'});location.hash='Brands';};
const ovLamp=c=>`<span class="ov-lamp ${c}"></span>`;
const ovLevels=[['CRITICAL','Critical'],['HIGH','High'],['MEDIUM','Medium'],['LOW','Low']];
const ovSay=s=>s.replace(/[-_]/g,' ').replace(/^./,c=>c.toUpperCase());

// What can't wait. Nothing else on the page is allowed to shout.
function ovNow(d){
 const out=[],s=d.system,crit=Object.values(d.burps).reduce((n,p)=>n+(p.CRITICAL||0),0),a=d.ai;
 if(s.heartbeat&&Date.parse(d.now)-Date.parse(s.heartbeat)>6e5)out.push(['Scheduled work has stopped','Nothing has run since '+monClock(s.heartbeat),ovHash('System Health')]);
 if(s.failing.length)out.push([ovMany(s.failing.length,'scheduled job is','scheduled jobs are')+' failing',s.failing.map(ovSay).join(', '),ovHash('System Health')]);
 if(s.connections>=s.most*.85)out.push(['The database is nearly full of connections',`${monNum(s.connections)} of ${monNum(s.most)} are in use`,ovHash('System Health')]);
 if(a.setting!=='off'&&a.problem)out.push(['The AI reviewer stopped',a.problem,ovHash('Administration')]);
 else if(a.setting!=='off'&&a.limit_reached)out.push(['The AI reviewer hit its limit',`${buMoney(a.spent)} of ${buMoney(a.limit)} is spent this month`,ovHash('Administration')]);
 if(crit)out.push([ovMany(crit,'critical burp'),'These come before everything else',ovCases({priority:'CRITICAL'})]);
 for(const r of d.ingestion.runs.filter(r=>r.state==='stuck'))out.push([r.name+' is stuck',(monReasons.find(m=>m[0].test(r.reason||''))||[])[2]||'It stopped at '+monStepName(r.step).toLowerCase(),ovIngest(r.key,null,'parked')]);
 if(d.reported.n&&user.role==='ADMIN')out.push([ovMany(d.reported.n,'report')+' from customers','The oldest came in '+monClock(d.reported.oldest),ovHash('Moderation')]);
 return out;
}
function ovStrip(d,now){
 const all=Object.entries(d.burps),n=p=>all.reduce((t,[,c])=>t+(c[p]||0),0),mine=all.filter(([k])=>!k.startsWith('task-')).reduce((t,[,c])=>t+(c.HIGH||0)+(c.MEDIUM||0),0);
 const high=all.some(([k,c])=>!k.startsWith('task-')&&c.HIGH),sub=ov.problem?'Couldn’t refresh, so this is from '+monClock(ov.at)+'.':now.length?'The rest can wait.':mine?`${monNum(mine)} ${high?'high and medium':'medium'} ${mine===1?'burp is':'burps are'} waiting for you or the AI.`:'Nothing is waiting for you.';
 return `<div class="ov-cell ov-main">${ovLamp(now.length?'r':'g')}<div><strong>${now.length?ovMany(now.length,'thing needs','things need')+' you now':'Nothing urgent'}</strong><span class="ov-sub">${esc(sub)}</span></div></div>
 <button ${ovTo(ovBoard(),'Open Brands')} class="ov-cell"><span class="ov-big">${monNum(d.stores)}</span><span class="ov-sub">active stores</span></button>
 <div class="ov-cell ov-lvs"><span class="ov-sub"><b>${monNum(all.reduce((t,[,c])=>t+ovSum(c),0))}</b> open burps</span><div>${ovLevels.map(([p,name])=>`<button ${ovTo(ovCases({priority:p}),n(p)?`Open Cases showing only ${name}`:'')} class="ov-lv ${n(p)?p:'z'}" ${n(p)?'':'disabled'}><b>${monNum(n(p))}</b>${name}</button>`).join('')}</div></div>`;
}
const ovAlerts=now=>now.map(([what,why,go])=>`<button ${ovTo(go)}><span><strong>${esc(what)}</strong><span class="ov-soft">${esc(why)}</span></span><span class="ov-go" aria-hidden="true">›</span></button>`).join('');
function ovBusiness(d){
 const s=d.system,v=d.services,a=d.ai,full=s.connections/s.most,wait='Not connected yet',health=ovHash('System Health'),admin=user.role==='ADMIN'?ovHash('Administration'):null;
 const row=([name,val,tone,go,tip])=>go?`<button ${ovTo(go,tip)} class="ov-line"><span>${name}</span><span class="ov-v ${tone||''}">${esc(val)}</span></button>`:`<div class="ov-line" ${tip?`title="${esc(tip)}"`:''}><span>${name}</span><span class="ov-v ${tone||''}">${esc(val)}</span></div>`;
 const card=(name,lamp,go,rows)=>`<div class="ov-card${lamp?'':' wip'}">${go?`<button ${ovTo(go,'Open '+(name==='People'?'Users':'System Health'))} class="ov-head">`:'<div class="ov-head">'}${ovLamp(lamp||'n')}<h2>${name}</h2>${lamp?'':'<span class="ov-tag">To connect</span>'}${go?'</button>':'</div>'}${rows.map(row).join('')}</div>`;
 const off=names=>names.map(n=>[n,'–','',null,wait]),ai=a.setting!=='off'&&a.problem,census=v.census;
 return card('App','',null,off(['Status','Sessions without a crash','Version live','Store review']))
  +card('People','',user.role==='ADMIN'?ovHash('Users'):null,off(['Active today','New this week','Sign-in problems','Deletion requests']))
  +card('Money','',null,off(['Ad revenue today','Costs this month','OpenAI credit','Next renewal']))
  +card('Supabase',s.failing.length||full>=.85?'r':s.failed_jobs||full>=.7?'a':'g',health,[['Timeouts today','To connect','q',null,'Supabase keeps these in its logs, which this page can’t read yet'],
    ['Failed jobs today',monNum(s.failed_jobs),s.failing.length?'r':s.failed_jobs?'a':'',health,s.failed_jobs&&!s.failing.length?'They worked again on a later try':''],['Connections',`${monNum(s.connections)} of ${monNum(s.most)}`,full>=.85?'r':full>=.7?'a':'',health],['Size',(s.size/1e9).toFixed(1)+' GB','',health]])
  +card('Outside services',ai?'r':census&&!census.ok?'a':'g',health,[['OpenAI',ai?'Refusing calls':a.used?'OK':'Not used yet',ai?'r':'',admin,a.problem||''],['Census',!census?'No recent calls':census.ok?'OK':'Last call failed',census&&!census.ok?'a':'',health],
    ['Google Maps',v.maps?'Key saved':'No key yet','',admin],['Apple push','Not used yet','',null]]);
}
function ovBurps(d){
 buTakeKinds(d.kinds);const more=k=>k.startsWith('task-')&&d.asked?.[buBase(k)]||0,all=k=>ovSum(d.burps[k])+more(k),rows=buParts.map(p=>buKindRows([...Object.keys(d.burps),...Object.keys(d.asked||{})]).map(([k])=>[p+k,d.burps[p+k]||{}]).filter(([k])=>all(k))),most=Math.max(1,...rows.flat().map(([,c])=>ovSum(c)));
 const total=ovSum(Object.fromEntries(rows.flat().map(([k,c])=>[k,ovSum(c)]))),lv=p=>rows.flat().some(([,c])=>c[p]);
 const part=(name,say,list)=>list.length?`<div class="ov-band"><strong>${name}</strong><span class="ov-soft">${say}</span><b>${monNum(list.reduce((t,[k])=>t+all(k),0))}</b></div>`+list.map(([k,c])=>`<button ${ovTo(ovCases({},{kind:k}),ovLevels.filter(([p])=>c[p]).map(([p,n])=>monNum(c[p])+' '+n.toLowerCase()+(k.startsWith('task-')?' burps':'')).concat(more(k)?ovMany(more(k),'task')+' with no burp':[]).join(', '))} class="ov-q"><strong>${esc(buKindName(buBase(k)))}</strong><span class="ov-bar">${ovLevels.filter(([p])=>c[p]).map(([p])=>`<i class="${p}" style="width:${Math.max(.8,c[p]/most*100)}%"></i>`).join('')}</span><span class="ov-n">${monNum(all(k))}</span></button>`).join(''):'';
 return `<button ${ovTo(ovCases())} class="ov-head">${ovLamp(lv('CRITICAL')?'r':lv('HIGH')||lv('MEDIUM')?'a':'g')}<h2>Cases</h2><span class="ov-soft">${ovMany(total,'open burp')}, ${monNum(d.settled)} settled today${d.stores?`, ${monNum(Math.round(total/d.stores*100))} per 100 stores`:''}</span><span class="ov-to">Open Cases</span></button>
 ${part('Burps','Only you or the AI can settle these',rows[0])}${part('Verification tasks','Customers are being asked these',rows[1])}${rows.flat().length?'':'<p class="ov-none">No open burps.</p>'}`;
}
const ovRow=(name,val,go,tip)=>`<button ${ovTo(go,tip)} class="ov-line"><span>${name}</span><span class="ov-v">${esc(val)}</span></button>`;
function ovIngestion(d){
 const g=d.ingestion,is=s=>g.runs.filter(r=>r.state===s),run=is('running'),held=is('paused'),stuck=is('stuck'),names=a=>a.length===1?a[0].name:ovMany(a.length,'brand');
 return `<button ${ovTo(ovHash('Ingestion'))} class="ov-head">${ovLamp(stuck.length?'r':held.length||!g.enabled?'a':'g')}<h2>Ingestion</h2>${g.offline?'<span class="ov-tag test">Test mode</span>':''}<span class="ov-to">Open Ingestion</span></button>`
  +ovRow('Running now',run.length?names(run):held.length?names(held)+', paused':g.enabled?`Nothing, queue is ${g.on?'on':'off'}`:'Nothing, all paused',run[0]||held[0]?ovIngest((run[0]||held[0]).key):ovHash('Ingestion'))
  +ovRow('Stuck',names(stuck.length===1?stuck:Array(stuck.length)),ovIngest(stuck.length===1?stuck[0].key:null,null,'parked'))
  +ovRow('Up next',g.next?g.next.name+(g.next.size?', about '+monNum(g.next.size):''):'The queue is empty',g.next?ovIngest(g.next.key,ovQueued({...g.next,position:1}),'queue'):ovHash('Ingestion'));
}
const ovQueued=b=>({brand_key:b.key,name:b.name,estimated_locations:b.size,position:b.position});
function ovAi(d){
 const a=d.ai,on=a.setting!=='off',stop=on&&(a.problem||a.limit_reached);
 return `<button ${ovTo(ovPanel)} class="ov-head">${ovLamp(stop?'r':on?'g':'n')}<h2>AI reviewer</h2><span class="ov-tag${stop?' red':on?' run':''}">${stop?a.problem?'Stopped, has a problem':'Stopped, limit used':nice(a.setting)}</span><span class="ov-to">Open its panel</span></button>`
  +ovRow('Pending',monNum(a.pending),ovCases({ai:'PENDING'}))+ovRow('Reviewed, needs you',monNum(a.reviewed),ovCases({ai:'REVIEWED'}))
  +ovRow('Spent this month',a.limit===null?buMoney(a.spent)+', no limit set':`${buMoney(a.spent)} of ${buMoney(a.limit)}`,user.role==='ADMIN'?ovHash('Administration'):ovPanel);
}
// Squarified treemap: boxes in proportion to size, kept as close to square as they fit.
function ovSquares(items,W,H){
 const total=items.reduce((a,b)=>a+b.size,0),out=[];let x=0,y=0,w=W,h=H,rest=items.filter(i=>i.size>0).map(i=>[i,i.size*W*H/total]);
 const sum=row=>row.reduce((a,b)=>a+b[1],0),worst=(row,side)=>{const s=sum(row);return Math.max(...row.map(([,v])=>Math.max(side*side*v/(s*s),s*s/(side*side*v))));};
 while(rest.length){
  const side=Math.min(w,h),row=[rest[0]];let i=1;while(i<rest.length&&worst([...row,rest[i]],side)<=worst(row,side))row.push(rest[i++]);
  const s=sum(row),thick=s/side,wide=w>=h;let at=0;
  for(const [item,v] of row){const len=v/thick;out.push(wide?[item,x,y+at,thick,len]:[item,x+at,y,len,thick]);at+=len;}
  if(wide){x+=thick;w-=thick;}else{y+=thick;h-=thick;}rest=rest.slice(row.length);
 }
 return out;
}
const ovTall=330;
function ovBoxes(d,wide){
 const items=[...d.brands.items];if(d.brands.rest.n)items.push({more:d.brands.rest.n,name:ovMany(d.brands.rest.n,'more brand'),size:Math.min(d.brands.rest.size,items.reduce((a,b)=>a+b.size,0)*.25)});
 return ovSquares(items,wide,ovTall).map(([b,x,y,w,h])=>{
  const on=b.state==='running'||b.state==='paused',stuck=b.state==='stuck',step=on||stuck?monStepName(b.step):'',i=on?Math.max(0,monSteps.findIndex(s=>s[0]===(b.step==='waiting'?'grouping':b.step))):0,done=Math.round(i/monSteps.length*100);
  const word=Math.max(...b.name.split(/[ -]/).map(x=>x.length)),big=w>95&&h>80&&word*10<w-28,thin=w<58&&h>w*1.3,tip=b.more?`${b.name}, about ${monNum(d.brands.rest.size)} stores`:b.name+': '+[stuck&&'stuck at '+step.toLowerCase(),on&&(b.state==='paused'?'paused at ':'loading, ')+step.toLowerCase(),b.open?`${ovMany(b.open,'active store')}, ${ovMany(b.burps||0,'burp')}`:`about ${monNum(b.size)} stores`].filter(Boolean).join(', ');
  const say=stuck?'Stuck: '+step:on?(b.state==='paused'?'Paused: ':'Loading: ')+step:b.open?monNum(b.open)+(w>95?` open, ${ovMany(b.burps||0,'burp')}`:''):!b.more&&w>68&&h>60?monNum(b.size):'';
  const go=b.more?ovBoard():stuck||on?ovIngest(b.key,null,stuck?'parked':'queue'):b.open?ovStores(b.id):ovIngest(b.key,ovQueued(b),'queue');
  return `<button ${ovTo(go,tip)} class="ov-t${stuck?' bad':on?' go':b.open?' in':''}${big?' big':thin?' thin':''}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${Math.max(4,w-4).toFixed(1)}px;height:${Math.max(4,h-4).toFixed(1)}px${on?`;background:linear-gradient(90deg,#cfeedb ${done}%,#f4fbf6 ${done}%)`:''}"><strong>${esc(b.name)}</strong>${say?`<span>${esc(say)}</span>`:''}</button>`;
 }).join('');
}
function ovBrands(d,wide){
 const b=d.brands,stuck=b.items.some(i=>i.state==='stuck'),h=d.has,w=d.lacks||{};
 const facts=[['Pin','pin',ovStores,''],['Phone','phone',ovStores,'phone'],['Website','website',ovStores,'web'],['Hours','hours',ovStores,'hours'],['Menu','menu'],['Nutrition','nutrition']];
 const has=facts.map(([name,k,go,need])=>{const p=ovShare(h[k],d.stores),id=w[k]?.id,food=!go,open=d.stores>h[k]&&(food||id);
  const tip=food?`Open the brands with no ${name.toLowerCase()}`:open?`Open the ${w[k].name} stores${need?' with no '+name.toLowerCase():''}`:'';
  return `<button ${ovTo(food?ovBoard(k==='menu'?5:6):id?go(id,need):ovBoard(),tip)} class="ov-has" ${open?'':'disabled'}><span>${name}</span><span class="ov-tr"><i style="width:${p}%;background:${p>=95?'#25b567':p>=50?'#eeb03b':'#e04a45'}"></i></span><span class="ov-p">${d.stores?p+'%':'–'}</span></button>`;}).join('');
 return `<button ${ovTo(ovBoard())} class="ov-head">${ovLamp(stuck?'r':b.loaded>=b.all?'g':'a')}<h2>Brands</h2><span class="ov-soft">${monNum(b.loaded)} of ${monNum(b.all)} loaded${b.expected?`, about ${ovShare(d.stores,b.expected)}% of the stores we expect`:''}</span><span class="ov-to">Open Brands</span></button>
 <div class="ov-split"><div class="ov-map"><div class="ov-box" id="ov-box" style="height:${ovTall}px">${wide&&b.items.length?ovBoxes(d,wide):b.items.length?'':'<p class="ov-none">No brands yet.</p>'}</div>
 <div class="ov-soft ov-keys"><span>Each box is a brand, sized by how many stores we expect.</span><span><i class="in"></i> Loaded</span><span><i class="go"></i> Loading</span><span><i></i> Waiting</span><span><i class="bad"></i> Stuck</span></div></div>
 <div class="ov-right"><div class="ov-lead"><strong>What the active stores have</strong><div class="ov-soft">Click one to see what’s missing it.</div></div>${has}</div></div>`;
}
function ovOthers(d){
 const admin=user.role==='ADMIN',page=(name,lamp,go,rows,tip)=>`<button ${ovTo(go,tip||'Open '+name)} class="ov-pg${lamp?'':' wip'}"><span class="ov-top">${ovLamp(lamp||'n')}${name}${lamp?'':'<span class="ov-tag">To build</span>'}</span>${rows.map(([n,v])=>`<span class="ov-m"><span>${n}</span><b>${v}</b></span>`).join('')}</button>`;
 const t=d.tasks,k=d.answers;
 return page('Verification tasks',t.answered?'a':'g',ovCases({},t.kind?{kind:'task-'+t.kind}:{}),[['Questions out',monNum(t.out)],['Answers to review',monNum(t.answered)]],t.answered?'Open the tasks with answers':'Open the tasks in Cases')
  +(admin?page('Moderation','',ovHash('Moderation'),[['Reported',monNum(d.reported.n)],['Photos to check','–']])+page('BOSS','',ovHash('BOSS'),[['Owner claims',monNum(d.claims)],['Change requests',monNum(d.requests)]])
  +page('Credibility','',ovHash('Credibility'),[['Answers this week',monNum(k.week)],['Matched ours',k.judged?ovShare(k.right,k.judged)+'%':'–']]):'');
}
function ovDraw(){
 const root=document.getElementById('ov-page');if(!root)return;
 const d=ov.d;monPut('ov-problem',ov.problem&&!d?`<p>The overview couldn’t load. ${esc(ov.problem)}</p><button type="button" class="br-btn" data-do="ov-again">Try again</button>`:'');
 root.classList.toggle('ready',!!d);if(!d)return monPut('ov-strip',`<div class="ov-cell ov-main">${ovLamp('n')}<div><strong>${ov.problem?'No answer':'Loading…'}</strong></div></div>`);
 const now=ovNow(d),part=(id,make)=>{Object.assign(ovAt,{part:id,n:0});monPut(id,make());};
 part('ov-strip',()=>ovStrip(d,now));part('ov-now',()=>ovAlerts(now));part('ov-biz',()=>ovBusiness(d));part('ov-cases',()=>ovBurps(d));part('ov-ing',()=>ovIngestion(d));part('ov-ai',()=>ovAi(d));part('ov-pages',()=>ovOthers(d));
 // Twice, because the boxes need the real width, and the width isn't known until the box is there.
 for(let i=0;i<2;i++)part('ov-brands',()=>ovBrands(d,document.getElementById('ov-box')?.clientWidth||0));
 // A number that doesn't fit its box is left out. Pointing at the box still shows it.
 for(const t of document.querySelectorAll('.ov-t')){const n=t.querySelector('span');if(n&&(t.scrollHeight>t.clientHeight+1||t.scrollWidth>t.clientWidth+1))n.remove();}
}
async function ovLoad(){
 if(ov.busy)return;ov.busy=true;const midnight=new Date();midnight.setHours(0,0,0,0);
 try{ov.d=await brRpc('fd_overview',{since:midnight.toISOString()});ov.at=Date.now();ov.problem='';}catch(e){ov.problem=e.message||'Try again in a minute.';}finally{ov.busy=false;}
 ovDraw();
}
overview=async()=>{
 shell('Overview',`<div class="ov" id="ov-page"><div id="ov-problem" role="alert"></div><section class="ov-strip" id="ov-strip" aria-label="Right now" aria-live="polite"></section><section class="ov-now" id="ov-now" aria-label="Needs you now"></section><section class="ov-biz" id="ov-biz" aria-label="The business"></section>
 <div class="ov-two"><section class="ov-card" id="ov-cases" aria-label="Cases"></section><div class="ov-side"><section class="ov-card" id="ov-ing" aria-label="Ingestion"></section><section class="ov-card" id="ov-ai" aria-label="AI reviewer"></section></div></div>
 <section class="ov-card ov-brands" id="ov-brands" aria-label="Brands"></section><h2 class="ov-else">Everything else</h2><section class="ov-pages" id="ov-pages" aria-label="Everything else"></section></div>`);
 document.getElementById('ov-page').onclick=e=>{const b=e.target.closest('[data-do]');if(!b||b.disabled)return;if(b.dataset.do==='ov-again'){b.disabled=true;return ovLoad();}ovGo[b.dataset.do]?.();};
 ovDraw();
 // Kept current while it is on screen, and left alone while it is not.
 clearInterval(ov.timer);ov.timer=setInterval(()=>{if(!document.getElementById('ov-page'))return clearInterval(ov.timer);if(!document.hidden)ovLoad();},60000);
 await ovLoad();
};
{let wait;window.addEventListener('resize',()=>{clearTimeout(wait);wait=setTimeout(ovDraw,120);});}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&document.getElementById('ov-page')&&Date.now()-ov.at>3e4)ovLoad();});
