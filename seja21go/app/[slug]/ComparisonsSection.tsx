"use client";
import {ArrowRight,Check,X,ShieldCheck,MessageCircle,Car,Star} from "lucide-react";
const comparisonRows=[
 ["Roubo e Furto","✓","✓","✓","✓"],
 ["Incêndio","Proveniente de colisão","Proveniente de colisão","Proveniente de colisão","Proveniente de colisão"],
 ["Colisão","✓","✓","✓","✓"],
 ["Fenômenos da Natureza","×","✓","✓","✓"],
 ["Danos a Terceiros","R$5.000","R$10.000","R$50.000","R$100.000"],
 ["Carro Reserva","×","×","7 dias","15 dias"],
 ["Parabrisa","×","✓","✓","✓"],
 ["Carro Amigo","×","25km","25km","✓"],
 ["Reboque","200km","400km","1.000km","1.400km"],
 ["Todos os Vidros","×","×","×","✓"],
 ["Monitoramento 24h","✓","✓","Acima R$50K","✓"],
 ["Táxi","25km","50km","100km","150km"],
 ["Clube de Benefícios","✓","✓","✓","✓"]
];
const marketRows=[
 ["Análise de perfil","Obrigatória","Não exigida"],
 ["Restrição de idade","Sim","Não"],
 ["Restrição de região","Sim (RJ penalizado)","Não"],
 ["Preço médio mensal","R$350 – R$800","R$106 – R$601"],
 ["Burocracia","Alta","Mínima"],
 ["Tempo de contratação","7 a 15 dias","48 horas"],
 ["Guincho","100km (média)","200km"],
 ["Cancelamento","Multa proporcional","Sem multa"]
];
function Value({value}:{value:string}){return value==="✓"?<Check className="compare-check" aria-label="Incluído"/>:value==="×"?<X className="compare-no" aria-label="Não incluído"/>:<span>{value}</span>}
export default function ComparisonsSection({whatsapp}:{whatsapp:string}){
 const phone=String(whatsapp||"").replace(/\D/g,"");
 const wa=phone?"https://wa.me/"+phone:"";
 return <section className="model-comparisons" id="comparativos">
  <div className="model-comparison-inner">
   <div className="model-heading"><span className="model-eyebrow">COMPARATIVO</span><h2>Compare os planos</h2><p>Veja lado a lado o que cada plano oferece.</p></div>
   <div className="model-table-wrap"><table className="model-compare-table"><thead><tr><th>Item</th><th>Básico</th><th>Do Seu Jeito</th><th className="compare-featured">VIP</th><th>Premium</th></tr></thead><tbody>{comparisonRows.map(row=><tr key={row[0]}><th scope="row">{row[0]}</th>{row.slice(1).map((v,i)=><td className={i===2?"compare-featured":""} key={i}><Value value={v}/></td>)}</tr>)}</tbody></table></div>
   <div className="model-heading model-market-heading"><span className="model-eyebrow">COMPARAÇÃO</span><h2>Seguro Tradicional vs 21Go</h2><p>Veja por que cada vez mais motoristas estão escolhendo a proteção veicular.</p></div>
   <div className="model-table-wrap model-market-wrap"><table className="model-compare-table model-market-table"><thead><tr><th>Item</th><th><Car/> Seguro</th><th className="compare-featured"><Star/> 21Go</th></tr></thead><tbody>{marketRows.map(row=><tr key={row[0]}><th scope="row">{row[0]}</th><td>{row[1]}</td><td className="compare-featured">{row[2]}</td></tr>)}</tbody></table></div>
   <div className="model-join-banner"><div><span className="model-join-kicker"><ShieldCheck/> PROTEÇÃO VEICULAR</span><h2>Faça Parte do Grupo 21Go</h2><p>Junte-se a milhares de motoristas protegidos em todo o Brasil.</p></div><div className="model-join-actions"><a href="#cotacao" className="model-primary">Fazer Simulação Grátis <ArrowRight/></a>{wa&&<a href={wa} onClick={()=>window.dispatchEvent(new Event("meta-pixel-contact"))} target="_blank" rel="noreferrer" className="model-join-whatsapp"><MessageCircle/> Fale no WhatsApp</a>}</div></div>
  </div>
 </section>;
}
