import {NextResponse} from "next/server";
import {auth} from "@/lib/auth/server";
import {pool} from "@/lib/db";
export const runtime="nodejs";
export async function GET(){
 const {data}=await auth.getSession(); if(!data?.user)return NextResponse.json({error:"Não autenticado"},{status:401});
 const u=data.user as {role?:string;roles?:string[]}; const roles=u.roles||[u.role||""];
 if(!roles.some(r=>["admin","superadmin"].includes(r)))return NextResponse.json({error:"Acesso negado"},{status:403});
 const q=await pool.query("SELECT l.id,l.customer_name,l.phone,l.vehicle_type,l.vehicle_model,l.vehicle_year,l.plate,l.message,l.status,l.created_at,c.full_name AS consultant_name,c.slug AS consultant_slug FROM leads l JOIN consultants c ON c.id=l.consultant_id ORDER BY l.created_at DESC LIMIT 250");
 return NextResponse.json({leads:q.rows});
}