import postgres from 'npm:postgres@3.4.7'
import {createClient} from 'npm:@supabase/supabase-js@2'
import allowed from './allowed.json' with {type:'json'}
const pool=postgres(Deno.env.get('SUPABASE_DB_URL')!,{prepare:false,max:1,idle_timeout:10})
const bucket=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!).storage.from('tributes')
Deno.serve(async req=>{
const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(req.headers.get('x-key')||''))
if(Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,'0')).join('')!=='fec06b2a0cf398caf6e873784f1b265f6c2d879310b1d85736415913773ad0c2')return new Response(null,{status:403})
try{
const url=new URL(req.url),path=url.searchParams.get('path')
if(path){
if(!/^[0-9a-f-]{36}\.(webp|mp4)$/.test(path))throw Error()
const {data,error}=req.method==='DELETE'?await bucket.remove([path]):req.method==='GET'?await bucket.createSignedUrl(path,120):await bucket.upload(path,await req.arrayBuffer(),{contentType:path.endsWith('mp4')?'video/mp4':'image/webp'})
if(error)throw error
return Response.json(data)
}
const {sql,args}=await req.json()
if(!allowed.includes(sql))return new Response(null,{status:400})
let n=0
return Response.json(await pool.unsafe(sql.replace(/\?/g,()=>'$'+(++n)),args))
}catch{return new Response(null,{status:500})}
})
