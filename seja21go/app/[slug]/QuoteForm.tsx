"use client";
import {useState} from "react";
import {ArrowRight,CheckCircle2} from "lucide-react";
export default function QuoteForm({slug,whatsapp}:{slug:string;whatsapp?:string|null}){
 const [msg,setMsg]=useState(""),[busy,setBusy]=useState(false);
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setMsg("");const form=e.currentTarget;const body=Object.fromEntries(new FormData(form).entries());
  try{
   const r=await fetch("/api/public/"+slug+"/leads",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
   const j=await r.json();if(!r.ok)throw Error(j.error||"Não foi possível enviar sua cotação.");
   window.dispatchEvent(new Event("meta-pixel-lead"));
   const phone=String(whatsapp||"").replace(/\\D/g,"");
   if(phone){const text=encodeURIComponent("Olá, "+body.name+"! Acabei de solicitar uma cotação pelo seu site.\
Veículo: "+[body.vehicle_type,body.vehicle_model,body.vehicle_year].filter(Boolean).join(" ")+"\
Placa: "+(body.plate||"Não informada")+"\
Passagem por leilão, sinistro ou ex-táxi: "+body.auction_or_claim+"\
Uso como táxi ou aplicativo: "+body.taxi_or_app+"\
Telefone: "+body.phone+"\
Mensagem: "+(body.message||"Sem observações"));window.dispatchEvent(new Event("meta-pixel-contact"));window.location.href="https://wa.me/"+phone+"?text="+text;setMsg("Cotação registrada. Abrindo o WhatsApp do consultor…");}
   else setMsg("Cotação registrada, mas o consultor ainda não cadastrou um WhatsApp válido.");
   form.reset();
  }catch(e:any){setMsg(e.message||"Não foi possível enviar.");}finally{setBusy(false);}
 }
 return <form className="public-quote-form" onSubmit={submit}>
  <h3>Seus dados</h3>
  <label>Nome completo<input name="name" required minLength={2} placeholder="Como podemos chamar você?"/></label>
  <label>WhatsApp<input name="phone" required placeholder="(21) 99999-9999"/></label>
  <div className="public-form-divider"/>
  <h3>Sobre seu veículo</h3>
  <label>Tipo de veículo<select name="vehicle_type" required defaultValue=""><option value="" disabled>Selecione uma opção</option><option>Carro</option><option>Moto</option><option>SUV</option><option>Especial</option></select></label>
  <label>Modelo<input name="vehicle_model" placeholder="Ex.: Honda Civic"/></label>
  <div className="public-form-row"><label>Ano<input name="vehicle_year" placeholder="Ano"/></label><label>Placa<input name="plate" placeholder="Opcional"/></label></div>
  <fieldset className="public-quote-choice"><legend>O veículo tem passagem por leilão, sinistro ou é ex-táxi?</legend><div><label><input type="radio" name="auction_or_claim" value="Não" defaultChecked required/><span>Não</span></label><label><input type="radio" name="auction_or_claim" value="Sim" required/><span>Sim</span></label></div></fieldset>
  <fieldset className="public-quote-choice"><legend>O veículo vai ser utilizado como táxi ou aplicativo (Uber/99)?</legend><div><label><input type="radio" name="taxi_or_app" value="Não" defaultChecked required/><span>Não</span></label><label><input type="radio" name="taxi_or_app" value="Sim" required/><span>Sim</span></label></div></fieldset>
  <label>Mensagem<textarea name="message" rows={3} placeholder="Observações (opcional)"/></label>
  <button disabled={busy}>{busy?"Enviando solicitação…":"Receber cotação no WhatsApp"} <ArrowRight size={17}/></button>
  {msg&&<p className="public-form-message" role="status"><CheckCircle2 size={16}/>{msg}</p>}
  <small className="public-form-legal">Ao enviar, você solicita contato do consultor para dar continuidade à cotação.</small>
 </form>;
}
