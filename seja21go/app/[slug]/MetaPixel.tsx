"use client";
import {useEffect} from "react";

declare global {
 interface Window { fbq?: (...args:any[])=>void; _fbq?: (...args:any[])=>void }
}

export default function MetaPixel({pixelIds}:{pixelIds:(string|null|undefined)[]}){
 useEffect(()=>{
  const ids=Array.from(new Set([process.env.NEXT_PUBLIC_META_PIXEL_ID,...pixelIds].map(x=>String(x||"").trim()).filter(x=>/^\\d{5,30}$/.test(x))));
  if(!ids.length)return;
  const w=window;
  if(!w.fbq){
   const fbq:any=function(...args:any[]){if(fbq.callMethod)fbq.callMethod.apply(fbq,args);else fbq.queue.push(args)};
   fbq.queue=[];fbq.loaded=true;fbq.version="2.0";w.fbq=fbq;w._fbq=fbq;
   const script=document.createElement("script");script.async=true;script.src="https://connect.facebook.net/en_US/fbevents.js";
   document.head.appendChild(script);
  }
  ids.forEach(id=>{w.fbq?.("init",id);w.fbq?.("track","PageView")});
  const lead=()=>ids.forEach(id=>w.fbq?.("track","Lead"));
  window.addEventListener("meta-pixel-lead",lead);
  return ()=>window.removeEventListener("meta-pixel-lead",lead);
 },[pixelIds.join(",")]);
 return null;
}
