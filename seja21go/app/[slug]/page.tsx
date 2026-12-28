export default async function ConsultantSite({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params;
 return <main className="public-shell"><div className="public-card"><div className="brand-mark"><span>21</span><b>GO!</b></div><span className="eyebrow">CONSULTOR 21 GO</span><h1>Proteção patrimonial com informação e confiança.</h1><p>Esta página profissional está sendo preparada.</p><p className="muted">Identificador: {slug}</p></div></main>;
}
