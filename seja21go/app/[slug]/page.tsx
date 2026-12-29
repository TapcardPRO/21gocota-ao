import {notFound} from "next/navigation";
import {pool} from "@/lib/db";
import QuoteForm from "./QuoteForm";
export const runtime="nodejs";
export default async function ConsultantSite({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 const q=await pool.query("SELECT c.full_name,c.slug,c.whatsapp,c.photo_url,c.instagram_url,c.facebook_url,c.bio FROM consultants c JOIN LATERAL (SELECT status,expires_at FROM licenses WHERE consultant_id=c.id ORDER BY created_at DESC LIMIT 1) l ON true WHERE c.slug=$1 AND c.active=true AND l.status='active' AND l.expires_at>now()",[slug]);
 if(!q.rowCount) notFound(); const p=q.rows[0];
 return <main className="public-shell"><div className="public-card"><img className="public-logo" src="/21go-logo.svg" alt="21 Go! Proteção Patrimonial"/><span className="eyebrow">CONSULTOR 21 GO</span><h1>Proteja seu veículo com suporte e assistência para o seu dia a dia.</h1><div className="consultant-head">{p.photo_url&&<img src={p.photo_url} alt={p.full_name}/>}<div><h2>{p.full_name}</h2><p>{p.bio||"Consultoria em proteção patrimonial veicular."}</p></div></div><div className="social-links">{p.instagram_url&&<a href={p.instagram_url} target="_blank" rel="noreferrer">Instagram</a>}{p.facebook_url&&<a href={p.facebook_url} target="_blank" rel="noreferrer">Facebook</a>}</div><QuoteForm slug={slug} whatsapp={p.whatsapp}/><small className="legal">As condições de proteção são definidas pela associação e pelo regulamento vigente. A simulação não representa aprovação automática.</small></div></main>;
}