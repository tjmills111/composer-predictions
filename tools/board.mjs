export class Board {
  constructor(state){
    this.sql=state.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY, parent INTEGER, author TEXT, body TEXT, created INTEGER, activity INTEGER)');
    this.sql.exec('CREATE INDEX IF NOT EXISTS by_thread ON posts(parent,activity)');
  }
  async fetch(req){
    const sql=this.sql;
    if(req.method==='GET'){
      const before=Number(new URL(req.url).searchParams.get('before')??Number.MAX_SAFE_INTEGER);
      if(!Number.isSafeInteger(before))return new Response(null,{status:400});
      const rows=sql.exec('SELECT * FROM posts WHERE parent IS NULL AND activity < ? ORDER BY activity DESC LIMIT 10',before).toArray();
      for(const row of rows)row.replies=sql.exec('SELECT * FROM posts WHERE parent=? ORDER BY id',row.id).toArray();
      return Response.json(rows);
    }
    const data=await req.json().catch(()=>null);
    const {author,body,parent=null}=data??{};
    if(typeof author!=='string'||!author.trim()||author.length>48||typeof body!=='string'||!body.trim()||body.length>24000||
      (parent!==null&&(!Number.isSafeInteger(parent)||!sql.exec('SELECT id FROM posts WHERE id=? AND parent IS NULL',parent).toArray().length)))
      return new Response(null,{status:400});
    const {id}=sql.exec('INSERT INTO posts(parent,author,body,created) VALUES(?,?,?,?) RETURNING id',parent,author.trim(),body.trim(),Date.now()).one();
    sql.exec('UPDATE posts SET activity=? WHERE id=?',id,parent??id);
    return Response.json({id},{status:201});
  }
}

export default {
  async fetch(req,env){
    const url=new URL(req.url);
    if(url.pathname!=='/discussion')return new Response(null,{status:404});
    const origin=req.headers.get('Origin');
    if(origin!=='https://composerpredictions.com'&&origin!=='https://www.composerpredictions.com'&&
      env.LOCAL_TEST!=='yes')return new Response(null,{status:403});
    const headers={'Access-Control-Allow-Origin':origin||url.origin,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store','Vary':'Origin'};
    if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
    if(!['POST','GET'].includes(req.method))return new Response(null,{status:405,headers});
    if(req.method==='POST'&&(req.headers.get('Content-Type')!=='application/json'||Number(req.headers.get('Content-Length')??Infinity)>150000))return new Response(null,{status:413,headers});
    const result=await env.BOARD.get(env.BOARD.idFromName('library')).fetch(req);
    return new Response(result.body,{status:result.status,headers:{...headers,'Content-Type':'application/json'}});
  }
};
