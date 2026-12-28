import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { pool } from "@/lib/db";
export const runtime = "nodejs";
async function admin() { const {data}=await auth.getSession(); if(!data?.user) return null; const u=data.user as {id:string;role?:string;roles?:string[]}; const roles=u.roles||[u.role||""]; return roles.some(r=>["admin","superadmin"].includes(r))?u:null; }
export async function GET() {
 const u=await admin(); if(!u) return NextResponse.json({error:"Acesso negado"},{status:403});
 const q=await pool.query("SELECT c.id,c.auth_user_id,c.full_name,c.slug,c.whatsapp,c.active,c.created_at,l.status AS license_status,l.starts_at,l.expires_at,(SELECT count(*) FROM leads x WHERE x.consultant_id=c.id) AS leads_count FROM consultants c LEFT JOIN LATERAL (SELECT status,starts_at,expires_at FROM licenses WHERE consultant_id=c.id ORDER BY created_at DESC LIMIT 1) l ON true ORDER BY c.created_at DESC");
 return NextResponse.json({consultants:q.rows});
}
export async function POST(req:Request) {
 const u=await admin(); if(!u) return NextResponse.json({error:"Acesso negado"},{status:403});
 const b=await req.json(); const full=String(b.full_name||"").trim().slice(0,120), authId=String(b.auth_user_id||"").trim();
 const slug=String(b.slug||full).toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/[^a-z0-9-]/g,"-").replace(/-+/g,"-").replace(/^-|-$/g,"");
 if(full.length<2||!authId||slug.length<2) return NextResponse.json({error:"Informe nome, ID da conta Neon Auth e endereço."},{status:400});
 try {
 const q=await pool.query("INSERT INTO consultants(auth_user_id,full_name,slug,whatsapp) VALUES($1,$2,$3,$4) RETURNING *",[authId,full,slug,b.whatsapp||null]);
 await pool.query("INSERT INTO admin_audit_log(actor_auth_user_id,action,target_type,target_id) VALUES($1,'consultant_created','consultant',$2)",[u.id,q.rows[0].id]);
 return NextResponse.json({consultant:q.rows[0]},{status:201});
 } catch { return NextResponse.json({error:"ID de conta ou endereço já cadastrado."},{status:409}); }
}
