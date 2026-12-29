import {NextResponse} from "next/server";
import {pool} from "@/lib/db";
export const runtime="nodejs";
export async function GET(_req:Request,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 const result=await pool.query("SELECT slug,edits,updated_at FROM site_visual_edits WHERE slug=$1 OR slug='global'",[slug]);
 const consultantEdits=result.rows.find((row:any)=>row.slug===slug)?.edits||{elements:{}};
 const globalEdits=result.rows.find((row:any)=>row.slug==="global")?.edits||{elements:{}};
 // O padrão global tem prioridade para manter a identidade definida pelo administrador em todos os sites.
 const edits={elements:{...(consultantEdits.elements||{}),...(globalEdits.elements||{})}};
 return NextResponse.json({edits},{headers:{"Cache-Control":"no-store"}});
}
