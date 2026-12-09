(() => {
  const escape=TeacherActivities.escape;
  const id=Number(new URLSearchParams(location.search).get('activity')||2);
  const activity=TeacherActivities.all().find(a=>a.id===id);
  const content=document.querySelector('#teacher-evaluation-content');
  const submit=document.querySelector('#teacher-submit');
  const error=document.querySelector('#teacher-evaluation-error');
  if(!activity){content.innerHTML='<div class="mini-empty">活动不存在，请返回活动列表</div>';submit.textContent='返回活动';submit.onclick=()=>location.href='teacher-miniapp.html';return;}
  const camps=SchoolEvaluation.campsForActivity(activity);
  const organizations=SchoolEvaluation.organizationsForActivity(activity);
  const separate=organizations.length>1;
  const options=['非常满意','满意','不满意'];
  const labels=['教师评价活动','教师评价活动2','教师评价活动23'];
  const shared=structuredClone(activity.evaluation?.shared||{answers:['','',''],activityComment:'',courseScore:0,courseComment:''});
  const drafts={};
  let selectedCamp=(camps.find(camp=>!activity.evaluation?.organizations?.[camp.organizationId])||camps[0]).id;
  const organizationId=()=>camps.find(camp=>camp.id===selectedCamp).organizationId;
  const organizationDraft=()=>drafts[organizationId()] ||= structuredClone(activity.evaluation?.organizations?.[organizationId()]||{score:0,comment:''});
  const sharedLocked=()=>Boolean(activity.evaluation?.shared);
  const organizationLocked=()=>Boolean(activity.evaluation?.organizations?.[organizationId()]);
  const stars=(group,score,locked)=>`<div class="mini-stars" role="group" aria-label="${group==='course'?'教师评价课程':'教师评价机构'}">${[1,2,3,4,5].map(value=>`<button class="mini-star${value<=score?' filled':''}" data-rating="${group}" data-value="${value}" type="button" aria-label="${value}星" aria-pressed="${value===score}"${locked?' disabled':''}>★</button>`).join('')}</div>`;
  const comment=(group,value,locked)=>`<label class="mini-comment"><span>评语</span><div class="mini-textarea"><textarea data-comment="${group}" aria-label="${group==='activity'?'活动':group==='course'?'课程':'机构'}评语" placeholder="请填写评语（选填）" maxlength="140"${locked?' readonly':''}>${escape(value)}</textarea><span class="mini-counter"><span data-count="${group}">${value.length}</span>/140</span></div></label>`;
  function refreshSubmit(){
    const locked=organizationLocked();
    document.querySelector('.mini-submit-bar').hidden=SchoolEvaluation.isComplete(activity);
    submit.textContent='保存评价';
    submit.disabled=locked||shared.answers.some(value=>!options.includes(value))||!shared.courseScore||!organizationDraft().score;
  }
  function renderOrganization(){
    const organization=organizations.find(org=>org.id===organizationId());
    const draft=organizationDraft(),locked=organizationLocked();
    content.querySelector('#mini-organization-content').innerHTML=`<div class="mini-org-name"><span>机构名称：<strong>${escape(organization.name)}</strong></span>${locked?'<small>已评价</small>':''}</div>${!separate&&camps.length>1?'<p class="mini-note">多个营期由同一机构服务，仅需评价一次。</p>':''}<div class="mini-indicator"><span class="mini-indicator-label">教师评价机构</span>${stars('organization',draft.score,locked)}</div>${comment('organization',draft.comment,locked)}`;
    refreshSubmit();
  }
  function render(){
    const complete=SchoolEvaluation.isComplete(activity);
    document.querySelector('#native-title').textContent=complete?'查看评价':'评价活动';
    document.querySelector('#evaluation-page-title').textContent=complete?'查看评价':'评价活动';
    content.innerHTML=`<section class="mini-evaluation-card"><h2>评价活动</h2>${labels.map((label,index)=>`<div class="mini-indicator"><span class="mini-indicator-label">${label}</span><div class="mini-choices" role="group" aria-label="${label}">${options.map(option=>`<button class="mini-choice${shared.answers[index]===option?' selected':''}" data-choice="${option}" data-indicator="${index}" aria-pressed="${shared.answers[index]===option}" type="button"${sharedLocked()?' disabled':''}>${option}</button>`).join('')}</div></div>`).join('')}${comment('activity',shared.activityComment,sharedLocked())}</section><section class="mini-evaluation-card"><h2>评价课程</h2><div class="mini-indicator"><span class="mini-indicator-label">教师评价课程</span>${stars('course',shared.courseScore,sharedLocked())}</div>${comment('course',shared.courseComment,sharedLocked())}</section><section class="mini-evaluation-card" id="mini-organization-section"><h2>评价机构</h2>${separate?`<div class="mini-camps" role="group" aria-label="评价营期">${camps.map(camp=>`<button class="mini-camp${camp.id===selectedCamp?' selected':''}" data-camp="${camp.id}" aria-pressed="${camp.id===selectedCamp}" type="button"><span>${camp.name}</span><small class="${activity.evaluation?.organizations?.[camp.organizationId]?'done':''}">${activity.evaluation?.organizations?.[camp.organizationId]?'已评价':'待评价'}</small></button>`).join('')}</div><p class="mini-note">切换营期，分别评价对应机构。</p>`:''}<div id="mini-organization-content"></div></section>`;
    renderOrganization();
  }
  content.onclick=e=>{
    const camp=e.target.closest('[data-camp]');
    if(camp&&camps.some(c=>c.id===camp.dataset.camp)){
      selectedCamp=camp.dataset.camp;
      content.querySelectorAll('[data-camp]').forEach(button=>{const active=button.dataset.camp===selectedCamp;button.classList.toggle('selected',active);button.setAttribute('aria-pressed',String(active));});
      renderOrganization();error.textContent='';return;
    }
    const choice=e.target.closest('[data-choice]');
    if(choice&&!sharedLocked()){
      shared.answers[Number(choice.dataset.indicator)]=choice.dataset.choice;
      content.querySelectorAll(`[data-indicator="${choice.dataset.indicator}"]`).forEach(button=>{button.classList.toggle('selected',button===choice);button.setAttribute('aria-pressed',String(button===choice));});
    }
    const star=e.target.closest('[data-rating]');
    if(star&&!star.disabled){
      const group=star.dataset.rating,value=Number(star.dataset.value);
      if(group==='course'&&!sharedLocked())shared.courseScore=value;
      else if(group==='organization'&&!organizationLocked())organizationDraft().score=value;
      content.querySelectorAll(`[data-rating="${group}"]`).forEach(button=>{button.classList.toggle('filled',Number(button.dataset.value)<=value);button.setAttribute('aria-pressed',String(Number(button.dataset.value)===value));});
    }
    refreshSubmit();
  };
  content.oninput=e=>{
    const input=e.target.closest('[data-comment]');if(!input||input.readOnly)return;
    const group=input.dataset.comment,value=input.value.slice(0,140);
    if(group==='activity'&&!sharedLocked())shared.activityComment=value;
    else if(group==='course'&&!sharedLocked())shared.courseComment=value;
    else if(group==='organization'&&!organizationLocked())organizationDraft().comment=value;
    content.querySelector(`[data-count="${group}"]`).textContent=String(value.length);
  };
  submit.onclick=()=>{
    if(SchoolEvaluation.isComplete(activity)||organizationLocked())return;
    refreshSubmit();if(submit.disabled)return;
    const evaluation={shared:structuredClone(activity.evaluation?.shared||shared),organizations:{...activity.evaluation?.organizations,[organizationId()]:structuredClone(organizationDraft())}};
    if(!TeacherActivities.save(activity,evaluation)){error.style.color='#df5c4c';error.textContent='保存失败，请检查浏览器存储后重试。';return;}
    const next=camps.find(camp=>!activity.evaluation.organizations[camp.organizationId]);
    if(next)selectedCamp=next.id;
    render();
    error.style.color='#16ac66';error.textContent=next?'当前机构评价已保存，可继续评价，也可下次进入后继续。':'评价已保存';
    content.querySelector('#mini-organization-section').scrollIntoView({block:'start',behavior:'smooth'});
  };
  render();
})();
