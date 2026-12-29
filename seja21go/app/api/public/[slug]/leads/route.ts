import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
export const runtime = "nodejs";
export async function POST(req:Request,{params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params; const b=await req.json();
 const name=String(b.name||"").trim().slice(0,120), phone=String(b.phone||"").replace(/[^0-9+]/g,"").slice(0,20);
 if(name.length<2||phone.length<8) return NextResponse.json({error:"Informe nome e telefone válidos."},{status:400});
 const c=await pool.query("SELECT c.id FROM consultants c JOIN LATERAL (SELECT status,expires_at FROM licenses WHERE consultant_id=c.id ORDER BY created_at DESC LIMIT 1) l ON true WHERE c.slug=$1 AND c.active=true AND l.status='active' AND l.expires_at>now()",[slug]);
 if(!c.rowCount) return NextResponse.json({error:"Página indisponível."},{status:404});
 const details=[
  b.auction_or_claim? "Passagem por leilão, sinistro ou ex-táxi: "+String(b.auction_or_claim):"",
  b.taxi_or_app? "Uso como táxi ou aplicativo (Uber/99): "+String(b.taxi_or_app):"",
  String(b.message||"").trim()
 ].filter(Boolean).join("\\n").slice(0,1000);
 await pool.query("INSERT INTO leads(consultant_id,customer_name,phone,vehicle_type,vehicle_model,vehicle_year,plate,message) VALUES($1,$2,$3,$4,$5,$6,$7,$8)",[c.rows[0].id,name,phone,b.vehicle_type||null,b.vehicle_model||null,b.vehicle_year||null,b.plate||null,details]);
 return NextResponse.json({ok:true});
}
