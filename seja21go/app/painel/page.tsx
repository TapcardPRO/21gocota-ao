import { currentUser, isAdmin } from "@/lib/session";
import { redirect } from "next/navigation";
import ProfileEditor from "./ProfileEditor";
import LeadsPanel from "./LeadsPanel";
import { UserRound, Globe, CreditCard, Settings, ShieldCheck } from "lucide-react";
export default async function PanelPage(){
 const user=await currentUser();
 if(await isAdmin(user)) redirect("/admin");
 return <main className="dashboard"><aside className="sidebar"><img className="sidebar-logo" src="/21go-logo.svg" alt="21 Go! Proteção Patrimonial"/><p className="side-label">PLATAFORMA</p><a className="nav-active"><UserRound size={18}/> Visão geral</a><a href="#perfil"><Globe size={18}/> Meu site</a><a href="#licenca"><CreditCard size={18}/> Minha licença</a><a href="#perfil"><Settings size={18}/> Configurações</a><div className="side-bottom"><ShieldCheck size={17}/> Ambiente seguro</div></aside>
 <section className="main-area"><header className="topbar"><div><span className="eyebrow">ÁREA DO CONSULTOR</span><h1>Painel de controle</h1></div><span className="user-chip">{user.name||user.email}</span></header>
 <div className="welcome"><div><span className="eyebrow">SEJA BEM-VINDO</span><h2>Sua jornada começa aqui.</h2><p>Gerencie seu perfil, seu site e acompanhe as cotações recebidas.</p></div><div className="welcome-icon">21<span>GO!</span></div></div>
 <div id="perfil"><ProfileEditor/></div><div id="licenca" className="setup-card"><span className="eyebrow">SUA LICENÇA</span><h3>Licença de 12 meses</h3><p>O status e a validade da sua licença serão exibidos após o cadastro e ativação pelo administrador.</p></div><LeadsPanel/><footer>Seja 21 Go · Proteção Patrimonial · Plataforma do Consultor</footer></section></main>;
}
