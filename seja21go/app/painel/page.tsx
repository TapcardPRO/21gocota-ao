import { currentUser, isAdmin } from "@/lib/session";
import { redirect } from "next/navigation";
import ProfileEditor from "./ProfileEditor";
import LeadsPanel from "./LeadsPanel";
import LogoutButton from "./LogoutButton";
import { LayoutDashboard, Globe, CreditCard, Settings, ShieldCheck, ArrowUpRight, Sparkles, UserRound, FileText } from "lucide-react";

export default async function PanelPage(){
 const user=await currentUser();
 if(await isAdmin(user)) redirect("/admin");
 const displayName=user.name||user.email||"Consultor";
 const firstName=displayName.split(/[\\s@]/)[0];
 return <main className="dashboard consultant-dashboard">
  <aside className="sidebar consultant-sidebar">
   <img className="sidebar-logo" src="/21go-logo.svg" alt="21 Go! Proteção Patrimonial"/>
   <div className="consultant-workspace"><span className="workspace-dot"/><div><b>Área do consultor</b><small>21 Go · Plataforma</small></div></div>
   <p className="side-label">MENU PRINCIPAL</p>
   <a className="nav-active" href="#inicio"><LayoutDashboard size={18}/> Visão geral</a>
   <a href="#perfil"><Globe size={18}/> Meu site</a>
   <a href="#oportunidades"><FileText size={18}/> Cotações recebidas</a>
   <a href="#licenca"><CreditCard size={18}/> Minha licença</a>
   <p className="side-label consultant-side-spacer">PREFERÊNCIAS</p>
   <a href="#perfil"><Settings size={18}/> Configurações</a>
   <LogoutButton/>
   <div className="consultant-sidebar-bottom"><div className="secure-icon"><ShieldCheck size={17}/></div><div><b>Ambiente seguro</b><small>Seus dados protegidos</small></div></div>
  </aside>
  <section className="main-area consultant-main" id="inicio">
   <header className="topbar consultant-topbar"><div><span className="eyebrow">PAINEL DO CONSULTOR</span><h1>Visão geral</h1><p>Acompanhe sua presença digital e suas oportunidades.</p></div><div className="consultant-user"><span className="consultant-avatar">{firstName.slice(0,1).toUpperCase()}</span><div><b>{displayName}</b><small>Consultor 21 Go</small></div></div></header>
   <section className="consultant-hero"><div className="consultant-hero-copy"><span className="hero-kicker"><Sparkles size={14}/> SEJA BEM-VINDO À 21 GO</span><h2>Olá, {firstName}.</h2><p>Seu espaço de trabalho está pronto. Gerencie seu site, acompanhe as cotações e mantenha seus dados atualizados.</p><a href="#perfil" className="hero-action">Personalizar meu site <ArrowUpRight size={16}/></a></div><div className="consultant-hero-mark"><img src="/21go-logo.svg" alt="21 Go"/></div></section>
   <div className="consultant-section-title"><div><span className="eyebrow">ACESSO RÁPIDO</span><h2>Seu ambiente de trabalho</h2></div></div>
   <div className="consultant-shortcuts"><a href="#perfil"><span className="shortcut-icon"><Globe size={19}/></span><span><b>Meu site</b><small>Edite suas informações e apresentação</small></span><ArrowUpRight size={17}/></a><a href="#oportunidades"><span className="shortcut-icon"><FileText size={19}/></span><span><b>Cotações recebidas</b><small>Acompanhe os contatos dos clientes</small></span><ArrowUpRight size={17}/></a><a href="#licenca"><span className="shortcut-icon"><CreditCard size={19}/></span><span><b>Minha licença</b><small>Consulte as informações de acesso</small></span><ArrowUpRight size={17}/></a></div>
   <div id="perfil" className="consultant-content-section"><div className="consultant-section-title"><div><span className="eyebrow">PRESENÇA DIGITAL</span><h2>Meu site profissional</h2><p>Personalize como seus clientes conhecem e entram em contato com você.</p></div></div><ProfileEditor/></div>
   <div id="licenca" className="setup-card consultant-license"><div className="license-icon"><ShieldCheck size={20}/></div><div><span className="eyebrow">SUA CONTA</span><h3>Licença e acesso à plataforma</h3><p>As informações de status e validade da sua licença serão exibidas aqui após a ativação pelo administrador.</p></div></div>
   <div id="oportunidades" className="consultant-content-section"><LeadsPanel/></div>
   <footer className="consultant-footer">21 Go · Proteção Patrimonial <span>Plataforma do Consultor</span></footer>
  </section>
 </main>;
}
