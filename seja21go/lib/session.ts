import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
export async function currentUser() {
 const { data } = await auth.getSession();
 if (!data?.user) redirect("/login");
 return data.user as typeof data.user & { role?: string; roles?: string[] };
}
export function isAdmin(user: {role?:string;roles?:string[]}) {
 const roles = user.roles || [user.role || ""];
 return roles.includes("admin") || roles.includes("superadmin");
}
export async function requireAdmin() {
 const user = await currentUser();
 if (!isAdmin(user)) redirect("/painel");
 return user;
}
