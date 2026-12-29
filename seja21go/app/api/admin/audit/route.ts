import {NextResponse} from "next/server";
import {auth} from "@/lib/auth/server";
import {pool} from "@/lib/db";
export const runtime="nodejs";
export async function GET(){
 const {data}=await auth.getSession(); if(!data?.user)return NextResponse.json({error:"Não autenticado"},{status:401});
 const u=data.user as {role?:string;roles?:string[]}; const roles=u.roles||[u.role||""];
 if(!roles.some(r=>["admin","superadmin"].includes(r)))return NextResponse.json({error:"Acesso negado"},{status:403});
 const q=await pool.query("SELECT id,actor_auth_user_id,action,target_type,target_id,details,created_at FROM admin_audit_log ORDER BY created_at DESC LIMIT 100");
 return NextResponse.json({events:q.rows});
}