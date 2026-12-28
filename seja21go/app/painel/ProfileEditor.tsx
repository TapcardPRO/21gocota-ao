"use client";
import {useEffect,useState} from "react";
export default function ProfileEditor(){
 const [p,setP]=useState<any>(null),[msg,setMsg]=useState(""),[busy,setBusy]=useState(false);
 useEffect(()=>{fetch("/api/me").then(r=>r.json()).then(x=>setP(x.profile||{})).catch(()=>setMsg("Falha ao carregar perfil."));},[]);
 function change(k:string,v:string){setP((x:any)=>({...x,[k]:v}));}
 function choosePhoto(file?:File){
  if(!file)return;
  if(!file.type.startsWith("image/")){setMsg("Escolha um arquivo de imagem.");return;}
  if(file.size>1_500_000){setMsg("A imagem deve ter até 1,5 MB. Reduza o tamanho e tente novamente.");return;}
  const reader=new FileReader();
  reader.onload=()=>{setP((x:any)=>({...x,photo_url:String(reader.result)}));setMsg("Imagem carregada. Salve para publicar no seu site.");};
  reader.onerror=()=>setMsg("Não foi possível ler essa imagem.");
  reader.readAsDataURL(file);
 }
 async function save(e:React.FormEvent){e.preventDefault();setBusy(true);setMsg("");try{const r=await fetch("/api/me",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(p)});const j=await r.json();if(!r.ok)throw Error(j.error);setP(j.profile);setMsg("Perfil atualizado com sucesso.");}catch(e:any){setMsg(e.message||"Erro ao salvar.");}finally{setBusy(false);}}
 if(!p)return <div className="setup-card">Carregando seu perfil…</div>;
 const siteUrl=typeof window!=="undefined"&&p.slug?window.location.origin+"/"+p.slug:"";
 return <section className="setup-card" id="perfil">
  <span className="eyebrow">PERSONALIZE SUA PÁGINA</span><h3>Dados do seu site</h3>
  <div className="profile-preview">
   <div className="preview-top"><span className="eyebrow">PRÉVIA DA SUA PÁGINA</span><span className="preview-live">Atualizada enquanto você edita</span></div>
   <div className="preview-identity">{p.photo_url?<img src={p.photo_url} alt="Prévia da foto do consultor"/>:<div className="preview-placeholder">Sua foto</div>}<div><strong>{p.full_name||"Seu nome profissional"}</strong><p>{p.bio||"Sua apresentação aparecerá aqui."}</p></div></div>
   <div className="preview-cta">Solicite uma cotação</div>
  </div>
  <form className="profile-form" onSubmit={save}>
   {([[ "full_name","Nome profissional"],["slug","Endereço exclusivo (slug)"],["whatsapp","WhatsApp com DDD"],["instagram_url","Instagram"],["facebook_url","Facebook"],["bio","Apresentação profissional"]] as const).map(([k,label])=><label key={k}>{label}{k==="bio"?<textarea value={p[k]||""} onChange={e=>change(k,e.target.value)} rows={3}/>:<input value={p[k]||""} onChange={e=>change(k,e.target.value)} required={k==="full_name"||k==="slug"}/>}</label>)}
   <label>Foto do perfil
    <input type="file" accept="image/*" capture="user" onChange={e=>choosePhoto(e.target.files?.[0])}/>
    <small>Escolha uma imagem da biblioteca do celular ou computador. Até 1,5 MB.</small>
   </label>
   {p.photo_url&&<div className="photo-actions"><img src={p.photo_url} alt="Foto selecionada"/><button type="button" className="remove-photo" onClick={()=>change("photo_url","")}>Remover foto</button></div>}
   <button disabled={busy}>{busy?"Salvando…":"Salvar meu site"}</button>{msg&&<small>{msg}</small>}
  </form>
  {p.slug&&<div className="site-address"><strong>Endereço público do seu site</strong><a href={"/"+p.slug} target="_blank" rel="noreferrer">/{p.slug} ↗</a><a href="/painel/visualizar">Visualizar página completa</a><a href="/login">Acesso à plataforma do consultor</a></div>}
 </section>;
}
