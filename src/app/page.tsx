import Image from "next/image";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { LoginForm } from "@/components/login-form";

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/dashboard");

  return (
    <main className="relative grid min-h-screen lg:grid-cols-2">
      {/* Left: brand panel */}
      <section className="relative hidden overflow-hidden bg-gradient-stage text-white lg:flex lg:flex-col lg:justify-between">
        <div className="bg-ornament absolute inset-0 opacity-50" />
        <div className="relative z-10 p-10">
          <div className="text-xs uppercase tracking-[0.3em] text-gold-300/80">
            Iglesia Adventista
          </div>
        </div>

        <div className="relative z-10 flex flex-col items-center px-10 pb-16 text-center">
          <Image
            src="/logo.png"
            alt="Ministerio de Música San Andrés"
            width={260}
            height={260}
            priority
            className="h-56 w-56 rounded-3xl shadow-2xl ring-1 ring-white/10"
          />
          <p className="mt-10 max-w-md text-base text-white/70 text-balance">
            Una biblioteca digital de partituras para violín, guitarra, piano y voz —
            al servicio de la adoración y el discipulado.
          </p>
          <blockquote className="mt-8 border-l-2 border-gold-400/60 pl-4 text-left font-serif text-base italic text-white/80">
            «Cantad alegres a Dios, habitantes de toda la tierra; servid a Jehová
            con alegría.»
            <footer className="mt-2 text-sm not-italic text-white/50">
              Salmos 100:1–2
            </footer>
          </blockquote>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 px-10 py-6 text-xs text-white/40">
          <span>© {new Date().getFullYear()} Ministerio San Andrés</span>
          <span className="tracking-wider">SOLI · DEO · GLORIA</span>
        </div>
      </section>

      {/* Right: login form */}
      <section className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md animate-fade-in">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <Image
              src="/logo.png"
              alt="Ministerio de Música San Andrés"
              width={56}
              height={56}
              priority
              className="h-14 w-14 rounded-xl shadow-md"
            />
            <div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground">
                Ministerio de Música
              </div>
              <div className="font-serif text-base">San Andrés</div>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="font-serif text-3xl leading-tight tracking-tight">
              Bienvenido
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Inicia sesión para acceder a la biblioteca de partituras.
            </p>
          </div>

          <LoginForm />

          <p className="mt-8 text-center text-xs text-muted-foreground">
            Accede con el usuario Admin o Músico del ministerio.
          </p>
        </div>
      </section>
    </main>
  );
}
