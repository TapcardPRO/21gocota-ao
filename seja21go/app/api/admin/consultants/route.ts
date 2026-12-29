import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { pool } from "@/lib/db";
export const runtime = "nodejs";
async function admin() {
 const {data}=await auth.getSession();
 if(!data?.user) return null;
 const u=data.user as {id:string;role?:string;roles?:string[]};
 const roles=u.roles||[u.role||""];
 return roles.some(r=>["admin","superadmin"].includes(r))?u:null;
}
export async function GET() {
 const u=await admin(); if(!u) return NextResponse.json({error:"Acesso negado"},{status:403});
 const [consultants,stats]=await Promise.all([
  pool.query("SELECT c.id,c.auth_user_id,c.full_name,c.slug,c.whatsapp,c.active,c.created_at,l.status AS license_status,l.starts_at,l.expires_at,(SELECT count(*) FROM leads x WHERE x.consultant_id=c.id) AS leads_count FROM consultants c LEFT JOIN LATERAL (SELECT status,starts_at,expires_at FROM licenses WHERE consultant_id=c.id ORDER BY created_at DESC LIMIT 1) l ON true ORDER BY c.created_at DESC"),
  pool.query("SELECT (SELECT count(*) FROM consultants)::int AS consultants,(SELECT count(*) FROM consultants WHERE active=true)::int AS active_consultants,(SELECT count(*) FROM licenses WHERE status='active' AND expires_at>now())::int AS active_licenses,(SELECT count(*) FROM leads)::int AS leads,(SELECT count(*) FROM leads WHERE created_at>=date_trunc('month',now()))::int AS month_leads,(SELECT count(*) FROM consultants c WHERE NOT EXISTS(SELECT 1 FROM licenses l WHERE l.consultant_id=c.id AND l.status='active' AND l.expires_at>now()))::int AS pending_licenses")
 ]);
 return NextResponse.json({consultants:consultants.rows,stats:stats.rows[0]});
}
export async function POST(req:Request) {
 const u=await admin(); if(!u) return NextResponse.json({error:"Acesso negado"},{status:403});
 const b=await req.json();
 const full=String(b.full_name||"").trim().slice(0,120);
 const email=String(b.email||"").trim().toLowerCase();
 const slug=String(b.slug||full).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9-]/g,"-").replace(/-+/g,"-").replace(/^-|-$/g,"");
 if(full.length<2||!/^\S+@\S+\.\S+$/.test(email)||slug.length<2) return NextResponse.json({error:"Informe nome, e-mail de acesso e endereço exclusivo."},{status:400});
 try {
  const account=await pool.query("SELECT id FROM neon_auth."user" WHERE lower(email)=lower($1) LIMIT 1",[email]);
  if(!account.rowCount) return NextResponse.json({error:"Não encontrei uma conta Neon Auth com esse e-mail. Primeiro crie o acesso do consultor no sistema de autenticação e depois faça o vínculo aqui."},{status:404});
  const authId=account.rows[0].id;
  const created=await pool.query("INSERT INTO consultants(auth_user_id,full_name,slug,whatsapp) VALUES($1,$2,$3,$4) RETURNING id,auth_user_id,full_name,slug,active,created_at",[authId,full,slug,b.whatsapp?String(b.whatsapp).slice(0,40):null]);
  await pool.query("INSERT INTO admin_audit_log(actor_auth_user_id,action,target_type,target_id,details) VALUES($1,'consultant_created','consultant',$2,$3)",[u.id,created.rows[0].id,JSON.stringify({email})]);
  return NextResponse.json({consultant:created.rows[0]},{status:201});
 } catch(e:any) {
  if(e?.code==="23505") return NextResponse.json({error:"Este e-mail já está vinculado ou o endereço do site já está em uso."},{status:409});
  return NextResponse.json({error:"Não foi possível cadastrar. Confira os dados e tente novamente."},{status:500});
 }
}