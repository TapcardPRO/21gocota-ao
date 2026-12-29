"use client";

import {useEffect,useState} from "react";
import {consultantPortraitWatermark} from "./consultantPortrait";
import {X,ShieldCheck} from "lucide-react";
import QuoteForm from "./QuoteForm";

export default function QuoteModal({slug,whatsapp}:{slug:string;whatsapp?:string|null}){
 const [open,setOpen]=useState(false);
 useEffect(()=>{
  const handleClick=(event:MouseEvent)=>{
   const target=event.target as Element|null;
   const trigger=target?.closest('a[href="#cotacao"]');
   if(!trigger)return;
   event.preventDefault();
   setOpen(true);
  };
  document.addEventListener("click",handleClick);
  return ()=>document.removeEventListener("click",handleClick);
 },[]);
 useEffect(()=>{
  if(!open)return;
  const previous=document.body.style.overflow;
  document.body.style.overflow="hidden";
  const onKey=(event:KeyboardEvent)=>{if(event.key==="Escape")setOpen(false)};
  window.addEventListener("keydown",onKey);
  return ()=>{document.body.style.overflow=previous;window.removeEventListener("keydown",onKey)};
 },[open]);
 if(!open)return null;
 return <div className="quote-modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setOpen(false)}}>
  <section className="quote-modal-card" role="dialog" aria-modal="true" aria-labelledby="quote-modal-title" style={{backgroundImage:"linear-gradient(rgba(7,27,53,.58),rgba(7,27,53,.76)),url("+consultantPortraitWatermark+")",backgroundSize:"cover",backgroundPosition:"center 12%"}}>
   <button className="quote-modal-close" type="button" aria-label="Fechar simulação" onClick={()=>setOpen(false)}><X size={21}/></button>
   <div className="quote-modal-heading"><span><ShieldCheck size={16}/> SIMULAÇÃO GRATUITA</span><h2 id="quote-modal-title">Faça sua cotação</h2><p>Preencha os dados para receber o atendimento do consultor 21 Go.</p></div>
   <QuoteForm slug={slug} whatsapp={whatsapp}/>
  </section>
 </div>;
}
