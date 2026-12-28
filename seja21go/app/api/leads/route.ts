import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { pool } from "@/lib/db";
export const runtime="nodejs";
export async function GET() {
 const {data}=await auth.getSession(); if(!data?.user) return NextResponse.json({error:"Não autenticado"},{status:401});
 const q=await pool.query("SELECT id,customer_name,phone,vehicle_type,vehicle_model,vehicle_year,plate,message,status,created_at FROM leads WHERE consultant_id=(SELECT id FROM consultants WHERE auth_user_id=$1) ORDER BY created_at DESC LIMIT 200",[data.user.id]);
 return NextResponse.json({leads:q.rows});
}
