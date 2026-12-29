"use client";
import {useState} from "react";
import {Car,Bike,Truck,Star,Check,ArrowRight} from "lucide-react";
const carPlans=[
 {name:"Básico",desc:"Proteção essencial com assistência completa",items:["Roubo e furto","Incêndio proveniente de colisão","Colisão","Danos a terceiros: R$ 5.000","Monitoramento 24h","Reboque: 200 km","Assistência 24h","Clube de benefícios","Fenômenos da natureza","Para-brisa","Carro reserva"]},
 {name:"Do Seu Jeito",desc:"Básico com benefícios adicionais",items:["Tudo do Básico","Fenômenos da natureza","Para-brisa","Carro Amigo: 25 km","Danos a terceiros: R$ 10.000","Reboque: 400 km","Táxi: 50 km","Carro reserva","Todos os vidros"]},
 {name:"VIP",desc:"Proteção completa. Mais escolhido.",featured:true,items:["Tudo do Do Seu Jeito","Danos a terceiros: R$ 50.000","Carro reserva por 7 dias (roubo/furto)","Carro Amigo: 25 km","Reboque: 1.000 km","Táxi: 100 km","Todos os vidros"]},
 {name:"Premium",desc:"Máxima proteção, com benefícios ampliados",items:["Tudo do VIP","Danos a terceiros: R$ 100.000","Carro reserva por 15 dias","Todos os vidros","Reboque: 1.400 km","Táxi: 150 km"]}
];
const benefits=[
 ["Colisão","Proteção para situações de colisão, conforme as condições do plano."],
 ["Roubo e furto","Cobertura conforme modalidade e regras previstas no regulamento."],
 ["Incêndio","Incêndio decorrente de colisão, conforme condições contratadas."],
 ["Reboque / guincho","Distâncias de reboque variam conforme o plano escolhido."],
 ["Carro reserva","Disponibilidade e quantidade de dias dependem da modalidade."],
 ["Assistência 24h","Consulte os serviços de assistência disponíveis para seu veículo."]
];
export default function PlansSection(){
 const [kind,setKind]=useState("Carros");
 return <div className="model-plans-content">
  <div className="model-plan-tabs" role="tablist" aria-label="Categorias de veículos">
   {([{name:"Carros",Icon:Car},{name:"Motos",Icon:Bike},{name:"SUV & Especiais",Icon:Truck}] as const).map(({name,Icon})=><button key={name} type="button" role="tab" aria-selected={kind===name} className={kind===name?"active":""} onClick={()=>setKind(name)}><Icon/>{name}</button>)}
  </div>
  {kind==="Carros"?<div className="model-plan-grid">{carPlans.map(plan=><article className={"model-plan-card"+(plan.featured?" featured":"")} key={plan.name}>{plan.featured&&<span className="model-plan-ribbon">MAIS ESCOLHIDO</span>}<h3>{plan.name}</h3><p>{plan.desc}</p><ul>{plan.items.map(item=><li key={item}><Check/>{item}</li>)}</ul><a href="#cotacao">Fazer simulação <ArrowRight/></a></article>)}</div>:<div className="model-category-panel"><div className="model-category-icon">{kind==="Motos"?<Bike/>:<Truck/>}</div><h3>{kind==="Motos"?"Planos para motocicletas":"Planos para SUVs e veículos especiais"}</h3><p>As opções e os benefícios para esta categoria são definidos conforme o veículo. Faça uma simulação para receber do consultor os planos disponíveis, valores e condições atualizadas.</p><a className="model-primary" href="#cotacao">Consultar planos <ArrowRight/></a></div>}
  <p className="model-plan-footnote">Os itens acima resumem as opções apresentadas no material de referência. A disponibilidade, limites, regras, valores e condições finais devem ser confirmados no regulamento vigente e com o consultor.</p>
 </div>;
}
