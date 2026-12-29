"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import {upload} from "@vercel/blob/client";

type Consultant={id:string;full_name:string;slug:string};
type Edit={text?:string;src?:string;x?:number;y?:number};
type Edits={elements:Record<string,Edit>};
function selectorFor(el:Element,doc:Document){
 const parts:string[]=[];let node:Element|null=el;
 while(node&&node!==doc.body){
  const tag=node.tagName.toLowerCase();
  const parent: Element | null = node.parentElement;
  if(!parent){parts.unshift(tag);break;}
  const currentTag = node.tagName;
  const siblings: Element[] = Array.from(parent.children as HTMLCollectionOf<Element>)
   .filter((sibling: Element) => sibling.tagName === currentTag);
  parts.unshift(tag+":nth-of-type("+(siblings.indexOf(node)+1)+")");
  node=parent;
 }
 return "body > "+parts.join(" > ");
}
function applyEdits(doc:Document,edits:Edits){
 for(const [selector,edit] of Object.entries(edits.elements||{})){
  let el:Element|null=null;try{el=doc.querySelector(selector)}catch{}
  if(!el)continue;
  if(typeof edit.text==="string")el.textContent=edit.text;
  if(typeof edit.src==="string"&&el instanceof HTMLImageElement)el.src=edit.src;
  if(typeof edit.x==="number"||typeof edit.y==="number"){
   const html=el as HTMLElement;html.style.translate=(edit.x||0)+"px "+(edit.y||0)+"px";
  }
 }
}
export default function SiteVisualEditor({consultants}:{consultants:Consultant[]}){
 const [slug,setSlug]=useState(consultants[0]?.slug||"");
 const [edits,setEdits]=useState<Edits>({elements:{}});
 const [selected,setSelected]=useState<{selector:string;tag:string;kind:"text"|"image";text:string;src:string}|null>(null);
 const [busy,setBusy]=useState(false),[message,setMessage]=useState("Escolha um elemento na prévia para editar.");
 const [draftText,setDraftText]=useState("");
 const frame=useRef<HTMLIFrameElement>(null);
 const fileInput=useRef<HTMLInputElement>(null);
 const drag=useRef<{el:HTMLElement;startX:number;startY:number;originX:number;originY:number;selector:string}|null>(null);
 const history=useRef<Edits[]>([]);
 const loadEdits=useCallback(async()=>{
  if(!slug)return;
  const r=await fetch("/api/admin/site-edits?slug=global",{cache:"no-store"});
  const j=await r.json();if(!r.ok)throw Error(j.error||"Não foi possível carregar as edições.");
  const next=j.edits||{elements:{}};setEdits(next);
  const doc=frame.current?.contentDocument;if(doc)applyEdits(doc,next);
 },[slug]);
 useEffect(()=>{if(!slug&&consultants[0]?.slug)setSlug(consultants[0].slug);},[slug,consultants]);
 useEffect(()=>{loadEdits().catch(e=>setMessage(e.message));},[loadEdits]);
 useEffect(()=>{const doc=frame.current?.contentDocument;if(doc)applyEdits(doc,edits);},[edits]);
 const save=useCallback(async(next:Edits)=>{
  history.current=[...history.current.slice(-49),edits];
  setBusy(true);setMessage("Salvando alterações…");
  try{const r=await fetch("/api/admin/site-edits",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({slug:"global",edits:next})});const j=await r.json();if(!r.ok)throw Error(j.error||"Falha ao salvar.");setEdits(next);setMessage("Padrão global salvo e aplicado a todos os consultores.");}
  catch(e:any){setMessage(e.message||"Erro ao salvar.");}
  finally{setBusy(false);}
 },[slug]);
 const undo=async()=>{
  if(busy||!history.current.length)return;
  const previous=history.current[history.current.length-1];
  setBusy(true);setMessage("Desfazendo última alteração…");
  try{
   const r=await fetch("/api/admin/site-edits",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({slug:"global",edits:previous})});
   const j=await r.json();if(!r.ok)throw Error(j.error||"Não foi possível desfazer.");
   history.current=history.current.slice(0,-1);setEdits(previous);
   const doc=frame.current?.contentDocument;if(doc)applyEdits(doc,previous);
   setMessage("Última alteração desfeita para todos os consultores.");
  }catch(e:any){setMessage(e.message||"Erro ao desfazer.");}
  finally{setBusy(false);}
 };
 const updateEdit=(selector:string,patch:Edit)=>{
  const next:Edits={elements:{...edits.elements,[selector]:{...(edits.elements[selector]||{}),...patch}}};
  setEdits(next);const doc=frame.current?.contentDocument;let el:Element|null=null;try{el=doc?.querySelector(selector)||null}catch{}
  if(el){if(patch.text!==undefined)el.textContent=patch.text;if(patch.src&&el instanceof HTMLImageElement)el.src=patch.src;if(patch.x!==undefined||patch.y!==undefined)(el as HTMLElement).style.translate=(patch.x||0)+"px "+(patch.y||0)+"px";}
  return next;
 };
 const handleFrame=()=>{
  const doc=frame.current?.contentDocument;if(!doc)return;
  applyEdits(doc,edits);
  doc.documentElement.classList.add("visual-editor-active");
  const style=doc.createElement("style");style.textContent=`
   .visual-editor-active [data-ve-selected]{outline:3px solid #ff8a22!important;outline-offset:3px!important;cursor:move!important}
   .visual-editor-active body{cursor:default}
   .visual-editor-active img{cursor:pointer}
   .visual-editor-active [contenteditable=true]{outline:2px dashed #ff8a22!important;outline-offset:3px}
  `;doc.head.appendChild(style);
  const onClick=(event:MouseEvent)=>{
   const target=event.target as Element|null;if(!target||target.closest("a")&&target.closest("a")?.getAttribute("href")==="#")event.preventDefault();
   event.preventDefault();event.stopPropagation();
   const image=target?.closest("img") as HTMLImageElement|null;
   const el=(image||target?.closest("h1,h2,h3,h4,p,span,b,strong,small,button,a,li,summary,label")||target) as HTMLElement|null;
   if(!el||el===doc.body||el.tagName==="SVG"||el.closest("script,style"))return;
   doc.querySelectorAll("[data-ve-selected]").forEach(x=>x.removeAttribute("data-ve-selected"));
   el.setAttribute("data-ve-selected","true");
   const selector=selectorFor(el,doc),kind=image?"image":"text";
   const current=edits.elements[selector]||{};
   setSelected({selector,tag:el.tagName.toLowerCase(),kind,text:current.text??el.innerText??el.textContent??"",src:current.src??(image?.src||"")});
   setDraftText(current.text??el.innerText??el.textContent??"");
   if(kind==="text"){el.setAttribute("contenteditable","true");(el as HTMLElement).focus();}
  };
  const onBlur=(event:FocusEvent)=>{
   const el=event.target as HTMLElement;if(!el?.hasAttribute("contenteditable"))return;
   el.removeAttribute("contenteditable");const selector=selectorFor(el,doc);
   const next:Edits={elements:{...edits.elements,[selector]:{...(edits.elements[selector]||{}),text:el.innerText}}};
   setEdits(next);setSelected(s=>s?.selector===selector?{...s,text:el.innerText}:s);
   void save(next);
  };
  const onDown=(event:PointerEvent)=>{
   const el=(event.target as Element|null)?.closest("[data-ve-selected]") as HTMLElement|null;if(!el||event.button!==0)return;
   const selector=selectorFor(el,doc),existing=edits.elements[selector]||{};
   drag.current={el,startX:event.clientX,startY:event.clientY,originX:existing.x||0,originY:existing.y||0,selector};
   el.setPointerCapture?.(event.pointerId);
  };
  const onMove=(event:PointerEvent)=>{
   if(!drag.current)return;const d=drag.current;const x=Math.round(d.originX+event.clientX-d.startX),y=Math.round(d.originY+event.clientY-d.startY);
   d.el.style.translate=x+"px "+y+"px";
  };
  const onUp=()=>{
   if(!drag.current)return;const d=drag.current;const matrix=d.el.style.translate.split(" ");const x=parseFloat(matrix[0])||0,y=parseFloat(matrix[1])||0;
   const next:Edits={elements:{...edits.elements,[d.selector]:{...(edits.elements[d.selector]||{}),x,y}}};
   drag.current=null;setEdits(next);void save(next);
  };
  doc.addEventListener("click",onClick,true);doc.addEventListener("focusout",onBlur,true);
  doc.addEventListener("pointerdown",onDown,true);doc.addEventListener("pointermove",onMove,true);doc.addEventListener("pointerup",onUp,true);
  (doc as any).__veCleanup=()=>{doc.removeEventListener("click",onClick,true);doc.removeEventListener("focusout",onBlur,true);doc.removeEventListener("pointerdown",onDown,true);doc.removeEventListener("pointermove",onMove,true);doc.removeEventListener("pointerup",onUp,true);};
 };
 async function replaceImage(file?:File){
  if(!file||!selected||selected.kind!=="image")return;
  setBusy(true);setMessage("Enviando imagem…");
  try{
   const name=file.name.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-zA-Z0-9._-]/g,"-");
   const blob=await upload("site/global/"+Date.now()+"-"+name,file,{access:"public",handleUploadUrl:"/api/media/upload"});
   const next=updateEdit(selected.selector,{src:blob.url});setSelected(s=>s?{...s,src:blob.url}:s);await save(next);
  }catch(e:any){setMessage(e.message||"Não foi possível enviar a imagem.");}
  finally{setBusy(false);if(fileInput.current)fileInput.current.value="";}
 }
 function saveText(){if(!selected)return;const next=updateEdit(selected.selector,{text:draftText});void save(next);}
 return <section className="site-visual-editor">
  <div className="site-editor-toolbar">
   <div><span className="eyebrow">EDITOR VISUAL DA PÁGINA</span><h2>Edite seu site clicando nele</h2><p>As alterações salvas aqui viram padrão para todos os consultores, atuais e futuros. A seleção abaixo serve apenas para visualizar a página.</p></div>
   <label className="site-editor-site-select">Prévia do consultor<select value={slug} onChange={e=>{setSlug(e.target.value);setSelected(null);}}>{consultants.map(c=><option key={c.id} value={c.slug}>{c.full_name} · /{c.slug}</option>)}</select></label>
  </div>
  <div className="site-editor-workspace">
   <div className="site-editor-preview"><div className="site-editor-preview-head"><b>PRÉVIA INTERATIVA</b><span>Arraste para mover · clique para editar</span><a href={slug?"/"+slug:"/"} target="_blank" rel="noreferrer">Abrir página ↗</a></div>
    {slug?<iframe key={slug} ref={frame} src={"/"+slug+"?visualEditor=1"} onLoad={handleFrame} title="Editor visual da página pública"/>:<div className="admin-empty">Cadastre um consultor para editar a página.</div>}
   </div>
   <aside className="site-editor-properties"><span className="eyebrow">PROPRIEDADES</span><h3>{selected?selected.tag.toUpperCase():"Nenhum elemento selecionado"}</h3>
    {!selected?<p>Clique em um texto, imagem ou logo na prévia para abrir as opções de edição.</p>:selected.kind==="image"?<>
     <img className="site-editor-image-preview" src={selected.src} alt="Elemento selecionado"/>
     <button type="button" onClick={()=>fileInput.current?.click()} disabled={busy}>↑ Substituir imagem / logo</button>
     <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden onChange={e=>replaceImage(e.target.files?.[0])}/>
     <p>Formatos: PNG, JPG, WebP ou SVG. Até 10 MB.</p>
    </>:<>
     <label>Texto<textarea rows={6} value={draftText} onChange={e=>setDraftText(e.target.value)}/></label>
     <button type="button" onClick={saveText} disabled={busy}>Salvar texto</button>
    </>}
    <div className="site-editor-status" role="status">{busy?"Processando…":message}</div>
    <button className="site-editor-undo" type="button" onClick={undo} disabled={busy||history.current.length===0}><span aria-hidden="true">↶</span> Desfazer última edição</button>
    <button className="site-editor-save" type="button" onClick={()=>save(edits)} disabled={busy}>Salvar e publicar tudo</button>
    <button className="site-editor-reset" type="button" onClick={async()=>{if(!confirm("Remover todas as alterações do padrão global?"))return;await save({elements:{}});setSelected(null);}}>Desfazer todas as edições</button>
   </aside>
  </div>
 </section>;
}
