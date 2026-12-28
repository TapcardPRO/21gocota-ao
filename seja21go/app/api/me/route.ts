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
 if(!b.full_name || !b.slug) return NextResponse.json({error:"Nome e endereço do site são obrigatórios."},{status:400});
 const slug=String(b.slug).toLowerCase().normalize("NFD").replaceAll(" ","-").replace(/[^a-z0-9-]/g,"").replace(/-+/g,"-").replace(/^-|-$/g,"");
 const photo=typeof b.photo_url==="string"?b.photo_url:"";
 if(photo.length>2_100_000) return NextResponse.json({error:"A imagem é muito grande. Escolha uma imagem menor que 1,5 MB."},{status:413});
 const validPhoto=!photo || (photo.startsWith("data:image/") && photo.includes(";base64,")) || photo.startsWith("https://");
 if(!validPhoto) return NextResponse.json({error:"Formato de imagem inválido."},{status:400});
 const values=[
  String(b.full_name).slice(0,120),slug,
  b.whatsapp?String(b.whatsapp).slice(0,40):null,
  photo||null,
  b.instagram_url?String(b.instagram_url).slice(0,500):null,
  b.facebook_url?String(b.facebook_url).slice(0,500):null,
  b.bio?String(b.bio).slice(0,500):null
 ];
 try {
  const q=await pool.query("UPDATE consultants SET full_name=$1, slug=$2, whatsapp=$3, photo_url=$4, instagram_url=$5, facebook_url=$6, bio=$7, updated_at=now() WHERE auth_user_id=$8 RETURNING *",[...values,u.id]);
  if(!q.rowCount) return NextResponse.json({error:"Seu perfil ainda não foi criado. Solicite ao administrador."},{status:404});
  return NextResponse.json({profile:q.rows[0]});
 } catch { return NextResponse.json({error:"Não foi possível salvar. Verifique se o endereço do site já está em uso."},{status:409}); }
}
