import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { Nav } from "@/components/nav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/");

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main className="container py-8">{children}</main>
      <footer className="container border-t border-border/50 py-6 text-center text-xs text-muted-foreground">
        Ministerio de Música · Iglesia Adventista del Séptimo Día San Andrés
      </footer>
    </div>
  );
}
