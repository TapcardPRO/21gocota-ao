import {NextResponse} from "next/server";
import {auth} from "@/lib/auth/server";
import {pool} from "@/lib/db";
import {isAdmin} from "@/lib/session";
export const runtime="nodejs";
async function admin(){
 const {data}=await auth.getSession();
 if(!data?.user)return null;
 return await isAdmin(data.user as {id:string;role?:string;roles?:string[]})?data.user:null;
}
export async function GET(){
 const u=await admin();if(!u)return NextResponse.json({error:"Acesso negado"},{status:403});
 const [summary,transactions,consultantStats]=await Promise.all([
  pool.query(`SELECT
   COALESCE(SUM(amount_cents) FILTER(WHERE transaction_type='income' AND status='paid'),0)::bigint AS received_cents,
   COALESCE(SUM(amount_cents) FILTER(WHERE transaction_type='income' AND status IN ('paid','pending')),0)::bigint AS billed_cents,
   COALESCE(SUM(amount_cents) FILTER(WHERE transaction_type='income' AND status='pending'),0)::bigint AS pending_income_cents,
   COALESCE(SUM(amount_cents) FILTER(WHERE transaction_type='expense' AND status='paid'),0)::bigint AS expenses_cents,
   COALESCE(SUM(amount_cents) FILTER(WHERE transaction_type='income' AND status='paid'),0)::bigint-COALESCE(SUM(amount_cents) FILTER(WHERE transaction_type='expense' AND status='paid'),0)::bigint AS balance_cents,
   COUNT(*) FILTER(WHERE transaction_type='income' AND status='paid')::int AS paid_entries,
   COUNT(*) FILTER(WHERE transaction_type='income' AND status='pending')::int AS pending_entries,
   COUNT(*) FILTER(WHERE transaction_type='income' AND status='paid' AND date_trunc('month',paid_at)=date_trunc('month',now()))::int AS paid_entries_month,
   COALESCE(SUM(amount_cents) FILTER(WHERE transaction_type='income' AND status='paid' AND date_trunc('month',paid_at)=date_trunc('month',now())),0)::bigint AS received_month_cents
   FROM public.finance_transactions`),
  pool.query(`SELECT f.id,f.transaction_type,f.category,f.description,f.amount_cents,f.status,f.paid_at,f.created_at,f.consultant_id,c.full_name AS consultant_name FROM public.finance_transactions f LEFT JOIN public.consultants c ON c.id=f.consultant_id ORDER BY f.created_at DESC LIMIT 200`),
  pool.query(`SELECT COUNT(*)::int AS consultants_total,COUNT(*) FILTER(WHERE active)::int AS consultants_active,(SELECT COUNT(DISTINCT consultant_id)::int FROM public.finance_transactions WHERE transaction_type='income' AND status='paid' AND consultant_id IS NOT NULL) AS consultants_paid FROM public.consultants`)
 ]);
 return NextResponse.json({summary:summary.rows[0],consultants:consultantStats.rows[0],transactions:transactions.rows});
}
export async function POST(req:Request){
 const u=await admin();if(!u)return NextResponse.json({error:"Acesso negado"},{status:403});
 try{
  const b=await req.json();
  const type=b.transaction_type==="expense"?"expense":"income";
  const category=String(b.category||"").trim().slice(0,80);
  const description=String(b.description||"").trim().slice(0,240);
  const amount=Number(b.amount_cents);
  const status=["paid","pending","cancelled"].includes(b.status)?b.status:"paid";
  if(!category||!description||!Number.isSafeInteger(amount)||amount<=0)return NextResponse.json({error:"Informe categoria, descrição e valor válido."},{status:400});
  const consultantId=b.consultant_id?String(b.consultant_id):null;
  const paidAt=status==="paid"?(b.paid_at?new Date(b.paid_at):new Date()):null;
  if(paidAt&&Number.isNaN(paidAt.getTime()))return NextResponse.json({error:"Data de pagamento inválida."},{status:400});
  const q=await pool.query(`INSERT INTO public.finance_transactions(transaction_type,category,description,amount_cents,status,paid_at,consultant_id,created_by) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id,transaction_type,category,description,amount_cents,status,paid_at,created_at,consultant_id`,[type,category,description,amount,status,paidAt,consultantId,u.id]);
  return NextResponse.json({transaction:q.rows[0]},{status:201});
 }catch(e){return NextResponse.json({error:"Não foi possível registrar o lançamento. Verifique os dados."},{status:400});}
}
