"use client";
import {useEffect,useState} from "react";
export default function ProfileEditor(){
 const [p,setP]=useState<any>(null),[msg,setMsg]=useState(""),[busy,setBusy]=useState(false),[siteUrl,setSiteUrl]=useState("");
 useEffect(()=>{fetch("/api/me").then(r=>r.json()).then(x=>setP(x.profile||{})).catch(()=>setMsg("Falha ao carregar perfil."));},[]);
 useEffect(()=>{if(p?.slug)setSiteUrl(window.location.origin+"/"+p.slug);},[p?.slug]);
 function change(k:string,v:string){setP((x:any)=>({...x,[k]:v}));}
 function readImage(file:File|undefined,target:"photo_url"|"hero_media_url"){if(!file)return;if(!file.type.startsWith("image/")){setMsg("Escolha um arquivo de imagem.");return;}if(file.size>1_500_000){setMsg("A imagem deve ter até 1,5 MB.");return;}const reader=new FileReader();reader.onload=()=>{setP((x:any)=>({...x,[target]:String(reader.result)}));setMsg("Imagem selecionada. Salve para aplicar.");};reader.onerror=()=>setMsg("Não foi possível ler essa imagem.");reader.readAsDataURL(file);}
 async function copyLink(){try{await navigator.clipboard.writeText(siteUrl);setMsg("Link do seu site copiado!");}catch{setMsg("Não foi possível copiar automaticamente. Selecione e copie o endereço.");}}
 async function shareLink(){if(navigator.share){try{await navigator.share({title:"Meu site 21 Go",text:"Acesse minha página e faça uma cotação:",url:siteUrl});}catch{}}else await copyLink();}
 async function save(e:React.FormEvent){e.preventDefault();setBusy(true);setMsg("");try{const r=await fetch("/api/me",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(p)});const j=await r.json();if(!r.ok)throw Error(j.error);setP(j.profile);setMsg("Perfil atualizado com sucesso!");}catch(e:any){setMsg(e.message||"Erro ao salvar.");}finally{setBusy(false);}}
 if(!p)return <div className="setup-card">Carregando seu perfil…</div>;
 return <section className="setup-card" id="perfil"><span className="eyebrow">PERSONALIZE SUA PÁGINA</span><h3>Configure seu site profissional</h3>
 <div className="profile-preview"><div className="preview-top"><span className="eyebrow">PRÉVIA DA SUA PÁGINA</span><span className="preview-live">Atualizada enquanto você edita</span></div>
 <div className="preview-identity">{p.photo_url?<img src={p.photo_url} alt="Prévia da foto do consultor"/>:<div className="preview-placeholder">Sua foto</div>}<div><strong>{p.full_name||"Seu nome profissional"}</strong><p>{p.bio||"Sua apresentação aparecerá aqui."}</p></div></div><div className="preview-cta">Solicite uma cotação</div></div>
 <form className="profile-form" onSubmit={save}>
 {([["full_name","Nome profissional"],["slug","Endereço exclusivo (slug)"],["whatsapp","WhatsApp com DDD"],["instagram_url","Instagram"],["facebook_url","Facebook"],["bio","Apresentação profissional"]] as const).map(([k,label])=><label key={k}>{label}{k==="bio"?<textarea value={p[k]||""} onChange={e=>change(k,e.target.value)} rows={3}/>:<input value={p[k]||""} onChange={e=>change(k,e.target.value)} required={k==="full_name"||k==="slug"}/>}</label>)}
 <label>Foto do perfil<input type="file" accept="image/*" onChange={e=>readImage(e.target.files?.[0],"photo_url")}/><small>Galeria ou arquivos do dispositivo. Até 1,5 MB.</small></label>
 {p.photo_url&&<div className="photo-actions"><img src={p.photo_url} alt="Foto selecionada"/><button type="button" className="remove-photo" onClick={()=>change("photo_url","")}>Remover foto</button></div>}
 <div className="media-settings"><span className="eyebrow">ABERTURA DA SUA PÁGINA</span><h4>Escolha uma imagem ou vídeo de destaque</h4>
 <label>Tipo de mídia<select value={p.hero_media_type||"none"} onChange={e=>setP((x:any)=>({...x,hero_media_type:e.target.value==="none"?null:e.target.value,hero_media_url:e.target.value==="none"?"":x.hero_media_url||""}))}><option value="none">Sem mídia de abertura</option><option value="image">Imagem</option><option value="video">Vídeo</option></select></label>
 {p.hero_media_type==="image"&&<><label>Selecionar imagem<input type="file" accept="image/*" onChange={e=>readImage(e.target.files?.[0],"hero_media_url")}/><small>A imagem preencherá o card de destaque (proporção horizontal). Até 1,5 MB.</small></label>{p.hero_media_url&&<div className="hero-preview"><img src={p.hero_media_url} alt="Imagem de abertura selecionada"/><button type="button" className="remove-photo" onClick={()=>change("hero_media_url","")}>Remover imagem</button></div>}</>}
 {p.hero_media_type==="video"&&<label>Link direto do vídeo<input type="url" value={p.hero_media_url||""} onChange={e=>change("hero_media_url",e.target.value)} placeholder="https://site.com/video.mp4"/><small>O vídeo será exibido em formato vertical 9:16, com recorte central para caber no espaço do card. Use um link HTTPS direto para MP4, WebM ou OGG. Links do YouTube não são aceitos.</small></label>}
 </div>
 <button disabled={busy}>{busy?"Salvando…":"Salvar meu site"}</button>{msg&&<small role="status">{msg}</small>}
 </form>
 {p.slug&&<div className="site-address"><strong>SEU SITE ESTÁ AQUI</strong><p>Este é o link exclusivo para enviar aos seus clientes:</p><div className="share-url">{siteUrl}</div><div className="share-actions"><button type="button" onClick={copyLink}>Copiar link</button><button type="button" className="share-secondary" onClick={shareLink}>Compartilhar site</button></div><a href={siteUrl} target="_blank" rel="noreferrer">Abrir meu site ↗</a><a href="/painel/visualizar">Visualizar página de configuração</a><a href="/login">Acesso à plataforma do consultor</a></div>}
 </section>;
}
