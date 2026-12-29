"use client";
import {useEffect} from "react";
export default function PublicVisualEdits({slug}:{slug:string}){
 useEffect(()=>{
  let active=true;
  fetch("/api/public/"+encodeURIComponent(slug)+"/visual-edits",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(data=>{
   if(!active||!data?.edits?.elements)return;
   for(const [selector,edit] of Object.entries(data.edits.elements) as [string,any][]){
    let el:Element|null=null;try{el=document.querySelector(selector)}catch{}if(!el)continue;
    if(typeof edit.text==="string")el.textContent=edit.text;
    if(typeof edit.src==="string"&&el instanceof HTMLImageElement)el.src=edit.src;
    if(typeof edit.x==="number"||typeof edit.y==="number")(el as HTMLElement).style.translate=(edit.x||0)+"px "+(edit.y||0)+"px";
   }
  }).catch(()=>{});
  return()=>{active=false};
 },[slug]);
 return null;
}
