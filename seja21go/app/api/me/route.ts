import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { pool } from "@/lib/db";
export const runtime = "nodejs";
async function user() { const {data}=await auth.getSession(); return data?.user; }
export async function GET() {
 const u=await user(); if(!u) return NextResponse.json({error:"Não autenticado"},{status:401});
 const q=await pool.query("SELECT c.*, l.status AS license_status, l.starts_at, l.expires_at FROM consultants c LEFT JOIN LATERAL (SELECT status, starts_at, expires_at FROM licenses WHERE consultant_id=c.id ORDER BY created_at DESC LIMIT 1) l ON true WHERE c.auth_user_id=$1",[u.id]);
 return NextResponse.json({profile:q.rows[0]||null});
}
export async function PATCH(req:Request) {
 const u=await user(); if(!u) return NextResponse.json({error:"Não autenticado"},{status:401});
 const b=await req.json();
 const allowed=["full_name","slug","whatsapp","photo_url","instagram_url","facebook_url","bio"];
 const values=allowed.map(k=>b[k]??null);
 if(!b.full_name || !b.slug) return NextResponse.json({error:"Nome e endereço do site são obrigatórios."},{status:400});
 const slug=String(b.slug).toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/[^a-z0-9-]/g,"-").replace(/-+/g,"-").replace(/^-|-$/g,"");
 try {
  const q=await pool.query("UPDATE consultants SET full_name=$1, slug=$2, whatsapp=$3, photo_url=$4, instagram_url=$5, facebook_url=$6, bio=$7, updated_at=now() WHERE auth_user_id=$8 RETURNING *",[String(b.full_name).slice(0,120),slug,...values.slice(2).map(v=>v===null?null:String(v).slice(0,500)),u.id]);
  if(!q.rowCount) return NextResponse.json({error:"Seu perfil ainda não foi criado. Solicite ao administrador."},{status:404});
  return NextResponse.json({profile:q.rows[0]});
 } catch(e) { return NextResponse.json({error:"Não foi possível salvar. Verifique se o endereço do site já está em uso."},{status:409}); }
}
