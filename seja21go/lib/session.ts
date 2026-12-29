import { auth } from "@/lib/auth/server";
import { pool } from "@/lib/db";
import { redirect } from "next/navigation";
type SessionUser = { id:string; role?:string; roles?:string[]; [key:string]:any };
export async function currentUser() {
 const { data } = await auth.getSession();
 if (!data?.user) redirect("/login");
 return data.user as SessionUser;
}
export async function isAdmin(user: SessionUser) {
 const result = await pool.query('SELECT role FROM neon_auth."user" WHERE id=$1 LIMIT 1',[user.id]);
 const databaseRole = String(result.rows[0]?.role || "").toLowerCase();
 const sessionRoles = (user.roles || [user.role || ""]).map((role:string)=>String(role).toLowerCase());
 return ["admin","superadmin"].includes(databaseRole) || sessionRoles.some((role:string)=>["admin","superadmin"].includes(role));
}
export async function requireAdmin() {
 const user = await currentUser();
 if (!await isAdmin(user)) redirect("/painel");
 return user;
}
