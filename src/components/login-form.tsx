"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { Loader2, LogIn } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const username = String(fd.get("username") ?? "").trim();
    const password = String(fd.get("password") ?? "");
    if (!username || !password) {
      toast.error("Ingresa tu usuario y contraseña");
      return;
    }
    setLoading(true);
    try {
      const res = await signIn("credentials", { username, password, redirect: false });
      if (!res?.ok || res.error) {
        toast.error("Usuario o contraseña incorrectos");
        return;
      }
      toast.success("Sesión iniciada");
      router.push("/dashboard");
      router.refresh();
    } catch {
      toast.error("No se pudo iniciar sesión. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="username">Usuario</Label>
        <Input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          placeholder="Admin o Músico"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Contraseña</Label>
          <button
            type="button"
            onClick={() => setShowPwd((v) => !v)}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            {showPwd ? "Ocultar" : "Mostrar"}
          </button>
        </div>
        <Input
          id="password"
          name="password"
          type={showPwd ? "text" : "password"}
          autoComplete="current-password"
          required
          placeholder="••••••••"
        />
      </div>

      <Button
        type="submit"
        variant="gold"
        size="lg"
        className="w-full"
        disabled={loading}
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Iniciando sesión…
          </>
        ) : (
          <>
            <LogIn className="h-4 w-4" />
            Entrar a la biblioteca
          </>
        )}
      </Button>
    </form>
  );
}
