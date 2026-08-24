(function(){
  const RUTE_URL='https://ngskfzyydwyuvkcirzwv.supabase.co';
  const RUTE_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5nc2tmenl5ZHd5dXZrY2lyend2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc1NDE1ODAsImV4cCI6MjEwMzExNzU4MH0.1HrErG033WOTdtYfoV3QG06jQsjbkmuaRfdD9H65ZN8';
  const SPPG=['Dadali','Lw. Liang 1','Lw. Liang 2','Lw. Liang 3','Cianjur 1','Cianjur 2','Cigudeg 1','Cigudeg 2','Jasinga 1','Jasinga 2','Pasir Angin 1','Cipayung','Cibogo','Tanjungsari 1','Tanjungsari 2','Klapanunggal 1','Klapanunggal 2','Rumpin 1','Rumpin 2','Tanjungkerta','Cigombong','Kuningan 1','Kuningan 2','Garut 1','Garut 2','Cimanggu','Cabang Bungin 1','Cabang Bungin 2','Head Office','Cijeruk'];
  const MONTHS=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const normalize=value=>String(value||'').trim().toLocaleLowerCase('id-ID').replace(/[^a-z0-9]+/g,' ');
  const sppgByName=new Map(SPPG.map(name=>[normalize(name),name]));
  const headers={apikey:RUTE_KEY,Authorization:`Bearer ${RUTE_KEY}`};
  async function rows(table,select){const response=await fetch(`${RUTE_URL}/rest/v1/${table}?select=${encodeURIComponent(select)}`,{headers});if(!response.ok)throw new Error(`RUTE ${table} gagal (${response.status})`);return response.json()}
  const dateOnly=value=>value?new Date(value).toISOString().slice(0,10):'';
  const emptyRecord=(name,period)=>({meta:{sppg:name,period},assets:[],facilities:[],maintenance:[],legality:[],budgets:[],audits:[]});
  async function sync(store){
    const before=JSON.stringify(store.records||{});
    const [visits,locations]=await Promise.all([
      rows('visits','id,location_id,scheduled_at,sla_deadline,job_type,status,notes,updated_at'),
      rows('locations','id,name')
    ]);
    const locationById=new Map(locations.map(location=>[location.id,location.name]));
    Object.values(store.records||{}).forEach(periods=>Object.values(periods||{}).forEach(record=>{record.maintenance=(record.maintenance||[]).filter(row=>!row._ruteVisitId)}));
    visits.forEach(visit=>{
      const sppg=sppgByName.get(normalize(locationById.get(visit.location_id)));if(!sppg)return;
      const scheduled=new Date(visit.scheduled_at),deadline=new Date(visit.sla_deadline),period=`${scheduled.getFullYear()}-${String(scheduled.getMonth()+1).padStart(2,'0')}`;
      store.records??={};store.records[sppg]??={};store.records[sppg][period]??=emptyRecord(sppg,period);
      const sla=Math.max(1,Math.ceil((deadline-scheduled)/86400000));
      store.records[sppg][period].maintenance??=[];
      store.records[sppg][period].maintenance.push({_ruteVisitId:visit.id,month:MONTHS[scheduled.getMonth()],request:visit.notes||`Kunjungan ${visit.job_type||'maintenance'}`,repair:visit.status==='selesai'?'Selesai':'',ticket:`RUTE-${String(visit.id).slice(0,8).toUpperCase()}`,start:dateOnly(visit.scheduled_at),finish:visit.status==='selesai'?dateOnly(visit.updated_at):'',sla});
    });
    return before!==JSON.stringify(store.records||{});
  }
  window.RuteMaintenanceSync={sync};
})();

