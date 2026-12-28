"use client";
import {useEffect,useState} from "react";
export default function ProfileEditor(){
 const [p,setP]=useState<any>(null),[msg,setMsg]=useState(""),[busy,setBusy]=useState(false),[siteUrl,setSiteUrl]=useState("");
 useEffect(()=>{fetch("/api/me").then(r=>r.json()).then(x=>setP(x.profile||{})).catch(()=>setMsg("Falha ao carregar perfil."));},[]);
 useEffect(()=>{if(p?.slug)setSiteUrl(window.location.origin+"/"+p.slug);},[p?.slug]);
 function change(k:string,v:string){setP((x:any)=>({...x,[k]:v}));}
 function choosePhoto(file?:File){
  if(!file)return;
  if(!file.type.startsWith("image/")){setMsg("Escolha um arquivo de imagem.");return;}
  if(file.size>1_500_000){setMsg("A imagem deve ter até 1,5 MB. Reduza o tamanho e tente novamente.");return;}
  const reader=new FileReader();
  reader.onload=()=>{setP((x:any)=>({...x,photo_url:String(reader.result)}));setMsg("Imagem selecionada. Clique em Salvar meu site para publicar.");};
  reader.onerror=()=>setMsg("Não foi possível ler essa imagem.");
  reader.readAsDataURL(file);
 }
 async function copyLink(){try{await navigator.clipboard.writeText(siteUrl);setMsg("Link do seu site copiado! Agora é só compartilhar.");}catch{setMsg("Não foi possível copiar automaticamente. Selecione e copie o endereço exibido.");}}
 async function shareLink(){if(navigator.share){try{await navigator.share({title:"Meu site 21 Go",text:"Acesse minha página e faça uma cotação:",url:siteUrl});}catch{}}else await copyLink();}
 async function save(e:React.FormEvent){e.preventDefault();setBusy(true);setMsg("");try{const r=await fetch("/api/me",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(p)});const j=await r.json();if(!r.ok)throw Error(j.error);setP(j.profile);setMsg("Perfil atualizado com sucesso! Seu site está salvo.");}catch(e:any){setMsg(e.message||"Erro ao salvar.");}finally{setBusy(false);}}
 if(!p)return <div className="setup-card">Carregando seu perfil…</div>;
 return <section className="setup-card" id="perfil">
  <span className="eyebrow">PERSONALIZE SUA PÁGINA</span><h3>Configure seu site profissional</h3>
  <div className="profile-preview">
   <div className="preview-top"><span className="eyebrow">PRÉVIA DA SUA PÁGINA</span><span className="preview-live">Atualizada enquanto você edita</span></div>
   <div className="preview-identity">{p.photo_url?<img src={p.photo_url} alt="Prévia da foto do consultor"/>:<div className="preview-placeholder">Sua foto</div>}<div><strong>{p.full_name||"Seu nome profissional"}</strong><p>{p.bio||"Sua apresentação aparecerá aqui."}</p></div></div>
   <div className="preview-cta">Solicite uma cotação</div>
  </div>
  <form className="profile-form" onSubmit={save}>
   {([[ "full_name","Nome profissional"],["slug","Endereço exclusivo (slug)"],["whatsapp","WhatsApp com DDD"],["instagram_url","Instagram"],["facebook_url","Facebook"],["bio","Apresentação profissional"]] as const).map(([k,label])=><label key={k}>{label}{k==="bio"?<textarea value={p[k]||""} onChange={e=>change(k,e.target.value)} rows={3}/>:<input value={p[k]||""} onChange={e=>change(k,e.target.value)} required={k==="full_name"||k==="slug"}/>}</label>)}
   <label>Foto do perfil
    <input type="file" accept="image/*" onChange={e=>choosePhoto(e.target.files?.[0])}/>
    <small>Toque para abrir a galeria ou os arquivos do dispositivo. Você poderá escolher uma foto existente. Até 1,5 MB.</small>
   </label>
   {p.photo_url&&<div className="photo-actions"><img src={p.photo_url} alt="Foto selecionada"/><button type="button" className="remove-photo" onClick={()=>change("photo_url","")}>Remover foto</button></div>}
   <button disabled={busy}>{busy?"Salvando…":"Salvar meu site"}</button>{msg&&<small role="status">{msg}</small>}
  </form>
  {p.slug&&<div className="site-address">
   <strong>SEU SITE ESTÁ AQUI</strong>
   <p>Este é o link exclusivo para enviar aos seus clientes:</p>
   <div className="share-url">{siteUrl}</div>
   <div className="share-actions"><button type="button" onClick={copyLink}>Copiar link</button><button type="button" className="share-secondary" onClick={shareLink}>Compartilhar site</button></div>
   <a href={siteUrl} target="_blank" rel="noreferrer">Abrir meu site ↗</a>
   <a href="/painel/visualizar">Visualizar página de configuração</a>
   <a href="/login">Acesso à plataforma do consultor</a>
  </div>}
 </section>;
}
