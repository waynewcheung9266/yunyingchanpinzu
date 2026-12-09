(() => {
  const page = location.pathname.split('/').pop();
  const active = ['school-portal.html','school-agency.html'].includes(page) ? 'school' : page.startsWith('teacher-') ? 'teacher' : 'bureau';
  const style = document.createElement('style');
  style.textContent = `
    .role-switcher{display:flex;align-items:center;gap:3px;padding:4px;background:rgba(255,255,255,.16);border:1px solid #ffffff50;border-radius:6px;margin-left:auto;margin-right:26px;flex-shrink:0}
    .role-switcher a{display:block;padding:7px 12px;border-radius:4px;font:14px Arial,"Microsoft YaHei",sans-serif;white-space:nowrap;color:#fff;text-decoration:none;line-height:18px}
    .role-switcher a:hover{background:#ffffff26}.role-switcher a[aria-current="page"]{background:#fff;color:#195cff;box-shadow:0 1px 5px #174ad022;font-weight:600}
    header .top-tabs{left:45%;transform:translateX(-50%);gap:24px}header .account{margin-left:0;gap:16px}
    @media(max-width:1450px){header .level{display:none}header .top-tabs{left:40%;gap:14px}.role-switcher{margin-right:18px}.role-switcher a{padding:7px 10px}}
    @media(max-width:1100px){header .top-tabs{display:none}.role-switcher{margin-right:12px}.role-switcher a{padding:7px 8px}header .brand{font-size:14px}}
    @media(max-width:650px){header{height:102px!important;flex-wrap:wrap;align-content:center;gap:8px}header .brand{flex:1}.role-switcher{order:3;flex-basis:100%;justify-content:center;margin:0;padding:2px}header .account{margin-left:auto}aside{top:102px!important}main{margin-top:102px!important}}
  `;
  document.head.append(style);
  const nav = document.createElement('nav');
  nav.className = 'role-switcher';
  nav.setAttribute('aria-label', '切换使用端');
  nav.innerHTML = [
    ['bureau', '教育局端', 'index.html'],
    ['school', '学校端', 'school-portal.html'],
    ['teacher', '教师端小程序', 'teacher-miniapp.html']
  ].map(([id, label, href]) => `<a href="${href}"${id === active ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  const header = document.querySelector('header');
  header.insertBefore(nav, header.querySelector('.account'));
})();
