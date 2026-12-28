import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function rejectAccountMutation() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  return NextResponse.json(
    { error: "Solo existen los usuarios fijos Admin y Músico. No se pueden crear, modificar ni eliminar cuentas." },
    { status: 403 },
  );
}
