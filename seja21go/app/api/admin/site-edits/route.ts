import {NextResponse} from "next/server";
import {auth} from "@/lib/auth/server";
import {pool} from "@/lib/db";
import {isAdmin} from "@/lib/session";
export const runtime="nodejs";
async function admin(){const {data}=await auth.getSession();if(!data?.user)return null;return await isAdmin(data.user as any)?data.user:null;}
export async function GET(req:Request){
 const user=await admin();if(!user)return NextResponse.json({error:"Acesso negado."},{status:403});
 const slug=new URL(req.url).searchParams.get("slug")||"";
 const result=await pool.query("SELECT slug,edits,updated_at FROM site_visual_edits WHERE slug=$1",[slug]);
 return NextResponse.json({edits:result.rows[0]?.edits||{elements:{}}});
}
export async function PUT(req:Request){
 const user=await admin();if(!user)return NextResponse.json({error:"Acesso negado."},{status:403});
 try{
  const body=await req.json();const slug=String(body.slug||"");const edits=body.edits;
  if(!(slug==="global"||/^[a-z0-9-]{2,80}$/.test(slug))||!edits||typeof edits!=="object"||!edits.elements||typeof edits.elements!=="object")return NextResponse.json({error:"Dados de edição inválidos."},{status:400});
  const serialized=JSON.stringify(edits);if(serialized.length>2_000_000)return NextResponse.json({error:"O conteúdo do editor ultrapassou o limite permitido."},{status:413});
  if(slug!=="global"){const exists=await pool.query("SELECT id FROM consultants WHERE slug=$1 LIMIT 1",[slug]);if(!exists.rowCount)return NextResponse.json({error:"Página de consultor não encontrada."},{status:404});}
  await pool.query("INSERT INTO site_visual_edits(slug,edits,updated_by,updated_at) VALUES($1,$2::jsonb,$3,now()) ON CONFLICT(slug) DO UPDATE SET edits=EXCLUDED.edits,updated_by=EXCLUDED.updated_by,updated_at=now()",[slug,serialized,user.id]);
  return NextResponse.json({ok:true});
 }catch(e:any){return NextResponse.json({error:e?.message||"Não foi possível salvar as edições."},{status:500});}
}
