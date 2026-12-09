(() => {
  function camps(activity){
    if(Array.isArray(activity.camps)&&activity.camps.length)return activity.camps;
    const names=activity.id===3?['知行教育机构','启航研学机构','向阳实践教育机构']:[activity.serviceOrganization];
    return Array.from({length:[1,3].includes(activity.id)?3:1},(_,i)=>({name:`第${['一','二','三'][i]}期`,organization:names[i%names.length]}));
  }
  const organizations=activity=>[...new Set(camps(activity).map(c=>c.organization))];
  function groups(activity){
    const grouped=new Map();
    for(const camp of camps(activity)){if(!grouped.has(camp.organization))grouped.set(camp.organization,[]);grouped.get(camp.organization).push(camp.name);}
    return [...grouped].map(([serviceOrganization,names])=>({serviceOrganization,campName:grouped.size>1?names[0]:''}));
  }
  window.BureauAgencyData={camps,organizations,groups};
})();
