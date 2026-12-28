import { ShieldCheck, Users } from "lucide-react";
import { Card } from "@/components/ui/card";

export function UsersPanel() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Card className="p-6">
        <ShieldCheck className="mb-3 h-6 w-6 text-gold-600" />
        <h2 className="font-serif text-2xl">Admin</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Administra la biblioteca: sube, edita y elimina partituras.
        </p>
      </Card>
      <Card className="p-6">
        <Users className="mb-3 h-6 w-6 text-gold-600" />
        <h2 className="font-serif text-2xl">Músico</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Acceso compartido para consultar, visualizar y descargar las partituras del ministerio.
        </p>
      </Card>
    </div>
  );
}
