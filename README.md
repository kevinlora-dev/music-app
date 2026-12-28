# Ministerio de Música · San Andrés

Biblioteca digital de partituras con Next.js 15, React 19, NextAuth v4 y Prisma/SQLite.

## Acceso

Solo existen dos usuarios compartidos, sin correo electrónico:

- **Admin**: administra, sube, edita y elimina partituras.
- **Músico**: consulta, visualiza y descarga el material musical del ministerio.

El usuario acepta mayúsculas/minúsculas y también `Musico` sin tilde.
La contraseña acordada se almacena únicamente como hash bcrypt del lado del servidor.
No se muestra en la interfaz ni se registra en la salida del seed.
No hay registro ni creación, edición o eliminación de cuentas desde la web o sus APIs.

## Ejecución

```powershell
npm ci
# Copiar .env.example a .env y completar sus valores
npm run setup
npm run dev
```

`npm run setup` crea el esquema y sincroniza exactamente los dos accesos.
Al ejecutarlo sobre una base existente, reasigna a Admin las partituras de cuentas
anteriores y a Músico su historial de descargas, antes de eliminar esas cuentas.
Conserva los PDFs y el historial; realiza una copia de la base antes de una conversión.
Las sesiones del antiguo login por correo ya no son válidas.

## Configuración

En `.env`: `DATABASE_URL` (SQLite), `NEXTAUTH_URL`, `NEXTAUTH_SECRET` y `MUSIC_APP_PASSWORD_HASH`.
Las antiguas variables `ADMIN_EMAIL`, `ADMIN_NAME` y `ADMIN_PASSWORD` ya no se utilizan.
Las definiciones de acceso están en `src/lib/fixed-accounts.ts` (servidor).
El hash de contraseña se configura en el entorno privado y no se sube al repositorio.
Los PDFs se guardan en `uploads/` y se sirven mediante rutas autenticadas.

```powershell
npm run build
npm start
```

Esta aplicación necesita un servidor Node.js, almacenamiento persistente para SQLite
y los PDFs. No es una exportación estática para GitHub Pages.

## Publicación y archivos

Consulta [la guía de alojamiento](docs/hosting.md). GitHub guarda el código;
la base de datos y las partituras se conservan fuera del repositorio.
