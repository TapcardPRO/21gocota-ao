"use client";
import {useEffect,useState} from "react";
export default function ProfileEditor(){
 const [p,setP]=useState<any>(null),[msg,setMsg]=useState(""),[busy,setBusy]=useState(false);
 useEffect(()=>{fetch("/api/me").then(r=>r.json()).then(x=>setP(x.profile||{})).catch(()=>setMsg("Falha ao carregar perfil."));},[]);
 function change(k:string,v:string){setP((x:any)=>({...x,[k]:v}));}
 async function save(e:React.FormEvent){e.preventDefault();setBusy(true);setMsg("");try{const r=await fetch("/api/me",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(p)});const j=await r.json();if(!r.ok)throw Error(j.error);setP(j.profile);setMsg("Perfil atualizado com sucesso.");}catch(e:any){setMsg(e.message||"Erro ao salvar.");}finally{setBusy(false);}}
 if(!p)return <div className="setup-card">Carregando seu perfil…</div>;
 return <section className="setup-card"><span className="eyebrow">PERSONALIZE SUA PÁGINA</span><h3>Dados do seu site</h3><form className="profile-form" onSubmit={save}>
 {([["full_name","Nome profissional"],["slug","Endereço exclusivo (slug)"],["whatsapp","WhatsApp com DDD"],["photo_url","Link da sua foto"],["instagram_url","Instagram"],["facebook_url","Facebook"],["bio","Apresentação profissional"]] as const).map(([k,label])=><label key={k}>{label}{k==="bio"?<textarea value={p[k]||""} onChange={e=>change(k,e.target.value)} rows={3}/>:<input value={p[k]||""} onChange={e=>change(k,e.target.value)} required={k==="full_name"||k==="slug"}/>}</label>)}
 <button disabled={busy}>{busy?"Salvando…":"Salvar meu site"}</button>{msg&&<small>{msg}</small>}
 </form>{p.slug&&<p className="muted">Seu endereço: /{p.slug}</p>}</section>;
}
