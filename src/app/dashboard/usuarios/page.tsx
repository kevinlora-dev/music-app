import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { UsersPanel } from "@/components/users-panel";

export default async function UsuariosPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/");
  if (session.user.role !== "ADMIN") redirect("/dashboard");
  return (
    <div className="space-y-8">
      <header>
        <div className="text-xs uppercase tracking-[0.25em] text-gold-700 dark:text-gold-300">
          Administración
        </div>
        <h1 className="mt-2 font-serif text-4xl leading-tight tracking-tight">Accesos del ministerio</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          La biblioteca cuenta únicamente con dos usuarios fijos: Admin y Músico.
        </p>
      </header>
      <UsersPanel />
    </div>
  );
}
