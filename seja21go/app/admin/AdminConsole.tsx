"use client";
import {useEffect,useMemo,useState} from "react";
import type {FormEvent} from "react";
import SiteVisualEditor from "./SiteVisualEditor";

type Consultant={id:string;auth_user_id:string;full_name:string;slug:string;whatsapp?:string|null;active:boolean;license_status?:string|null;expires_at?:string|null;leads_count?:number};
type Lead={id:string;customer_name:string;phone:string;vehicle_type?:string;vehicle_model?:string;vehicle_year?:string;plate?:string;message?:string;status?:string;created_at:string;consultant_name:string;consultant_slug:string};
type Stats={consultants:number;active_consultants:number;active_licenses:number;leads:number;month_leads:number;pending_licenses:number};
type FinanceTx={id:string;category:string;description:string;amount_cents:number;status:"paid"|"pending"|"cancelled";paid_at?:string|null;created_at:string;consultant_id?:string|null;consultant_name?:string|null};
type FinanceSummary={received_cents:number;billed_cents:number;pending_income_cents:number;paid_entries:number;pending_entries:number;paid_entries_month:number;received_month_cents:number};
const tabs=[["overview","Visão geral"],["consultants","Consultores"],["leads","Cotações e leads"],["finance","Financeiro"],["editor","Editor visual"]] as const;

export default function AdminConsole(){
 const [tab,setTab]=useState<string>("overview");
 const [rows,setRows]=useState<Consultant[]>([]);
 const [leads,setLeads]=useState<Lead[]>([]);
 const [financeRows,setFinanceRows]=useState<FinanceTx[]>([]);
 const [finance,setFinance]=useState<FinanceSummary|null>(null);
 const [financeConsultants,setFinanceConsultants]=useState({consultants_total:0,consultants_active:0,consultants_paid:0});
 const [financeForm,setFinanceForm]=useState({category:"Licença do sistema",description:"",amount:"",status:"paid",consultant_id:""});
 const [showFinanceForm,setShowFinanceForm]=useState(false);
 const [stats,setStats]=useState<Stats|null>(null);
 const [loading,setLoading]=useState(true),[error,setError]=useState(""),[notice,setNotice]=useState(""),[busy,setBusy]=useState("");
 const [search,setSearch]=useState("");
 const [showForm,setShowForm]=useState(false);
 const [form,setForm]=useState({full_name:"",email:"",password:"",slug:"",whatsapp:""});
 async function load(){
  setLoading(true);setError("");
  try{
   const [a,b,d]=await Promise.all([fetch("/api/admin/consultants"),fetch("/api/admin/leads"),fetch("/api/admin/finance")]);
   const ja=await a.json(),jb=await b.json(),jd=await d.json();
   if(!a.ok)throw Error(ja.error||"Não foi possível carregar os consultores.");
   if(!b.ok)throw Error(jb.error||"Não foi possível carregar as cotações.");
   if(!d.ok)throw Error(jd.error||"Não foi possível carregar o financeiro.");
   setRows(ja.consultants||[]);setStats(ja.stats||null);setLeads(jb.leads||[]);
   setFinance(jd.summary||null);setFinanceRows(jd.transactions||[]);setFinanceConsultants(jd.consultants||{consultants_total:0,consultants_active:0,consultants_paid:0});
  }catch(e:any){setError(e.message||"Falha ao carregar a central.");}
  finally{setLoading(false);}
 }
 useEffect(()=>{load();},[]);
 const filtered=useMemo(()=>rows.filter(x=>[x.full_name,x.slug,x.auth_user_id,x.whatsapp||""].join(" ").toLowerCase().includes(search.toLowerCase())),[rows,search]);
 const filteredLeads=useMemo(()=>leads.filter(x=>[x.customer_name,x.phone,x.plate||"",x.vehicle_model||"",x.consultant_name].join(" ").toLowerCase().includes(search.toLowerCase())),[leads,search]);
 async function saveConsultant(e:FormEvent){
  e.preventDefault();setBusy("create");setError("");setNotice("");
  try{const r=await fetch("/api/admin/consultants",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});const j=await r.json();if(!r.ok)throw Error(j.error||"Não foi possível cadastrar.");setNotice("Conta e acesso do consultor criados com sucesso.");setForm({full_name:"",email:"",password:"",slug:"",whatsapp:""});setShowForm(false);await load();}
  catch(e:any){setError(e.message);}finally{setBusy("");}
 }
 async function saveFinance(e:FormEvent){
  e.preventDefault();setBusy("finance");setError("");setNotice("");
  const cents=Math.round(Number(financeForm.amount.replace(",", "."))*100);
  try{const r=await fetch("/api/admin/finance",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({category:financeForm.category,description:financeForm.description,amount_cents:cents,status:financeForm.status,consultant_id:financeForm.consultant_id||null})});const j=await r.json();if(!r.ok)throw Error(j.error||"Não foi possível registrar o lançamento.");setNotice("Venda do sistema registrada.");setFinanceForm({category:"Licença do sistema",description:"",amount:"",status:"paid",consultant_id:""});setShowFinanceForm(false);await load();}
  catch(e:any){setError(e.message);}finally{setBusy("");}
 }
 async function changeLicense(id:string,status:"active"|"blocked"){
  setBusy(id);setError("");setNotice("");
  try{const r=await fetch("/api/admin/consultants/"+id+"/license",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({status})});const j=await r.json();if(!r.ok)throw Error(j.error||"Não foi possível atualizar a licença.");setNotice(status==="active"?"Licença ativada por 12 meses.":"Acesso do consultor bloqueado.");await load();}
  catch(e:any){setError(e.message);}finally{setBusy("");}
 }
 const fmt=(v?:string|null)=>v?new Date(v).toLocaleDateString("pt-BR"):"—";
 return <section className="admin-console">
  <div className="admin-toolbar"><div className="admin-tabs">{tabs.map(([id,label])=><button key={id} className={tab===id?"selected":""} onClick={()=>{setTab(id);setSearch("");setError("");}}>{label}</button>)}</div><button className="admin-refresh" onClick={load}>↻ Atualizar</button></div>
  {error&&<div className="admin-alert error">{error}</div>}{notice&&<div className="admin-alert success">{notice}</div>}
  {loading?<div className="admin-empty">Carregando dados da central…</div>:<>
   {tab==="overview"&&<div className="admin-section"><div className="admin-section-head"><div><span className="eyebrow">RESUMO DA OPERAÇÃO</span><h2>Painel de controle</h2><p>Acompanhe os principais números da plataforma 21 Go.</p></div></div>
    <div className="admin-kpis">{[["Consultores cadastrados",stats?.consultants??rows.length,"Perfis na plataforma"],["Consultores ativos",stats?.active_consultants??0,"Com acesso habilitado"],["Licenças ativas",stats?.active_licenses??0,"Dentro da validade"],["Aguardando aprovação",stats?.pending_licenses??0,"Sem licença ativa"],["Cotações recebidas",stats?.leads??leads.length,"Total registrado"],["Cotações neste mês",stats?.month_leads??0,"Movimentação mensal"]].map(([label,value,sub])=><article key={String(label)}><span>{label}</span><strong>{value}</strong><small>{sub}</small></article>)}</div>
    <div className="admin-quick"><div><h3>Ações administrativas</h3><p>Gerencie o acesso dos consultores e acompanhe as solicitações recebidas.</p></div><button onClick={()=>{setTab("consultants");setShowForm(true);}}>＋ Criar conta de consultor</button><button className="outline" onClick={()=>setTab("leads")}>Ver cotações</button></div>
    <div className="admin-subhead"><h3>Últimos consultores</h3><button className="text-action" onClick={()=>setTab("consultants")}>Ver todos →</button></div><div className="admin-table-wrap"><table><thead><tr><th>Consultor</th><th>Endereço público</th><th>Status</th><th>Licença até</th></tr></thead><tbody>{rows.slice(0,5).map(x=><tr key={x.id}><td><b>{x.full_name}</b></td><td>/{x.slug}</td><td><span className={"status-pill "+(x.active?"is-active":"is-pending")}>{x.active?"Ativo":"Pendente/bloqueado"}</span></td><td>{fmt(x.expires_at)}</td></tr>)}{rows.length===0&&<tr><td colSpan={4}>Nenhum consultor cadastrado ainda.</td></tr>}</tbody></table></div>
   </div>}
   {tab==="consultants"&&<div className="admin-section"><div className="admin-section-head"><div><span className="eyebrow">GESTÃO DE ACESSOS</span><h2>Consultores</h2><p>Crie a conta de acesso do consultor e controle sua licença na plataforma.</p></div><button onClick={()=>setShowForm(!showForm)}>＋ Criar conta de consultor</button></div>
    {showForm&&<form className="admin-create-form" onSubmit={saveConsultant}><h3>Novo consultor</h3><p>O acesso será criado aqui. Informe uma senha inicial com pelo menos 8 caracteres.</p><div className="admin-form-grid"><label>Nome completo<input required value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})} placeholder="Nome do consultor"/></label><label>E-mail de acesso<input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="consultor@email.com"/></label><label>Senha inicial<input required type="password" minLength={8} autoComplete="new-password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Mínimo de 8 caracteres"/></label><label>Endereço do site<input value={form.slug} onChange={e=>setForm({...form,slug:e.target.value})} placeholder="nome-do-consultor"/></label><label>WhatsApp<input value={form.whatsapp} onChange={e=>setForm({...form,whatsapp:e.target.value})} placeholder="(21) 99999-9999"/></label></div><div className="admin-form-actions"><button type="button" className="outline" onClick={()=>setShowForm(false)}>Cancelar</button><button disabled={busy==="create"}>{busy==="create"?"Salvando…":"Cadastrar consultor"}</button></div></form>}
    <div className="admin-list-tools"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar por nome, e-mail, site ou WhatsApp"/><span>{filtered.length} consultor(es)</span></div>
    <div className="admin-table-wrap"><table><thead><tr><th>Consultor</th><th>Site</th><th>Leads</th><th>Licença</th><th>Validade</th><th>Ações</th></tr></thead><tbody>{filtered.map(x=><tr key={x.id}><td><b>{x.full_name}</b><small>ID: {x.auth_user_id}</small></td><td>/{x.slug}</td><td>{x.leads_count??0}</td><td><span className={"status-pill "+(x.license_status==="active"?"is-active":"is-pending")}>{x.license_status==="active"?"Ativa":x.license_status||"Pendente"}</span></td><td>{fmt(x.expires_at)}</td><td className="admin-row-actions"><button disabled={!!busy} onClick={()=>changeLicense(x.id,"active")}>Aprovar / +12 meses</button><button className="danger" disabled={!!busy} onClick={()=>changeLicense(x.id,"blocked")}>Bloquear</button></td></tr>)}{filtered.length===0&&<tr><td colSpan={6}>Nenhum consultor encontrado.</td></tr>}</tbody></table></div>
   </div>}
   {tab==="finance"&&<div className="admin-section"><div className="admin-section-head"><div><span className="eyebrow">VENDAS DA PLATAFORMA</span><h2>Vendas do sistema</h2><p>Controle do que foi vendido aos consultores, o que já foi recebido e o que falta receber.</p></div><button onClick={()=>setShowFinanceForm(!showFinanceForm)}>＋ Registrar venda</button></div>
    <div className="admin-kpis finance-kpis">{[["Total vendido",finance?.billed_cents??0,"Vendas pagas + pendentes"],["Total recebido",finance?.received_cents??0,"Vendas já pagas"],["A receber",finance?.pending_income_cents??0,"Vendas pendentes"],["Recebido neste mês",finance?.received_month_cents??0,"Vendas pagas no mês"],["Vendas concluídas",finance?.paid_entries??0,"Registros pagos"],["Vendas pendentes",finance?.pending_entries??0,"Aguardando pagamento"]].map(([label,value,sub])=><article key={String(label)}><span>{label}</span><strong>{(Number(value)/100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</strong><small>{sub}</small></article>)}</div>
    <div className="admin-finance-counts"><div><span>Consultores cadastrados</span><b>{financeConsultants.consultants_total}</b></div><div><span>Consultores com pagamento registrado</span><b>{financeConsultants.consultants_paid}</b></div><div><span>Vendas pagas</span><b>{finance?.paid_entries??0}</b></div><div><span>Vendas pendentes</span><b>{finance?.pending_entries??0}</b></div></div>
    {showFinanceForm&&<form className="admin-create-form" onSubmit={saveFinance}><h3>Registrar venda do sistema</h3><div className="admin-form-grid"><label>Categoria<select value={financeForm.category} onChange={e=>setFinanceForm({...financeForm,category:e.target.value})}><option>Plano do sistema</option><option>Mensalidade do sistema</option><option>Licença do sistema</option></select></label><label>Descrição<input required value={financeForm.description} onChange={e=>setFinanceForm({...financeForm,description:e.target.value})} placeholder="Identificação do lançamento"/></label><label>Valor (R$)<input required inputMode="decimal" value={financeForm.amount} onChange={e=>setFinanceForm({...financeForm,amount:e.target.value})} placeholder="0,00"/></label><label>Status<select value={financeForm.status} onChange={e=>setFinanceForm({...financeForm,status:e.target.value})}><option value="paid">Pago / recebido</option><option value="pending">Pendente</option><option value="cancelled">Cancelado</option></select></label><label>Consultor comprador<select value={financeForm.consultant_id} onChange={e=>setFinanceForm({...financeForm,consultant_id:e.target.value})}><option value="">Nenhum</option>{rows.map(x=><option key={x.id} value={x.id}>{x.full_name}</option>)}</select></label></div><div className="admin-form-actions"><button type="button" className="outline" onClick={()=>setShowFinanceForm(false)}>Cancelar</button><button disabled={busy==="finance"}>{busy==="finance"?"Salvando…":"Salvar lançamento"}</button></div></form>}
    <div className="admin-subhead"><h3>Movimentações financeiras</h3><span className="admin-list-tools">{financeRows.length} lançamento(s)</span></div><div className="admin-table-wrap"><table><thead><tr><th>Descrição</th><th>Consultor</th><th>Data</th><th>Status</th><th>Valor</th></tr></thead><tbody>{financeRows.map(x=><tr key={x.id}><td><b>{x.description}</b><small>{x.category}</small></td><td>{x.consultant_name||"—"}</td><td>{fmt(x.paid_at||x.created_at)}</td><td><span className={"status-pill "+(x.status==="paid"?"is-active":"is-pending")}>{x.status==="paid"?"Pago":x.status==="pending"?"Pendente":"Cancelado"}</span></td><td><b>{(Number(x.amount_cents)/100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</b></td></tr>)}{financeRows.length===0&&<tr><td colSpan={5}>Nenhuma venda do sistema registrada.</td></tr>}</tbody></table></div>
    <p className="admin-finance-note">Este financeiro registra exclusivamente as vendas do sistema feitas aos consultores. Não inclui adesões de associados, mensalidades de proteção veicular ou despesas da operação.</p>
   </div>}
   {tab==="leads"&&<div className="admin-section"><div className="admin-section-head"><div><span className="eyebrow">ATENDIMENTO COMERCIAL</span><h2>Cotações e leads</h2><p>Acompanhe as solicitações recebidas pelos consultores.</p></div></div>
    <div className="admin-list-tools"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar por cliente, telefone, placa ou consultor"/><span>{filteredLeads.length} cotação(ões)</span></div>
    <div className="admin-table-wrap"><table><thead><tr><th>Cliente</th><th>Veículo</th><th>Placa</th><th>Consultor</th><th>Recebida em</th><th>Status</th></tr></thead><tbody>{filteredLeads.map(x=><tr key={x.id}><td><b>{x.customer_name}</b><small>{x.phone}</small></td><td>{[x.vehicle_type,x.vehicle_model,x.vehicle_year].filter(Boolean).join(" · ")||"—"}</td><td>{x.plate||"—"}</td><td>{x.consultant_name}<small>/{x.consultant_slug}</small></td><td>{fmt(x.created_at)}</td><td><span className="status-pill">{x.status||"Nova"}</span></td></tr>)}{filteredLeads.length===0&&<tr><td colSpan={6}>Nenhuma cotação encontrada.</td></tr>}</tbody></table></div>
   </div>}
   {tab==="editor"&&<div className="admin-section"><SiteVisualEditor consultants={rows.map(({id,full_name,slug})=>({id,full_name,slug}))}/></div>}
  </>}
 </section>;
}
