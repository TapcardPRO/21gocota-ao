import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
export const runtime = "nodejs";
export async function GET(_req:Request,{params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params;
 const q=await pool.query("SELECT c.full_name,c.slug,c.whatsapp,c.photo_url,c.instagram_url,c.facebook_url,c.bio FROM consultants c JOIN LATERAL (SELECT status,expires_at FROM licenses WHERE consultant_id=c.id ORDER BY created_at DESC LIMIT 1) l ON true WHERE c.slug=$1 AND c.active=true AND l.status='active' AND l.expires_at>now()",[slug]);
 if(!q.rowCount) return NextResponse.json({error:"Página não encontrada ou licença inativa."},{status:404});
 return NextResponse.json({profile:q.rows[0]});
}
