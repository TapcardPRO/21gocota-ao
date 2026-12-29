import {NextResponse} from "next/server";
import {auth} from "@/lib/auth/server";
import {pool} from "@/lib/db";
import {isAdmin} from "@/lib/session";
export const runtime="nodejs";
export async function GET(){
 const {data}=await auth.getSession(); if(!data?.user)return NextResponse.json({error:"Não autenticado"},{status:401});
 if(!await isAdmin(data.user as {id:string;role?:string;roles?:string[]}))return NextResponse.json({error:"Acesso negado"},{status:403});
 const q=await pool.query("SELECT id,actor_auth_user_id,action,target_type,target_id,details,created_at FROM admin_audit_log ORDER BY created_at DESC LIMIT 100");
 return NextResponse.json({events:q.rows});
}