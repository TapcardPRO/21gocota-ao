import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LogOut, ShieldCheck, Globe, UserRound, CreditCard, Settings } from "lucide-react";

async function PanelContent() {
  const { data } = await auth.getSession();
  if (!data?.user) redirect("/login");
  return <main className="dashboard">
    <aside className="sidebar">
      <div className="brand-mark"><span>21</span><b>GO!</b></div>
      <p className="side-label">PLATAFORMA</p>
      <a className="nav-active"><UserRound size={18}/> Visão geral</a>
      <a><Globe size={18}/> Meu site</a>
      <a><CreditCard size={18}/> Minha licença</a>
      <a><Settings size={18}/> Configurações</a>
      <div className="side-bottom"><ShieldCheck size={17}/> Ambiente seguro</div>
    </aside>
    <section className="main-area">
      <header className="topbar"><div><span className="eyebrow">ÁREA DO CONSULTOR</span><h1>Painel de controle</h1></div><span className="user-chip">{data.user.name || data.user.email}</span></header>
      <div className="welcome"><div><span className="eyebrow">SEJA BEM-VINDO</span><h2>Sua jornada começa aqui.</h2><p>Em breve você poderá personalizar seu site, receber cotações e acompanhar sua licença em um só lugar.</p></div><div className="welcome-icon">21<span>GO!</span></div></div>
      <div className="stat-grid"><article><span>MEU SITE</span><strong>Em configuração</strong><small>Seu endereço exclusivo será criado aqui.</small></article><article><span>LICENÇA</span><strong>Aguardando ativação</strong><small>Validade de 12 meses por licença.</small></article><article><span>COTAÇÕES</span><strong>—</strong><small>Os contatos recebidos aparecerão aqui.</small></article></div>
      <section className="setup-card"><span className="eyebrow">PRÓXIMOS PASSOS</span><h3>Prepare seu perfil profissional</h3><p>Estamos estruturando os recursos para você cadastrar seus dados, foto, WhatsApp e redes sociais.</p><div className="progress"><span/></div><small>Estrutura inicial da plataforma</small></section>
      <footer>Seja 21 Go · Proteção Patrimonial · Plataforma do Consultor</footer>
    </section>
  </main>;
}
export default function PanelPage() { return <Suspense fallback={<div className="loading">Carregando seu painel…</div>}><PanelContent/></Suspense>; }
