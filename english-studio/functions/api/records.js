// Private single-user API. Configure ENGLISH_STUDIO_KEY as a secret; never embed it in HTML.
export async function onRequest({request,env}) {
 const headers={'Content-Type':'application/json','Cache-Control':'no-store'};
 const out=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
 if(!env.DB||!env.ENGLISH_STUDIO_KEY)return out({error:'Database or authentication not configured'},503);
 if(request.headers.get('Authorization')!=='Bearer '+env.ENGLISH_STUDIO_KEY)return out({error:'Unauthorized'},401);
 const date=new URL(request.url).searchParams.get('date');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date||''))return out({error:'Invalid date'},400);
 try{
 await env.DB.prepare("CREATE TABLE IF NOT EXISTS studio_snapshots (lesson_date TEXT PRIMARY KEY, state_json TEXT NOT NULL CHECK(json_valid(state_json)), updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)").run();
 if(request.method==='GET'){
 const row=await env.DB.prepare('SELECT state_json,updated_at FROM studio_snapshots WHERE lesson_date=?').bind(date).first();
 return out({state:row?JSON.parse(row.state_json):null,updatedAt:row?.updated_at||null});
 }
 if(request.method!=='PUT')return out({error:'Method not allowed'},405);
 const raw=await request.text();if(raw.length>250000)return out({error:'Record too large'},413);
 let s;try{s=JSON.parse(raw)}catch{return out({error:'Invalid JSON'},400)}
 if(!s||typeof s!=='object'||Array.isArray(s)||!Number.isInteger(s.minutes)||s.minutes<0||s.minutes>1440||!['done','answers','words','quiz'].every(k=>s[k]&&typeof s[k]==='object'&&!Array.isArray(s[k])))return out({error:'Invalid record'},400);
 await env.DB.prepare('INSERT INTO studio_snapshots(lesson_date,state_json,updated_at) VALUES(?,?,CURRENT_TIMESTAMP) ON CONFLICT(lesson_date) DO UPDATE SET state_json=excluded.state_json,updated_at=CURRENT_TIMESTAMP').bind(date,JSON.stringify(s)).run();
 return out({ok:true});
 }catch(e){return out({error:'Database operation failed'},500)}
}