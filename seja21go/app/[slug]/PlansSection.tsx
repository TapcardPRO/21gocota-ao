"use client";
import {useState} from "react";
import {Car,Bike,Truck,Star,Check,ArrowRight} from "lucide-react";

type Plan={name:string;desc:string;items:string[];featured?:boolean};
const carPlans:Plan[]=[
 {name:"Básico",desc:"Proteção essencial com assistência completa",items:["Roubo e furto","Incêndio proveniente de colisão","Colisão","Danos a terceiros: R$ 5.000","Monitoramento 24h","Reboque: 200 km","Assistência 24h","Clube de benefícios","Fenômenos da natureza","Para-brisa","Carro reserva"]},
 {name:"Do Seu Jeito",desc:"Básico com benefícios adicionais",items:["Tudo do Básico","Fenômenos da natureza","Para-brisa","Carro Amigo: 25 km","Danos a terceiros: R$ 10.000","Reboque: 400 km","Táxi: 50 km","Carro reserva","Todos os vidros"]},
 {name:"VIP",desc:"Proteção completa. Mais escolhido.",featured:true,items:["Tudo do Do Seu Jeito","Danos a terceiros: R$ 50.000","Carro reserva por 7 dias (roubo/furto)","Carro Amigo: 25 km","Reboque: 1.000 km","Táxi: 100 km","Todos os vidros"]},
 {name:"Premium",desc:"Máxima proteção, com benefícios ampliados",items:["Tudo do VIP","Danos a terceiros: R$ 100.000","Carro reserva por 15 dias","Todos os vidros","Reboque: 1.400 km","Táxi: 150 km"]}
];
const motoPlans:Plan[]=[
 {name:"VIP Moto até 400cc",desc:"Proteção completa para motos até 400cc",featured:true,items:["Roubo e furto","Colisão","Fenômenos da Natureza","Monitoramento 24h","Reboque 1.000km","Chaveiro / Pneu / Combustível","Socorro mecânico / elétrico","Hospedagem + Retorno"]},
 {name:"VIP Moto até 1.000cc",desc:"Para motos de alta cilindrada",items:["Roubo e furto","Colisão","Fenômenos da Natureza","Monitoramento 24h","Reboque 1.000km","Chaveiro / Pneu / Combustível","Socorro mecânico / elétrico","Hospedagem + Retorno"]}
];
const suvPlans:Plan[]=[
 {name:"VIP SUV",desc:"Pick-ups, caminhonetes e SUVs",featured:true,items:["Roubo e furto","Incêndio (proveniente de colisão)","Fenômenos da Natureza","Colisão","Danos a Terceiros R$50.000","Carro Reserva 7 dias (roubo/furto)","Parabrisa","Carro Amigo 25km","Monitoramento 24h","Reboque 1.000km","Assistência 24h completa"]},
 {name:"Veículos Especiais",desc:"Elétricos e acima de R$150 mil",items:["Roubo e Furto","Incêndio (proveniente de colisão) + Fenômenos da Natureza","Colisão","Danos a Terceiros R$50.000","Carro Reserva 7 dias (roubo/furto)","Parabrisa + Carro Amigo","Monitoramento 24h","Reboque 1.000km","Assistência 24h completa"]}
];
function PlanCards({plans}:{plans:Plan[]}){return <div className="model-plan-grid">{plans.map(plan=><article className={"model-plan-card"+(plan.featured?" featured":"")} key={plan.name}>{plan.featured&&<span className="model-plan-ribbon">MAIS ESCOLHIDO</span>}<div className="model-plan-title-row"><div><h3>{plan.name}</h3><p>{plan.desc}</p></div>{plan.featured&&<span className="model-plan-star"><Star fill="currentColor"/></span>}</div><ul>{plan.items.map(item=><li key={item}><Check/>{item}</li>)}</ul><a href="#cotacao">Fazer simulação <ArrowRight/></a></article>)}</div>}
export default function PlansSection(){
 const [kind,setKind]=useState("Carros");
 return <div className="model-plans-content">
  <div className="model-plan-tabs" role="tablist" aria-label="Categorias de veículos">
   {([{name:"Carros",Icon:Car},{name:"Motos",Icon:Bike},{name:"SUV & Especiais",Icon:Truck}] as const).map(({name,Icon})=><button key={name} type="button" role="tab" aria-selected={kind===name} className={kind===name?"active":""} onClick={()=>setKind(name)}><Icon/>{name}</button>)}
  </div>
  <PlanCards plans={kind==="Carros"?carPlans:kind==="Motos"?motoPlans:suvPlans}/>
  <p className="model-plan-footnote">As informações e benefícios apresentados são os que constam no material de referência da 21 Go. Valores, disponibilidade, limites e condições finais devem ser confirmados no regulamento vigente e com o consultor.</p>
 </div>;
}
