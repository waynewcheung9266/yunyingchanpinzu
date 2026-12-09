(() => {
  const key='teacher-activity-evaluations-v1';
  const definitions=[
    [2,'托管活动机构端创建（多个营期相同机构）',2],
    [3,'托管活动运营后台创建（一个营期一个机构）',1],
    [5,'托管活动运营平台创建（多个营期，不同机构）',4],
    [26,'托管活动运营平台创建（多个营期，不同机构）· 已评价',5]
  ];
  function read(){
    try {
      const parsed=JSON.parse(localStorage.getItem(key)||'{}');
      const stored=parsed&&typeof parsed==='object'&&!Array.isArray(parsed)?parsed:{};
      // Reset this requested demo once; preserve subsequent saved camp evaluations.
      if(stored.__activity5Version!==2){delete stored[5];stored.__activity5Version=2;localStorage.setItem(key,JSON.stringify(stored));}
      return stored;
    } catch {return {};}
  }
  function seeded(activity){return {shared:{answers:['非常满意','满意','非常满意'],activityComment:'活动安排合理，学生参与积极，体验丰富。',courseScore:5,courseComment:'课程内容充实，教师讲解细致。'},organizations:Object.fromEntries(SchoolEvaluation.organizationsForActivity(activity).map((org,index)=>[org.id,{score:5-index%2,comment:['机构组织有序，老师指导耐心。','服务细致，营期活动衔接顺畅。','实践内容丰富，学生收获很多。'][index%3]}]))};}
  function all(){const stored=read();return definitions.map(([id,name,cover])=>{const activity={id,name,cover,start:'2026-11-24',end:'2026-11-24',evaluation:null};const saved=stored[id];activity.evaluation=saved?.shared&&saved?.organizations?saved:id===26?seeded(activity):null;return activity;});}
  function save(activity,evaluation){try{const stored=read();stored[activity.id]=evaluation;localStorage.setItem(key,JSON.stringify(stored));activity.evaluation=evaluation;return true;}catch{return false;}}
  const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  window.TeacherActivities={all,save,escape};
})();
