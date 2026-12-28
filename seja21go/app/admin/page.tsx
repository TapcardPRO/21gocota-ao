import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
async function AdminContent() {
 const { data } = await auth.getSession();
 if (!data?.user) redirect("/login");
 const roles = (data.user as { role?: string; roles?: string[] }).roles || [(data.user as { role?: string }).role || ""];
 if (!roles.includes("admin") && !roles.includes("superadmin")) redirect("/painel");
 return <main className="admin-wrap"><span className="eyebrow">SEJA 21 GO · ADMINISTRAÇÃO</span><h1>Central administrativa</h1><p>Área restrita para gestão de consultores e licenças.</p><div className="stat-grid"><article><span>CONSULTORES</span><strong>0</strong><small>Cadastros da plataforma</small></article><article><span>LICENÇAS ATIVAS</span><strong>0</strong><small>Licenças vigentes</small></article><article><span>RENOVAÇÕES</span><strong>0</strong><small>Próximos vencimentos</small></article></div><p className="muted">Os módulos de cadastro, bloqueio e renovação serão conectados ao banco na próxima etapa.</p></main>;
}
export default function AdminPage(){return <Suspense fallback={<div className="loading">Carregando…</div>}><AdminContent/></Suspense>}
