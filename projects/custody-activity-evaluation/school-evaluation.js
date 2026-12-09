(() => {
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const options = ['非常满意', '满意', '不满意'];
  const labels = ['教师评价活动', '教师评价活动2', '教师评价活动23'];
  const storageKey = 'school-activity-evaluations-v1';
  function campsForActivity(activity) {
    const multiple = activity.name.includes('多个营期');
    const different = activity.name.includes('不同机构');
    return Array.from({length: multiple ? 3 : 1}, (_, index) => ({
      id: `camp-${index + 1}`, name: `第${['一','二','三'][index]}期`,
      organizationId: different ? `organization-${index + 1}` : 'organization-1',
      organizationName: different ? ['启航研学机构','知行教育机构','向阳实践教育机构'][index] : activity.name.includes('基地') ? '青少年素质教育基地' : '启航研学机构'
    }));
  }
  const organizationsForActivity = activity => [...new Map(campsForActivity(activity).map(camp => [camp.organizationId, {id:camp.organizationId, name:camp.organizationName}])).values()];
  function load(activity, seed) {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || '{}')[activity.id];
      if (stored?.shared && stored?.organizations) return stored;
    } catch {}
    if (!seed) return null;
    return {
      shared: {answers:['非常满意','满意','非常满意'],activityComment:'活动安排合理，学生参与积极，整体体验良好。',courseScore:4,courseComment:'课程内容丰富，教师讲解细致。'},
      organizations: Object.fromEntries(organizationsForActivity(activity).map(org => [org.id, {score:4,comment:'机构服务规范，活动组织有序，教师指导认真。'}]))
    };
  }
  const isComplete = activity => Boolean(activity.evaluation?.shared && organizationsForActivity(activity).every(org => activity.evaluation.organizations?.[org.id]));
  function persist(activity) {
    try {
      let stored;
      try { stored = JSON.parse(localStorage.getItem(storageKey) || '{}'); } catch { stored = {}; }
      if (!stored || typeof stored !== 'object' || Array.isArray(stored)) stored = {};
      stored[activity.id] = activity.evaluation;
      localStorage.setItem(storageKey, JSON.stringify(stored));
    } catch {}
  }
  function open(activity, onSave, pendingDrafts = {}) {
    const dialog = document.querySelector('#school-dialog');
    const body = document.querySelector('#school-dialog-body');
    const foot = document.querySelector('#school-dialog-foot');
    const camps = campsForActivity(activity);
    const organizations = organizationsForActivity(activity);
    const separate = organizations.length > 1;
    const saved = activity.evaluation;
    const shared = saved?.shared ? structuredClone(saved.shared) : {answers:['','',''],activityComment:'',courseScore:0,courseComment:''};
    const drafts = pendingDrafts;
    let selectedCamp = separate ? (camps.find(camp => !saved?.organizations?.[camp.organizationId]) || camps[0]).id : '';
    const sharedLocked = Boolean(saved?.shared);
    const currentOrganization = () => separate ? camps.find(camp => camp.id === selectedCamp)?.organizationId : organizations[0].id;
    const orgDraft = id => drafts[id] ||= structuredClone(activity.evaluation?.organizations?.[id] || {score:0,comment:''});
    const help = text => `<span class="evaluation-help" title="${text}" aria-label="${text}">?</span>`;
    const stars = (group, score, locked) => `<div class="evaluation-stars" role="group" aria-label="${group==='course'?'教师评价课程':'教师评价机构'}">${[1,2,3,4,5].map(n => `<button type="button" class="evaluation-star${n<=score?' filled':''}" data-rating="${group}" data-value="${n}" aria-label="${n}星" aria-pressed="${n===score}"${locked?' disabled':''}>★</button>`).join('')}</div>`;
    const comment = (group, value, locked) => `<label class="evaluation-comment"><span>其他意见和建议</span><div class="evaluation-textarea"><textarea data-comment="${group}" aria-label="${group==='activity'?'活动':group==='course'?'课程':'机构'}其他意见和建议" placeholder="请填写意见和建议(选填)" maxlength="140"${locked?' readonly':''}>${escape(value)}</textarea><span class="word-count"><span data-count="${group}">${value.length}</span> / 140</span></div></label>`;
    function renderOrganization() {
      const id = currentOrganization();
      const container = body.querySelector('#organization-evaluation');
      if (!id) {
        container.innerHTML = '<div class="evaluation-camp-empty">请先选择要评价的营期，再评价对应机构</div>';
        refreshSave(); return;
      }
      const org = organizations.find(org => org.id===id);
      const locked = Boolean(activity.evaluation?.organizations?.[id]);
      const draft = orgDraft(id);
      container.innerHTML = `<div class="organization-context"><span>机构名称：<strong>${escape(org.name)}</strong></span>${locked?'<span class="evaluation-done">已评价</span>':''}</div>${!separate && camps.length>1?`<p class="evaluation-note">${camps.map(c=>c.name).join('、')}由同一机构服务，仅需评价一次。</p>`:''}<div class="evaluation-indicator"><div class="indicator-label">教师评价机构${help('请选择1至5星，5星为最高评价')}</div>${stars('organization',draft.score,locked)}</div>${comment('organization',draft.comment,locked)}`;
      refreshSave();
    }
    function refreshSave() {
      const id = currentOrganization();
      const complete = isComplete(activity);
      const button = foot.querySelector('#save-school-evaluation');
      button.disabled = !id;
      button.textContent = complete ? '关闭' : '保存评价';
      const cancel = foot.querySelector('[data-close]');
      if (cancel) cancel.style.display = complete ? 'none' : '';
    }
    dialog.classList.add('school-evaluation-dialog');
    document.querySelector('#school-dialog-title').textContent = isComplete(activity) ? '查看评价' : '评价活动';
    body.innerHTML = `<section class="evaluation-section"><h3>评价活动</h3>${labels.map((label,i)=>`<div class="evaluation-indicator"><div class="indicator-label">${label}${help('请根据实际活动体验选择满意程度')}</div><div class="evaluation-choices" role="group" aria-label="${label}">${options.map(option=>`<button type="button" class="evaluation-choice${shared.answers[i]===option?' selected':''}" data-indicator="${i}" data-choice="${option}" aria-pressed="${shared.answers[i]===option}"${sharedLocked?' disabled':''}>${option}</button>`).join('')}</div></div>`).join('')}${comment('activity',shared.activityComment,sharedLocked)}</section><section class="evaluation-section"><h3>评价课程</h3><div class="evaluation-indicator"><div class="indicator-label">教师评价课程${help('请选择1至5星，5星为最高评价')}</div>${stars('course',shared.courseScore,sharedLocked)}</div>${comment('course',shared.courseComment,sharedLocked)}</section><section class="evaluation-section"><h3>评价机构</h3>${separate?`<div class="evaluation-camp-tabs" role="group" aria-label="评价营期">${camps.map(camp=>`<button type="button" class="evaluation-camp-tab${camp.id===selectedCamp?' selected':''}" data-camp="${camp.id}" aria-pressed="${camp.id===selectedCamp}"><span>${escape(camp.name)}</span><span class="camp-evaluation-state${saved?.organizations?.[camp.organizationId]?' done':''}">${saved?.organizations?.[camp.organizationId]?'已评价':'待评价'}</span></button>`).join('')}</div><p class="evaluation-note">点击营期切换对应机构，分别填写评价。</p>`:''}<div id="organization-evaluation"></div></section><p class="evaluation-error" id="evaluation-error" role="alert"></p>`;
    foot.innerHTML = (isComplete(activity) ? '' : '<button class="btn" data-close>取 消</button>') + '<button class="btn primary" id="save-school-evaluation">保存评价</button>';
    body.onclick = e => {
      const campButton = e.target.closest('[data-camp]');
      if (campButton && camps.some(camp => camp.id === campButton.dataset.camp)) {
        selectedCamp = campButton.dataset.camp;
        body.querySelectorAll('[data-camp]').forEach(button => {
          const selected = button.dataset.camp === selectedCamp;
          button.classList.toggle('selected', selected);
          button.setAttribute('aria-pressed', String(selected));
        });
        renderOrganization();
        body.querySelector('#evaluation-error').textContent = '';
        return;
      }
      const choice = e.target.closest('[data-choice]');
      if (choice && !sharedLocked) {
        shared.answers[Number(choice.dataset.indicator)] = choice.dataset.choice;
        body.querySelectorAll(`[data-indicator="${choice.dataset.indicator}"]`).forEach(button=>{const selected=button===choice;button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));});
      }
      const star = e.target.closest('[data-rating]');
      if (star && !star.disabled) {
        const group=star.dataset.rating, score=Number(star.dataset.value);
        if(group==='course'&&!sharedLocked) shared.courseScore=score;
        else if(group==='organization'&&currentOrganization()&&!activity.evaluation?.organizations?.[currentOrganization()]) orgDraft(currentOrganization()).score=score;
        body.querySelectorAll(`[data-rating="${group}"]`).forEach(button=>{button.classList.toggle('filled',Number(button.dataset.value)<=score);button.setAttribute('aria-pressed',String(Number(button.dataset.value)===score));});
      }
    };
    body.oninput = e => {
      const textarea = e.target.closest('[data-comment]');
      if (!textarea || textarea.readOnly) return;
      const group=textarea.dataset.comment, value=textarea.value.slice(0,140);
      if(group==='activity') shared.activityComment=value;
      else if(group==='course') shared.courseComment=value;
      else if(currentOrganization()) orgDraft(currentOrganization()).comment=value;
      body.querySelector(`[data-count="${group}"]`).textContent=String(value.length);
    };
    body.onchange = null;
    foot.querySelector('#save-school-evaluation').onclick = () => {
      const id=currentOrganization();
      if(!id) return;
      if(isComplete(activity)) {dialog.close();return;}
      if(activity.evaluation?.organizations?.[id]) {body.querySelector('#evaluation-error').textContent='当前营期已评价，请切换至待评价营期后保存。';return;}
      const missing = shared.answers.some(answer=>!options.includes(answer)) || !shared.courseScore || !orgDraft(id).score;
      if(missing) {body.querySelector('#evaluation-error').textContent='请完成活动评价、课程星评和当前机构星评后保存，意见和建议可不填。';body.querySelector('#evaluation-error').scrollIntoView({block:'nearest',behavior:'smooth'});return;}
      activity.evaluation ||= {shared:null,organizations:{}};
      activity.evaluation.shared ||= structuredClone(shared);
      activity.evaluation.organizations[id]=structuredClone(orgDraft(id));
      persist(activity);
      onSave(isComplete(activity));
      if(isComplete(activity)) dialog.close();
      else { dialog.close();open(activity,onSave,drafts); }
    };
    renderOrganization();
    dialog.showModal();
    body.scrollTop=0;
  }
  window.SchoolEvaluation = {campsForActivity,organizationsForActivity,load,isComplete,open};
})();
