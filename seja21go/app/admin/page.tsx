import { requireAdmin } from "@/lib/session";
import AdminConsole from "./AdminConsole";
export default async function AdminPage(){await requireAdmin();return <main className="admin-wrap"><span className="eyebrow">SEJA 21 GO · ADMINISTRAÇÃO</span><h1>Central administrativa</h1><p>Gestão de consultores, licenças e operação da plataforma.</p><AdminConsole/></main>}
