(() => {
  const activities=TeacherActivities.all(),escape=TeacherActivities.escape;
  const covers=[['14.66%','27.66%'],['35.34%','27.66%'],['56.02%','27.66%'],['76.63%','27.66%'],['97.31%','27.66%'],['14.66%','68.91%']];
  function render(){const keyword=document.querySelector('#teacher-keyword').value.trim();const rows=activities.filter(a=>a.name.includes(keyword));document.querySelector('#teacher-activities').innerHTML=rows.length?rows.map(a=>`<article class="mini-activity-card"><div class="mini-cover" role="img" aria-label="${escape(a.name)}封面" style="--x:${covers[a.cover][0]};--y:${covers[a.cover][1]}"><p>活动时间：${a.start} - ${a.end}</p></div><h2>${escape(a.name)}</h2><div class="mini-card-actions"><button data-preview="出行人" data-id="${a.id}">出行人</button><button data-preview="评学生" data-id="${a.id}">评学生</button><a href="teacher-evaluation.html?activity=${a.id}">评活动</a><button class="album" data-preview="相册" data-id="${a.id}">相册</button></div></article>`).join(''):'<div class="mini-empty">暂无符合搜索条件的活动</div>';}
  const message=document.querySelector('#teacher-message');
  document.querySelector('#teacher-activities').onclick=e=>{const button=e.target.closest('[data-preview]');if(!button)return;const activity=activities.find(a=>a.id===Number(button.dataset.id));document.querySelector('#teacher-message-title').textContent=button.dataset.preview;document.querySelector('#teacher-message-content').textContent=activity.name+' · 内容待补充';message.showModal();};
  document.querySelector('#teacher-message-close').onclick=()=>message.close();
  document.querySelector('#teacher-scan').onclick=()=>{document.querySelector('#teacher-message-title').textContent='扫一扫';document.querySelector('#teacher-message-content').textContent='扫码功能待接入';message.showModal();};
  document.querySelector('#teacher-search').onsubmit=e=>{e.preventDefault();render();};
  document.querySelector('#teacher-keyword').oninput=e=>{if(!e.target.value)render();};
  render();
})();
