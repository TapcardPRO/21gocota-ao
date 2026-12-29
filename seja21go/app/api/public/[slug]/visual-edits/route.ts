import {NextResponse} from "next/server";
import {pool} from "@/lib/db";
export const runtime="nodejs";
export async function GET(_req:Request,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 const result=await pool.query("SELECT edits,updated_at FROM site_visual_edits WHERE slug=$1",[slug]);
 return NextResponse.json({edits:result.rows[0]?.edits||{elements:{}}},{headers:{"Cache-Control":"no-store"}});
}
