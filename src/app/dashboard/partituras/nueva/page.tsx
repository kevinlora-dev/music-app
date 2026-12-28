import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { authOptions } from "@/lib/auth";
import { PartituraForm } from "@/components/partitura-form";

export default async function NuevaPartituraPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" />
        Volver a la biblioteca
      </Link>

      <header>
        <div className="text-xs uppercase tracking-[0.25em] text-gold-700 dark:text-gold-300">
          Nueva partitura
        </div>
        <h1 className="mt-2 font-serif text-4xl leading-tight tracking-tight">
          Subir una partitura
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          El archivo debe ser un PDF de máximo 20&nbsp;MB. Completa los metadatos
          para facilitar la búsqueda.
        </p>
      </header>

      <PartituraForm />
    </div>
  );
}
