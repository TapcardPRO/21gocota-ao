import {notFound} from "next/navigation";
import {auth} from "@/lib/auth/server";
import {pool} from "@/lib/db";
import QuoteForm from "@/app/[slug]/QuoteForm";
export const runtime="nodejs";
export default async function PreviewPage(){
 const {data}=await auth.getSession();if(!data?.user)notFound();
 const q=await pool.query("SELECT full_name,slug,whatsapp,photo_url,instagram_url,facebook_url,bio,hero_media_type,hero_media_url FROM consultants WHERE auth_user_id=$1",[data.user.id]);
 if(!q.rowCount)notFound();const p=q.rows[0];
 return <main className="public-shell"><div className="public-card"><div className="preview-banner">PRÉ-VISUALIZAÇÃO · SOMENTE VOCÊ VÊ ESTA PÁGINA</div><img className="public-logo" src="/21go-logo.svg" alt="21 Go! Proteção Patrimonial"/>{p.hero_media_url&&p.hero_media_type==="image"&&<img className="hero-media" src={p.hero_media_url} alt="Imagem de destaque do consultor"/>}{p.hero_media_url&&p.hero_media_type==="video"&&<video className="hero-media" src={p.hero_media_url} controls playsInline preload="metadata"/>}<span className="eyebrow">CONSULTOR 21 GO</span><h1>Proteja seu veículo com suporte e assistência para o seu dia a dia.</h1><div className="consultant-head">{p.photo_url&&<img src={p.photo_url} alt={p.full_name}/>}<div><h2>{p.full_name}</h2><p>{p.bio||"Consultoria em proteção patrimonial veicular."}</p></div></div><div className="social-links">{p.instagram_url&&<a href={p.instagram_url} target="_blank" rel="noreferrer">Instagram</a>}{p.facebook_url&&<a href={p.facebook_url} target="_blank" rel="noreferrer">Facebook</a>}</div><QuoteForm slug={p.slug} whatsapp={p.whatsapp}/><a className="preview-back" href="/painel">Voltar para configurações</a></div></main>;
}