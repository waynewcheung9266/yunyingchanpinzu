(() => {
  const key='school-agency-evaluations-v1';
  const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function read(){try{const data=JSON.parse(localStorage.getItem(key)||'{}');return data&&typeof data==='object'&&!Array.isArray(data)?data:{};}catch{return {};}}
  function isComplete(activity){
    const camps=SchoolEvaluation.campsForActivity(activity);
    const evaluations=read()[activity.id]||activity.evaluation?.organizations||{};
    return [...new Set(camps.map(camp=>camp.organizationId))].every(id=>evaluations[id]);
  }
  function open(activity,onSave){
    const dialog=document.querySelector('#school-dialog');
    const body=document.querySelector('#school-dialog-body');
    const foot=document.querySelector('#school-dialog-foot');
    const title=document.querySelector('#school-dialog-title');
    const camps=SchoolEvaluation.campsForActivity(activity);
    const singleOrganization=new Set(camps.map(camp=>camp.organizationId)).size===1;
    let evaluations=structuredClone(read()[activity.id]||activity.evaluation?.organizations||{});
    const drafts={};
    const show=()=>{if(!dialog.open)dialog.showModal();body.scrollTop=0;};
    dialog.classList.remove('school-evaluation-dialog');
    dialog.classList.add('school-agency-dialog');
    body.oninput=body.onchange=body.onclick=null;
    let selectedCamp=(camps.find(c=>!evaluations[c.organizationId])||camps[0]).id;
    function pickCamp(){
      title.textContent='选择评价营期';
      body.innerHTML=singleOrganization?'<section class="agency-rating-panel" id="agency-rating-panel" aria-label="机构评价区域"></section>':`<div class="agency-split"><section class="agency-camp-sidebar"><h3>选择营期</h3><div id="agency-camp-list">${camps.map(camp=>{const saved=evaluations[camp.organizationId];return `<button class="agency-camp-card${camp.id===selectedCamp?' selected':''}" data-agency-camp="${camp.id}" aria-pressed="${camp.id===selectedCamp}"><div class="agency-camp-title"><strong>${camp.name}</strong><span class="agency-state${saved?' done':''}">${saved?'已评价':'待评价'}</span></div><p>机构名称：${escape(camp.organizationName)}</p></button>`;}).join('')}</div>${camps.length>1&&new Set(camps.map(c=>c.organizationId)).size===1?'<p class="evaluation-note">各营期为同一机构，只需评价一次，评价状态同步显示。</p>':''}</section><section class="agency-rating-panel" id="agency-rating-panel" aria-label="机构评价区域"></section></div>`;
      foot.innerHTML='<button class="btn primary" id="agency-save">提交</button>';
      body.oninput=null;
      rateCamp(camps.find(c=>c.id===selectedCamp));
      show();
    }
    function rateCamp(camp){
      const saved=evaluations[camp.organizationId];
      const draft=drafts[camp.organizationId] ||= structuredClone(saved||{score:0,comment:''});
      title.textContent='评价机构';
      body.querySelector('#agency-rating-panel').innerHTML=`<div class="agency-context"><p>活动名称：${escape(activity.name)}</p>${singleOrganization?'':`<p>营期名称：${escape(camp.name)}</p>`}<p>机构名称：${escape(camp.organizationName)}</p><p>评价状态：${saved?'已评价':'待评价'}</p></div><section class="evaluation-section"><h3>评价机构</h3><div class="evaluation-indicator"><div class="indicator-label">教师评价机构<span class="evaluation-help" title="请选择1至5星，5星为最高评价">?</span></div><div class="evaluation-stars" role="group" aria-label="教师评价机构">${[1,2,3,4,5].map(n=>`<button type="button" class="evaluation-star${n<=draft.score?' filled':''}" data-agency-score="${n}" aria-label="${n}星" aria-pressed="${n===draft.score}"${saved?' disabled':''}>★</button>`).join('')}</div></div><label class="evaluation-comment"><span>其他意见和建议</span><div class="evaluation-textarea"><textarea id="agency-comment" aria-label="机构其他意见和建议" maxlength="140" placeholder="请填写意见和建议(选填)"${saved?' readonly':''}>${escape(draft.comment)}</textarea><span class="word-count"><span id="agency-comment-count">${draft.comment.length}</span> / 140</span></div></label></section><p class="evaluation-error" role="alert" id="agency-error"></p>`;
      body.onclick=e=>{
        const campButton=e.target.closest('[data-agency-camp]');
        if(campButton){const next=camps.find(c=>c.id===campButton.dataset.agencyCamp);if(next){selectedCamp=next.id;body.querySelectorAll('[data-agency-camp]').forEach(button=>{const active=button.dataset.agencyCamp===selectedCamp;button.classList.toggle('selected',active);button.setAttribute('aria-pressed',String(active));});rateCamp(next);}return;}
        const star=e.target.closest('[data-agency-score]');if(!star||saved)return;
        draft.score=Number(star.dataset.agencyScore);
        body.querySelectorAll('[data-agency-score]').forEach(button=>{const n=Number(button.dataset.agencyScore);button.classList.toggle('filled',n<=draft.score);button.setAttribute('aria-pressed',String(n===draft.score));});
        body.querySelector('#agency-error').textContent='';
      };
      body.oninput=e=>{if(e.target.id!=='agency-comment'||saved)return;draft.comment=e.target.value.slice(0,140);body.querySelector('#agency-comment-count').textContent=String(draft.comment.length);};
      foot.querySelector('#agency-save').onclick=()=>{
        const pending=[...new Set(camps.map(c=>c.organizationId))].filter(id=>!evaluations[id]);
        if(!pending.length){dialog.close();return;}
        const missing=pending.find(id=>drafts[id]?.comment&&!drafts[id]?.score);
        const ready=pending.filter(id=>drafts[id]?.score);
        if(missing||!ready.length){body.querySelector('#agency-error').textContent='请选择机构评价星级后提交。';return;}
        const next={...evaluations,...Object.fromEntries(ready.map(id=>[id,structuredClone(drafts[id])]))};
        try{const stored=read();stored[activity.id]=next;localStorage.setItem(key,JSON.stringify(stored));}catch{body.querySelector('#agency-error').textContent='保存失败，请检查浏览器存储后重试。';return;}
        evaluations=next;const remaining=camps.find(c=>!evaluations[c.organizationId]);if(!remaining){onSave?.();dialog.close();return;}selectedCamp=remaining.id;pickCamp();
      };
      show();
    }
    pickCamp();
  }
  window.SchoolAgencyEvaluation={open,isComplete};
})();
