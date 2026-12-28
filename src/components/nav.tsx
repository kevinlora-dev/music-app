"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  LayoutGrid,
  LogOut,
  UploadCloud,
  Users,
} from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Nav() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const isAdmin = session?.user?.role === "ADMIN";

  const links = [
    { href: "/dashboard", label: "Partituras", icon: LayoutGrid },
    ...(isAdmin
      ? [
          { href: "/dashboard/partituras/nueva", label: "Subir", icon: UploadCloud },
          { href: "/dashboard/usuarios", label: "Accesos", icon: Users },
        ]
      : []),
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link href="/dashboard" className="flex items-center gap-3">
          <Image
            src="/logo.png"
            alt="Ministerio de Música San Andrés"
            width={40}
            height={40}
            priority
            className="h-10 w-10 rounded-lg shadow-sm ring-1 ring-border"
          />
          <div className="hidden sm:block">
            <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              Ministerio de Música
            </div>
            <div className="font-serif text-base leading-tight">San Andrés</div>
          </div>
        </Link>

        <nav className="flex items-center gap-1">
          {links.map((link) => {
            const Icon = link.icon;
            const active =
              link.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          {session?.user && (
            <div className="hidden items-center gap-3 md:flex">
              <div className="text-right">
                <div className="text-sm font-medium leading-none">
                  {session.user.name}
                </div>
                <div className="mt-0.5 text-[11px] uppercase tracking-wider text-muted-foreground">
                  {session.user.role === "ADMIN" ? "Administrador" : "Músico"}
                </div>
              </div>
              <Avatar name={session.user.name} />
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => signOut({ callbackUrl: "/" })}
            title="Cerrar sesión"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
