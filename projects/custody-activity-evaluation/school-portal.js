(() => {
  const isAgency = location.pathname.endsWith('school-agency.html');
  const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const names = [
    '托管活动运营后台创建（多个营期一个机构）',
    '托管活动运营后台创建（一个营期一个机构）',
    '托管活动机构端创建（多个营期相同机构）',
    '托管活动运营平台创建（多个营期，相同机构）',
    '托管活动运营平台创建（多个营期，不同机构）',
    '托管活动运营平台创建（多个营期，不同机构）· 已评价'
  ];
  const covers = [
    ['14.66%', '27.66%'], ['35.34%', '27.66%'], ['56.02%', '27.66%'], ['76.63%', '27.66%'], ['97.31%', '27.66%'],
    ['14.66%', '68.91%'], ['35.34%', '68.91%'], ['56.02%', '68.91%'], ['76.63%', '68.91%'], ['97.31%', '68.91%']
  ];
  const activities = names.map((name, index) => ({
    id: index === 5 ? 26 : index + 1, name,
    status: index < 5 ? '进行中' : '已结束',
    confirmation: index === 4 ? '待确认' : '已确认',
    start: index < 5 ? '2026-11-24' : index === 5 ? '2026-11-23' : index === 6 ? '2026-11-19' : index < 9 ? '2026-11-16' : '2026-08-20',
    end: index < 5 ? '2026-11-24' : index === 5 ? '2026-11-23' : index === 6 ? '2026-11-19' : index < 9 ? '2026-11-16' : '2026-08-20',
    grades: index % 3 === 0 ? '一年级,二年级,三年级,四年级' : index % 3 === 1 ? '二年级,一年级,三年级,四年级' : '三年级,二年级,一年级,四年级',
    cover: covers[index % covers.length],
    teacher: index % 2 === 0 ? '张老师' : '李老师',
    evaluation: SchoolEvaluation.load({id:index===5?26:index+1,name}, [3,5].includes(index))
  })).filter(activity => activity.id !== 1);
  const form = document.querySelector('#school-filters');
  const grid = document.querySelector('#activity-grid');
  const dialog = document.querySelector('#school-dialog');
  const body = document.querySelector('#school-dialog-body');
  const foot = document.querySelector('#school-dialog-foot');
  const toast = message => {
    document.querySelector('.toast')?.remove();
    const node = document.createElement('div');
    node.className = 'toast'; node.setAttribute('role','status'); node.textContent = message;
    document.body.append(node); setTimeout(() => node.remove(), 2400);
  };
  function render() {
    const confirmation = document.querySelector('#confirmation')?.value || '';
    const status = document.querySelector('#activity-status').value;
    const keyword = document.querySelector('#activity-name').value.trim();
    const orgNames = a => SchoolEvaluation.organizationsForActivity(a).map(o => o.name);
    const rows = activities.filter(a => {
      const state = isAgency ? (SchoolAgencyEvaluation.isComplete(a) ? '已评价' : '未评价') : a.status;
      const hit = isAgency ? orgNames(a).some(n => n.includes(keyword)) : a.name.includes(keyword);
      return (!confirmation || a.confirmation === confirmation) && (!status || state === status) && hit;
    });
    document.querySelector('#activity-count').textContent = `共计 ${rows.length} 个活动`;
    document.querySelector('#activity-total').textContent = `共 ${rows.length} 条数据`;
    grid.innerHTML = rows.length ? rows.map(a => {
      const agencyDone = isAgency && SchoolAgencyEvaluation.isComplete(a);
      const stateLabel = isAgency ? (agencyDone ? '已评价' : '未评价') : a.status;
      const stateClass = isAgency ? (agencyDone ? '' : ' ended') : (a.status === '已结束' ? ' ended' : '');
      const metaLabel = isAgency ? '机构' : '适用';
      const metaText = isAgency ? orgNames(a).join('、') : a.grades;
      const actions = isAgency
        ? `<div class="card-actions agency-card-actions"><button class="btn primary" data-action="agency" data-id="${a.id}">${agencyDone ? '查看评价' : '评价机构'}</button></div>`
        : `<div class="card-actions"><button class="btn primary" data-action="teacher" data-id="${a.id}">配置带队老师</button><button class="btn primary" data-action="evaluation" data-id="${a.id}">${SchoolEvaluation.isComplete(a)?'查看评价':a.evaluation?'继续评价':'评价活动'}</button><button class="link-btn" data-action="detail" data-id="${a.id}">查看 ›</button></div>`;
      return `<article class="activity-card"><div class="card-body"><div class="cover" role="img" aria-label="${escapeHtml(a.name)}封面" style="--x:${a.cover[0]};--y:${a.cover[1]}"><span class="status${stateClass}">${stateLabel}</span></div><h2 class="activity-name" title="${escapeHtml(a.name)}">${escapeHtml(a.name)}</h2><p class="card-meta">活动时间：${a.start} 至 ${a.end}</p><p class="card-meta" title="${metaLabel}：${escapeHtml(metaText)}">${metaLabel}：${escapeHtml(metaText)}</p></div>${actions}</article>`;
    }).join('') : '<div class="empty">暂无符合筛选条件的活动</div>';
  }
  const summary = a => `<div class="summary"><p>活动名称：${escapeHtml(a.name)}</p><p>活动时间：${a.start} 至 ${a.end}</p><p>活动状态：${a.status}</p></div>`;
  function open(title, content, controls = '<button class="btn" data-close>关 闭</button>') {
    dialog.classList.remove('school-evaluation-dialog');
    body.onclick = body.oninput = body.onchange = null;
    document.querySelector('#school-dialog-title').textContent = title;
    body.innerHTML = content; foot.innerHTML = controls;
    dialog.showModal();
  }
  grid.onclick = e => {
    const button = e.target.closest('[data-action]');
    if (!button) return;
    const a = activities.find(a => a.id === Number(button.dataset.id));
    if (!a) return;
    if (button.dataset.action === 'agency') {
      SchoolAgencyEvaluation.open(a, () => {render();toast('机构评价已保存');});
    } else if (button.dataset.action === 'detail') {
      open('活动详情', summary(a) + `<p>适用年级：${escapeHtml(a.grades)}</p><p>活动确认状态：${a.confirmation}</p><p>带队老师：${escapeHtml(a.teacher)}</p>`);
    } else if (button.dataset.action === 'teacher') {
      open('配置带队老师', summary(a) + `<label class="dialog-field"><span>带队老师</span><select id="assigned-teacher">${['张老师','李老师','王老师','刘老师'].map(name=>`<option${name===a.teacher?' selected':''}>${name}</option>`).join('')}</select></label>`, '<button class="btn" data-close>取 消</button><button class="btn primary" id="save-teacher">保 存</button>');
      document.querySelector('#save-teacher').onclick = () => {a.teacher = document.querySelector('#assigned-teacher').value; dialog.close(); toast('带队老师已保存');};
    } else {
      SchoolEvaluation.open(a, complete => {render();toast(complete ? '评价已保存' : '当前机构评价已保存，请继续选择其他营期评价');});
    }
  };
  form.onsubmit = e => {e.preventDefault();render();};
  form.onreset = () => setTimeout(render,0);
  dialog.addEventListener('click',e=>{if(e.target.closest('[data-close]'))dialog.close();});
  document.querySelectorAll('[data-code]').forEach(button => button.onclick = () => open(button.dataset.code, '<p style="text-align:center;color:#909399;padding:24px 0">小程序码待接入</p>'));
  render();
})();
