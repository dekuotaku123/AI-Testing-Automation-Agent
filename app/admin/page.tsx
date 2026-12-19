import { notFound } from "next/navigation";
import AdminPanel from "@/components/custom/AdminPanel";
import { isAdminEmail } from "@/lib/admin";
import { getCurrentDbUser } from "@/lib/auth-user";

export const metadata = { title: "Admin · AI Testing Agent" };

export default async function AdminPage() {
  const user = await getCurrentDbUser();
  // Non-admins get a plain 404 so the page's existence is not advertised.
  if (!user || !isAdminEmail(user.email)) notFound();
  return <AdminPanel />;
}
