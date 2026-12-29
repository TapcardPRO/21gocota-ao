import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { pool } from "@/lib/db";
export const runtime="nodejs";
export async function POST(req:Request,{params}:{params:Promise<{id:string}>}) {
 const {data}=await auth.getSession(); if(!data?.user) return NextResponse.json({error:"Não autenticado"},{status:401});
 const u=data.user as {id:string;role?:string;roles?:string[]}; const roles=u.roles||[u.role||""];
 if(!roles.some(r=>["admin","superadmin"].includes(r))) return NextResponse.json({error:"Acesso negado"},{status:403});
 const {id}=await params; const b=await req.json();
 const status=b.status==="blocked"?"blocked":"active";
 const months=Math.min(36,Math.max(1,Number.isInteger(b.months)?b.months:12));
 const consultant=await pool.query("SELECT id FROM consultants WHERE id=$1",[id]);
 if(!consultant.rowCount) return NextResponse.json({error:"Consultor não encontrado."},{status:404});
 const latest=await pool.query("SELECT id FROM licenses WHERE consultant_id=$1 ORDER BY created_at DESC LIMIT 1",[id]);
 let startsAt:string|null=null,expiresAt:string|null=null;
 if(status==="active") {
  const now=new Date(); const expires=new Date(now); expires.setMonth(expires.getMonth()+months);
  startsAt=now.toISOString(); expiresAt=expires.toISOString();
 }
 if(latest.rowCount) {
  if(status==="active") await pool.query("UPDATE licenses SET status=$1,starts_at=$2,expires_at=$3,amount_cents=$4,payment_reference=$5,notes=$6,updated_at=now() WHERE id=$7",
   [status,startsAt,expiresAt,Number.isInteger(b.amount_cents)?b.amount_cents:null,b.payment_reference||null,String(b.notes||"").slice(0,500),latest.rows[0].id]);
  else await pool.query("UPDATE licenses SET status='blocked',updated_at=now(),notes=$1 WHERE id=$2",[String(b.notes||"Bloqueada pelo administrador").slice(0,500),latest.rows[0].id]);
 } else {
  await pool.query("INSERT INTO licenses(consultant_id,status,starts_at,expires_at,amount_cents,payment_reference,notes) VALUES($1,$2,$3,$4,$5,$6,$7)",
   [id,status,startsAt,expiresAt,Number.isInteger(b.amount_cents)?b.amount_cents:null,b.payment_reference||null,String(b.notes||"").slice(0,500)]);
 }
 await pool.query("UPDATE consultants SET active=$1,updated_at=now() WHERE id=$2",[status==="active",id]);
 await pool.query("INSERT INTO admin_audit_log(actor_auth_user_id,action,target_type,target_id,details) VALUES($1,$2,'consultant',$3,$4)",
  [u.id,status==="active"?"license_activated":"license_blocked",id,JSON.stringify({expires_at:expiresAt,months})]);
 return NextResponse.json({ok:true,starts_at:startsAt,expires_at:expiresAt,status});
}