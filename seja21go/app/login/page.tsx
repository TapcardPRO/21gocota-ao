"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      await authClient.signIn.email({ email, password });
      router.push("/painel"); router.refresh();
    } catch {
      setError("Não foi possível entrar. Confira seu e-mail e senha ou solicite acesso ao administrador.");
    } finally { setBusy(false); }
  }
  return <main className="auth-shell">
    <section className="auth-card">
      <div className="brand-mark"><span>21</span><b>GO!</b></div>
      <p className="eyebrow">PORTAL DO CONSULTOR</p>
      <h1>Bem-vindo ao <em>Seja 21 Go</em></h1>
      <p className="muted">Acesse seu painel e gerencie sua presença digital.</p>
      <form onSubmit={submit}>
        <label htmlFor="email">E-mail</label>
        <input id="email" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="seu@email.com"/>
        <label htmlFor="password">Senha</label>
        <input id="password" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Sua senha"/>
        {error && <p className="error">{error}</p>}
        <button disabled={busy}>{busy ? "Entrando..." : "Entrar na plataforma"}</button>
      </form>
      <p className="help"><a href="/recuperar-senha">Esqueci minha senha / Primeiro acesso</a><br/>Acesso liberado somente para consultores cadastrados.</p>
      <small>SEJA 21 GO · PLATAFORMA DE CONSULTORES</small>
    </section>
  </main>;
}
