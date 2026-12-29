"use client";
import { useEffect, useState } from "react";
import Cropper from "react-easy-crop";
import { upload } from "@vercel/blob/client";
import { convertMovToMp4 } from "./convertMovToMp4";

type MediaField = "photo_url" | "hero_media_url";
type Area = { x:number; y:number; width:number; height:number };
const createImage=(url:string)=>new Promise<HTMLImageElement>((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=url;});
async function makeCroppedFile(source:string,area:Area,rotation:number,name:string){
  const image=await createImage(source);
  const radians=rotation*Math.PI/180;
  const rotatedWidth=Math.abs(Math.cos(radians)*image.width)+Math.abs(Math.sin(radians)*image.height);
  const rotatedHeight=Math.abs(Math.cos(radians)*image.height)+Math.abs(Math.sin(radians)*image.width);
  const rotated=document.createElement("canvas");
  rotated.width=Math.round(rotatedWidth);rotated.height=Math.round(rotatedHeight);
  const ctx=rotated.getContext("2d");if(!ctx)throw new Error("Não foi possível preparar a imagem.");
  ctx.translate(rotated.width/2,rotated.height/2);ctx.rotate(radians);ctx.drawImage(image,-image.width/2,-image.height/2);
  const output=document.createElement("canvas");output.width=Math.max(1,Math.round(area.width));output.height=Math.max(1,Math.round(area.height));
  const out=output.getContext("2d");if(!out)throw new Error("Não foi possível recortar a imagem.");
  out.drawImage(rotated,area.x,area.y,area.width,area.height,0,0,output.width,output.height);
  const blob=await new Promise<Blob>((resolve,reject)=>output.toBlob(b=>b?resolve(b):reject(new Error("Falha ao gerar a imagem recortada.")),"image/jpeg",.92));
  return new File([blob],name.replace(/\.[^.]+$/,"")+".jpg",{type:"image/jpeg"});
}
export default function ProfileEditor() {
  const [p,setP]=useState<any>(null),[msg,setMsg]=useState(""),[busy,setBusy]=useState(false),[uploading,setUploading]=useState<MediaField|null>(null),[progress,setProgress]=useState(0),[siteUrl,setSiteUrl]=useState("");
  const [cropSource,setCropSource]=useState(""),[cropTarget,setCropTarget]=useState<MediaField|null>(null),[cropName,setCropName]=useState("foto"),[crop,setCrop]=useState({x:0,y:0}),[zoom,setZoom]=useState(1),[rotation,setRotation]=useState(0),[croppedArea,setCroppedArea]=useState<Area|null>(null),[cropBusy,setCropBusy]=useState(false);

  useEffect(()=>{fetch("/api/me").then(r=>r.json()).then(x=>setP(x.profile||{})).catch(()=>setMsg("Falha ao carregar perfil."));},[]);
  useEffect(()=>{if(p?.slug)setSiteUrl(window.location.origin+"/"+p.slug);},[p?.slug]);
  function change(k:string,v:string){setP((x:any)=>({...x,[k]:v}));}

  function chooseImage(file:File|undefined,target:MediaField){
    if(!file)return;
    if(!["image/jpeg","image/png","image/webp","image/gif"].includes(file.type)){setMsg("Escolha uma imagem JPG, PNG, WebP ou GIF.");return;}
    if(file.size>10*1024*1024){setMsg("A imagem deve ter até 10 MB.");return;}
    const url=URL.createObjectURL(file);setCropSource(url);setCropTarget(target);setCropName(file.name);setCrop({x:0,y:0});setZoom(1);setRotation(0);setCroppedArea(null);setMsg("");
  }
  function closeCrop(){if(cropSource)URL.revokeObjectURL(cropSource);setCropSource("");setCropTarget(null);setCroppedArea(null);}
  async function confirmCrop(){
    if(!cropSource||!cropTarget||!croppedArea)return;
    setCropBusy(true);
    try{
      const file=await makeCroppedFile(cropSource,croppedArea,rotation,cropName);
      closeCrop();
      await uploadMedia(file,cropTarget);
    }catch(error:any){setMsg(error?.message||"Não foi possível recortar a imagem.");}
    finally{setCropBusy(false);}
  }
  async function uploadMedia(file:File|undefined,target:MediaField){
    if(!file)return;
    const isVideo=target==="hero_media_url"&&p?.hero_media_type==="video";
    const isMov=file.type==="video/quicktime"||/\.mov$/i.test(file.name);
    if(isVideo&&!["video/mp4","video/webm","video/quicktime"].includes(file.type)&&!isMov){setMsg("Escolha um vídeo MP4, WebM ou MOV.");return;}
    const limit=isVideo?50:10;if(file.size>limit*1024*1024){setMsg(`O arquivo deve ter até ${limit} MB.`);return;}
    setUploading(target);setProgress(0);
    try{
      let uploadFile=file;
      if(isVideo&&isMov){
        setMsg("Preparando o conversor de vídeo no navegador…");
        uploadFile=await convertMovToMp4(file,value=>{setProgress(Math.round(value*0.7));setMsg(`Convertendo MOV para MP4… ${value}%`);});
      }
      const safeName=uploadFile.name.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-zA-Z0-9._-]/g,"-");
      setMsg(isMov?"Conversão concluída. Enviando MP4…":"Enviando arquivo para a biblioteca…");
      const blob=await upload(`consultants/${target}/${Date.now()}-${safeName}`,uploadFile,{access:"public",handleUploadUrl:"/api/media/upload",onUploadProgress:event=>setProgress((isMov?70:0)+Math.round(event.percentage*(isMov?0.3:1)))});
      setP((x:any)=>({...x,[target]:blob.url}));setMsg("Arquivo enviado! Confira a prévia e clique em “Salvar meu site”.");
    }catch(error:any){setMsg(error?.message||"Não foi possível converter ou enviar o vídeo. Tente um MOV menor ou MP4.");}
    finally{setUploading(null);setProgress(0);}
  }
  async function copyLink(){try{await navigator.clipboard.writeText(siteUrl);setMsg("Link do seu site copiado!");}catch{setMsg("Não foi possível copiar automaticamente. Selecione e copie o endereço.");}}
  async function shareLink(){if(navigator.share){try{await navigator.share({title:"Meu site 21 Go",text:"Acesse minha página e faça uma cotação:",url:siteUrl});}catch{}}else await copyLink();}
  async function save(e:React.FormEvent){e.preventDefault();setBusy(true);setMsg("");try{const r=await fetch("/api/me",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(p)});const j=await r.json();if(!r.ok)throw Error(j.error);setP(j.profile);setMsg("Perfil atualizado com sucesso!");}catch(e:any){setMsg(e.message||"Erro ao salvar.");}finally{setBusy(false);}}
  if(!p)return <div className="setup-card">Carregando seu perfil…</div>;

  return <section className="setup-card" id="perfil">
    <span className="eyebrow">PERSONALIZE SUA PÁGINA</span><h3>Configure seu site profissional</h3>
    <div className="profile-preview"><div className="preview-top"><span className="eyebrow">PRÉVIA DA SUA PÁGINA</span><span className="preview-live">Atualizada enquanto você edita</span></div><div className="preview-identity">{p.photo_url?<img src={p.photo_url} alt="Prévia da foto do consultor"/>:<div className="preview-placeholder">Sua foto</div>}<div><strong>{p.full_name||"Seu nome profissional"}</strong><p>{p.bio||"Sua apresentação aparecerá aqui."}</p></div></div><div className="preview-cta">Solicite uma cotação</div></div>
    <form className="profile-form" onSubmit={save}>
      {([["full_name","Nome profissional"],["slug","Endereço exclusivo (slug)"],["whatsapp","WhatsApp com DDD"],["instagram_url","Instagram"],["facebook_url","Facebook"],["bio","Apresentação profissional"]] as const).map(([k,label])=><label key={k}>{label}{k==="bio"?<textarea value={p[k]||""} onChange={e=>change(k,e.target.value)} rows={3}/>:<input value={p[k]||""} onChange={e=>change(k,e.target.value)} required={k==="full_name"||k==="slug"}/>}</label>)}
      <label>Foto do perfil<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={!!uploading} onChange={e=>chooseImage(e.target.files?.[0],"photo_url")}/><small>Escolha na galeria ou nos arquivos. Você poderá recortar e girar antes de enviar.</small></label>
      {p.photo_url&&<div className="photo-actions"><img src={p.photo_url} alt="Foto selecionada"/><button type="button" className="remove-photo" onClick={()=>change("photo_url","")}>Remover foto</button></div>}
      <div className="media-settings"><span className="eyebrow">ABERTURA DA SUA PÁGINA</span><h4>Escolha uma imagem ou vídeo de destaque</h4>
        <label>Tipo de mídia<select value={p.hero_media_type||"none"} onChange={e=>setP((x:any)=>({...x,hero_media_type:e.target.value==="none"?null:e.target.value,hero_media_url:""}))}><option value="none">Sem mídia de abertura</option><option value="image">Imagem</option><option value="video">Vídeo</option></select></label>
        {p.hero_media_type==="image"&&<><label>Selecionar imagem de destaque<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={!!uploading} onChange={e=>chooseImage(e.target.files?.[0],"hero_media_url")}/><small>Recorte horizontal, com ajuste de posição, zoom e rotação antes do envio.</small></label>{p.hero_media_url&&<div className="hero-preview"><img src={p.hero_media_url} alt="Imagem de abertura selecionada"/><button type="button" className="remove-photo" onClick={()=>change("hero_media_url","")}>Remover imagem</button></div>}</>}
        {p.hero_media_type==="video"&&<><label>Selecionar vídeo da galeria ou dos arquivos<input type="file" accept="video/mp4,video/webm,video/quicktime" disabled={!!uploading} onChange={e=>uploadMedia(e.target.files?.[0],"hero_media_url")}/><small>MP4, WebM ou MOV. Até 50 MB. O vídeo será exibido em formato vertical 9:16.</small></label>{p.hero_media_url&&<div className="hero-preview"><video src={p.hero_media_url} controls playsInline/><button type="button" className="remove-photo" onClick={()=>change("hero_media_url","")}>Remover vídeo</button></div>}</>}
      </div>
      {uploading&&<div className="upload-status" role="status">Enviando… {progress}%</div>}
      <button disabled={busy||!!uploading}>{busy?"Salvando…":uploading?"Enviando mídia…":"Salvar meu site"}</button>{msg&&<small role="status">{msg}</small>}
    </form>
    {p.slug&&<div className="site-address"><strong>SEU SITE ESTÁ AQUI</strong><p>Este é o link exclusivo para enviar aos seus clientes:</p><div className="share-url">{siteUrl}</div><div className="share-actions"><button type="button" onClick={copyLink}>Copiar link</button><button type="button" className="share-secondary" onClick={shareLink}>Compartilhar site</button></div><a href={siteUrl} target="_blank" rel="noreferrer">Abrir meu site ↗</a><a href="/painel/visualizar">Visualizar página de configuração</a><a href="/login">Acesso à plataforma do consultor</a></div>}
    {cropSource&&<div className="crop-modal-backdrop" role="presentation"><div className="crop-modal" role="dialog" aria-modal="true" aria-labelledby="crop-title">
      <div className="crop-modal-head"><div><span className="eyebrow">AJUSTE DA IMAGEM</span><h3 id="crop-title">Posicione sua foto</h3></div><button type="button" className="crop-close" onClick={closeCrop} aria-label="Fechar">×</button></div>
      <p className="crop-help">Arraste para posicionar, use o zoom e gire até ficar do jeito que deseja.</p>
      <div className="crop-stage"><Cropper image={cropSource} crop={crop} zoom={zoom} rotation={rotation} aspect={cropTarget==="photo_url"?1:16/9} onCropChange={setCrop} onZoomChange={setZoom} onRotationChange={setRotation} onCropComplete={(_,pixels)=>setCroppedArea(pixels)} /></div>
      <div className="crop-controls"><label>Zoom <input type="range" min={1} max={3} step={0.05} value={zoom} onChange={e=>setZoom(Number(e.target.value))}/></label><div className="crop-rotate"><button type="button" onClick={()=>setRotation(r=>(r-90+360)%360)}>↶ Girar -90°</button><button type="button" onClick={()=>setRotation(r=>(r+90)%360)}>Girar +90° ↷</button></div></div>
      <div className="crop-actions"><button type="button" className="crop-cancel" onClick={closeCrop}>Cancelar</button><button type="button" disabled={!croppedArea||cropBusy} onClick={confirmCrop}>{cropBusy?"Preparando…":"Confirmar recorte"}</button></div>
    </div></div>}
  </section>;
}
