(() => {
  const paths = {
    home:'M3 10 12 2l9 8M5 9v12h14V9M10 21v-7h4v7',
    book:'M4 3h16v18H4zM8 3v18M13 3v7l2-1 2 1V3',
    list:'M5 4h14v17H5zM9 4V2m6 2V2M8 9h8m-8 4h8m-8 4h5',
    flag:'M4 22V3h8l1 3h8v11h-9l-1-3H4',
    task:'M5 3h14v18H5zM8 7h8m-8 5 2 2 5-5m-7 8h8',
    grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    award:'M12 2a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM8 15l-1 7 5-3 5 3-1-7M9 9l2 2 4-4',
    image:'M3 4h18v16H3zM3 16l5-6 5 6 3-4 5 5M16 8h.01',
    chart:'M4 21V3m0 18h17M8 16v-5m5 5V6m5 10V9',
    settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM9 3l1-2h4l1 2 3 2 2 1v4l2 2-2 2v4l-3 1-2 2h-4l-2-2-3-1v-4l-2-2 2-2V6z',
    search:'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm5 12 6 6',
    reset:'M20 7v5h-5M20 12a8 8 0 1 0-2 6'
  };
  window.portalIcon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.list}"/></svg>`;
  document.querySelector('header').innerHTML = `<div class="brand"><div class="logo">${portalIcon('book')}</div><span>张伟的学校</span><span class="level">学校<span class="triangle">▼</span></span></div><nav class="top-tabs" aria-label="业务类型"><button class="top-tab active">研学</button><button class="top-tab">课后服务</button><button class="top-tab">劳动课</button></nav><div class="account"><button class="fullscreen" aria-label="切换全屏">⛶</button><div class="avatar">张</div></div>`;
  const isAgency = location.pathname.endsWith('school-agency.html');
  const isTeacher = location.pathname.endsWith('teacher-miniapp.html');
  const menus = [['数据看板','home'],['精品研学课程库','book',true],['集体研学申报','list'],['集体研学活动','flag'],['任务广场','task'],['活动管理','flag',true],['勋章管理','award'],['教学管理','grid',true],['教务管理','list',true],['作品管理','image',true],['报表管理','chart',true],['系统设置','settings',true]];
  document.querySelector('aside').innerHTML = `<div class="menu-scroll">${menus.map(([label,icon,expand])=>`<div class="menu${label==='活动管理'&&!isTeacher?' parent':''}">${portalIcon(icon)}<span>${label}</span>${expand?'<b class="chevron">'+(label==='活动管理'?'⌃':'⌄')+'</b>':''}</div>${label==='活动管理'?`<a class="menu sub${!isTeacher&&!isAgency?' active':''}" href="school-portal.html"${!isTeacher&&!isAgency?' aria-current="page"':''}>${portalIcon('flag')}<span>研学线路</span></a><a class="menu sub${isAgency?' active':''}" href="school-agency.html"${isAgency?' aria-current="page"':''}>${portalIcon('award')}<span>评价机构</span></a>`:''}`).join('')}</div><button class="collapse" aria-label="收起菜单">«</button>`;
  document.querySelector('.collapse').onclick = () => document.body.classList.toggle('compact');
  document.querySelector('.fullscreen').onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.().catch(()=>{});
  };
})();
