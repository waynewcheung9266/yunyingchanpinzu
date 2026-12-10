(() => {
  /* 需求说明内容：统一维护，所有页面共用 */
  const content = `
    <h3>一、【驻马店】【学校端】新增托管活动按营期评价机构功能</h3>
    <section>
      <ol>
        <li>驻马店学校端托管活动按照营期评价机构功能只做驻马店</li>
        <li>学校端-研学-活动管理-新增“评价机构入口”</li>
        <li>活动来源：机构端创建的托管活动并授权给学校上架的；运营后台创建的托管活动并且营期服务类型是服务机构的，并授权给学校上架的</li>
        <li>评价机构按照营期评价，一个活动多个营期相同的机构，评价需要去重，只展示一个机构的评价指标</li>
        <li>一个活动多个营期不同机构，按照营期对不同的机构进行评价</li>
      </ol>
    </section>

    <h3>二、【驻马店】【教育局端】新增托管活动学校评价机构明细统计</h3>
    <p class="requirements-section-label">统计来源：学校端托管活动学校评价机构的数据</p>
    <section>
      <h4>1、市教育局</h4>
      <dl>
        <dt>应提交评价数</dt><dd>该市教育局和该市区县教育局下所有学校的每个托管活动营期所属机构总和（多个营期归属一个机构时去重）</dd>
        <dt>已提交评价数</dt><dd>所有学校教师在学校端对托管活动每个营期提交的评价机构次数总和（即学校端托管活动评价机构提交的已评价次数）</dd>
        <dt>待提交评价数</dt><dd>应提交评价数 - 已提交评价数</dd>
      </dl>
    </section>
    <section>
      <h4>2、区县教育局</h4>
      <dl>
        <dt>应提交评价数</dt><dd>该区县教育局下所有学校的每个托管活动营期所属机构总和（多个营期归属一个机构时去重）</dd>
        <dt>已提交评价数</dt><dd>所有学校教师在学校端对托管活动每个营期提交的评价机构次数总和（即学校端托管活动评价机构提交的已评价次数）</dd>
        <dt>待提交评价数</dt><dd>应提交评价数 - 已提交评价数</dd>
      </dl>
    </section>
    <section>
      <h4>3、评价明细</h4>
      <p>评价明细支持导出</p>
    </section>

    <h3>三、【驻马店】【教育局端】新增托管活动学生评活动明细统计</h3>
    <section>
      <h4>1、市教育局</h4>
      <dl>
        <dt>参与学校数</dt><dd>该市教育局和该市区县教育局下的所有的机构端、基地端、运营后台创建的托管活动授权给学校并上架的学校数量</dd>
        <dt>应提交评价数</dt><dd>所有学校每个营期报名学生数总和</dd>
        <dt>已提交评价数</dt><dd>所有学校每个营期提交的评价份数总和</dd>
        <dt>待提交评价数</dt><dd>应提交评价数 - 已提交评价数</dd>
        <dt>学生评价明细报表</dt><dd>支持导出</dd>
      </dl>
    </section>
    <section>
      <h4>2、区县教育局</h4>
      <dl>
        <dt>参与学校数</dt><dd>该区县教育局下的所有的机构端、基地端、运营后台创建的托管活动授权给学校并上架的学校数量</dd>
        <dt>应提交评价数</dt><dd>所有学校每个营期报名学生数总和</dd>
        <dt>已提交评价数</dt><dd>所有学校每个营期提交的评价份数总和</dd>
        <dt>待提交评价数</dt><dd>应提交评价数 - 已提交评价数</dd>
        <dt>学生评价明细报表</dt><dd>支持导出</dd>
      </dl>
    </section>
  `;

  const css = `
    .requirements-button{position:fixed;right:0;top:50%;transform:translateY(-50%);z-index:10;writing-mode:vertical-rl;letter-spacing:3px;width:40px;height:auto;padding:18px 10px;border-radius:8px 0 0 8px;box-shadow:-3px 3px 12px #195cff40;font-weight:600}
    .requirements-button:hover{background:#3974ff}
    #requirements-drawer{position:fixed;inset:0 0 0 auto;margin:0;width:640px;max-width:100vw;height:100dvh;max-height:100dvh;border-radius:0;box-shadow:-8px 0 32px #0002}
    #requirements-drawer[open]{display:flex;flex-direction:column;animation:drawer-enter .2s ease-out}
    #requirements-drawer::backdrop{background:#0005}
    .requirements-head{display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid #ebeef0;flex-shrink:0}
    .requirements-head h2{font-size:18px;font-weight:600;margin:0}
    .requirements-content{padding:24px;overflow:auto;flex:1;line-height:1.8}
    .requirements-content h3{font-size:16px;line-height:1.8;margin:0 0 22px;font-weight:600}
    .requirements-section-label{color:#526477;font-weight:600;margin:0 0 18px}
    .requirements-content section+section{border-top:1px solid #ebeef0;margin-top:24px;padding-top:24px}
    .requirements-content h4{font-size:16px;color:#195cff;margin:0 0 16px}
    .requirements-content dl{margin:0}
    .requirements-content dt{font-weight:600;margin:16px 0 5px}
    .requirements-content dt:after{content:'：'}
    .requirements-content dd{margin:0;color:#606266}
    .requirements-content ol,.requirements-content ul{padding-left:22px;margin:0}
    .requirements-content li{margin:8px 0}
    .requirements-content p{margin:8px 0}
    .requirements-footer{padding:16px 24px;border-top:1px solid #ebeef0;text-align:right;flex-shrink:0}
    @keyframes drawer-enter{from{transform:translateX(100%)}to{transform:translateX(0)}}
    @media(prefers-reduced-motion:reduce){#requirements-drawer[open]{animation:none}}
  `;

  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);

  /* 已有旧结构（教育局端页面）：用克隆替换以清除旧事件绑定 */
  let button = document.querySelector('#requirements-button');
  let drawer = document.querySelector('#requirements-drawer');
  if (button) { const fresh = button.cloneNode(true); button.replaceWith(fresh); button = fresh; }
  if (drawer) { const fresh = drawer.cloneNode(true); drawer.replaceWith(fresh); drawer = fresh; }
  if (!button) { button = document.createElement('button'); document.body.append(button); }
  if (!drawer) { drawer = document.createElement('dialog'); document.body.append(drawer); }

  button.className = 'btn primary requirements-button';
  button.id = 'requirements-button';
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-controls', 'requirements-drawer');
  button.setAttribute('aria-expanded', 'false');
  button.textContent = '需求说明';

  drawer.id = 'requirements-drawer';
  drawer.setAttribute('aria-labelledby', 'requirements-title');
  drawer.innerHTML =
    '<div class="requirements-head"><h2 id="requirements-title">需求说明</h2>' +
    '<button class="dialog-close" id="requirements-close" aria-label="关闭需求说明">×</button></div>' +
    '<div class="requirements-content">' + content + '</div>' +
    '<div class="requirements-footer"><button class="btn" id="requirements-done">关 闭</button></div>';

  let previousOverflow = '';
  const close = () => drawer.close();
  button.onclick = () => {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    drawer.showModal();
    button.setAttribute('aria-expanded', 'true');
  };
  drawer.querySelector('#requirements-close').onclick = close;
  drawer.querySelector('#requirements-done').onclick = close;
  drawer.addEventListener('close', () => {
    document.body.style.overflow = previousOverflow;
    button.setAttribute('aria-expanded', 'false');
  });
  drawer.addEventListener('click', e => {
    if (e.target !== drawer) return;
    const rect = drawer.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) close();
  });
})();
