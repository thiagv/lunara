const fs=require('node:fs');
const path=require('node:path');
const {DatabaseSync}=require('node:sqlite');
const env=path.join(__dirname,'.env');
if(fs.existsSync(env))process.loadEnvFile(env);
const cloud=require('./cloud');
async function main() {
  if(process.env.STRIDE_STORAGE!=='supabase')throw Error('Set STRIDE_STORAGE=supabase in .env first.');
  if(await cloud.read())throw Error('Cloud workspace already exists. Nothing was overwritten.');
  const db=new DatabaseSync(path.join(__dirname,'stride.sqlite'),{readOnly:true});
  let data;
  try {
    db.exec('BEGIN');
    const w=db.prepare('SELECT * FROM workspace WHERE id=1').get();
    if(!w)throw Error('Local workspace is missing.');
    const checks={};
    for(const r of db.prepare('SELECT * FROM checks').all()) {
      checks[r.date] ||= {};checks[r.date][r.member] ||= {};checks[r.date][r.member][r.habit]=!!r.checked;
    }
    data={names:[w.name0,w.name1],revision:w.revision,
      habits:db.prepare('SELECT * FROM habits ORDER BY rowid').all(),
      goals:db.prepare('SELECT * FROM goals ORDER BY rowid').all(),checks};
    db.exec('COMMIT');
  } finally {db.close();}
  await cloud.create(data);
  const result=await cloud.read();
  if(!result || result.revision!==data.revision)throw Error('Cloud verification failed.');
  console.log('Workspace copied to Supabase. Local database retained.');
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
