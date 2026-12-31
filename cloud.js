const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
const workspaceId = 'stride';
function configured() {
  if (!url || !key) throw Error('Supabase URL and server key are required');
}
async function request(query, options={}) {
  configured();
  const response = await fetch(url.replace(/\/$/,'')+'/rest/v1/stride_workspaces'+query, {
    ...options,
    headers:{apikey:key,'Content-Type':'application/json',Prefer:'return=representation',...options.headers}
  });
  if(!response.ok) throw Error('Supabase request failed (HTTP '+response.status+'). Check the project and table setup.');
  return response.json();
}
async function read() {
  const rows=await request('?id=eq.'+workspaceId+'&select=data,revision');
  return rows[0] || null;
}
async function create(data) {
  const rows=await request('',{method:'POST',body:JSON.stringify({id:workspaceId,data,revision:data.revision})});
  return rows[0];
}
async function update(data, previousRevision) {
  const rows=await request('?id=eq.'+workspaceId+'&revision=eq.'+previousRevision,{
    method:'PATCH',body:JSON.stringify({data,revision:data.revision})
  });
  return rows.length>0;
}
module.exports={read,create,update};
