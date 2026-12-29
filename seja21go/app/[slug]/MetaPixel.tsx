"use client";
import {useEffect} from "react";

declare global {
 interface Window { fbq?: (...args:any[])=>void; _fbq?: (...args:any[])=>void }
}

export default function MetaPixel({pixelIds}:{pixelIds:(string|null|undefined)[]}){
 useEffect(()=>{
  // Cada página pública utiliza exclusivamente o Pixel cadastrado pelo próprio consultor.
  const ids=Array.from(new Set(pixelIds.map(x=>String(x||"").trim()).filter(x=>/^\d{5,30}$/.test(x))));
  if(!ids.length)return;
  const w=window;
  if(!w.fbq){
   const fbq:any=function(...args:any[]){if(fbq.callMethod)fbq.callMethod.apply(fbq,args);else fbq.queue.push(args)};
   fbq.queue=[];fbq.loaded=true;fbq.version="2.0";w.fbq=fbq;w._fbq=fbq;
   const script=document.createElement("script");script.async=true;script.src="https://connect.facebook.net/en_US/fbevents.js";
   document.head.appendChild(script);
  }
  ids.forEach(id=>{w.fbq?.("init",id);w.fbq?.("track","PageView")});
  const lead=()=>ids.forEach(()=>w.fbq?.("track","Lead"));
  const handleClick=(event:MouseEvent)=>{
   const target=event.target as HTMLElement|null;
   const link=target?.closest("a[href]") as HTMLAnchorElement|null;
   if(!link)return;
   try{const url=new URL(link.href);if(["wa.me","www.wa.me","api.whatsapp.com","web.whatsapp.com"].includes(url.hostname))ids.forEach(()=>w.fbq?.("track","Contact"));}catch{}
  };
  const contact=()=>ids.forEach(()=>w.fbq?.("track","Contact"));
  document.addEventListener("click",handleClick,true);
  window.addEventListener("meta-pixel-lead",lead);
  window.addEventListener("meta-pixel-contact",contact);
  return ()=>{
   document.removeEventListener("click",handleClick,true);
   window.removeEventListener("meta-pixel-lead",lead);
   window.removeEventListener("meta-pixel-contact",contact);
  };
 },[pixelIds.join(",")]);
 return null;
}
