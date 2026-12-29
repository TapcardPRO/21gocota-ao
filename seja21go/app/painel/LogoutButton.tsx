"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {authClient} from "@/lib/auth/client";
import {LogOut} from "lucide-react";
export default function LogoutButton(){
 const router=useRouter();
 const [busy,setBusy]=useState(false);
 async function logout(){
  if(busy)return;
  setBusy(true);
  try{
   await authClient.signOut();
   router.replace("/login");
   router.refresh();
  }catch{
   setBusy(false);
  }
 }
 return <button type="button" className="consultant-logout" onClick={logout} disabled={busy}>
  <LogOut size={18}/><span>{busy?"Saindo...":"Sair da conta"}</span>
 </button>;
}
