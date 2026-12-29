# Music App · Ministerio de Música San Andrés

Biblioteca web para subir, buscar, visualizar y descargar partituras PDF.

**Web:** https://music-app-san-andres.pages.dev

## Versión publicada

La aplicación para internet se encuentra en **`web/`**. Conserva el diseño original
y usa React/Vite con Supabase Auth, Postgres, Storage privado y la Edge Function `library`.
Se publica en Cloudflare Pages con el plan gratuito.

- **Admin:** carga, edita, elimina, visualiza y descarga partituras.
- **Músico:** busca, visualiza y descarga; no modifica la biblioteca.
- Solo existen esos dos accesos. El registro público está desactivado.
- Selección de uno o varios instrumentos por partitura, también al editar material existente.
- Búsqueda por título, compositor o número de himno; filtros por cualquiera de sus instrumentos.
- Datos de tonalidad, compás, tempo, páginas, dificultad y notas.
- Carga de PDFs de hasta 10 MB y presupuesto de biblioteca de 800 MB, aplicado en servidor.
- Paginación y carga del PDF únicamente al abrir una partitura.

```powershell
npm ci --prefix web
npm run web:dev
npm run web:build
```

Configuración pública de navegador: `web/.env.example` (URL y clave publicable).
Las contraseñas, tokens de sesión, archivos PDF, backups, claves de servidor y
bases de datos locales **no forman parte del repositorio**.

## Backend y verificación

`supabase/schema.sql` documenta el esquema, permisos RLS, bucket privado y cuota.
`supabase/functions/library/` contiene la función que autentica cada operación y
verifica el rol antes de modificar datos o archivos. La clave privilegiada se obtiene
del entorno de Supabase, nunca del cliente.

Consultar [alojamiento y operación](docs/hosting.md) y [web/README.md](web/README.md).
Las pruebas remotas requieren `MUSIC_APP_TEST_PASSWORD` en el entorno y `npm run web:test`.

## Versión local anterior

El código Next.js/Prisma/SQLite original se conserva en `src/`, `prisma/` y los
archivos de configuración de la raíz. Sus comandos `npm run dev`, `npm run setup`
y `npm run build` corresponden únicamente a esa versión local.
No sirve de backend para la versión publicada.

Los PDFs de Drive se cargan manualmente desde Admin. No hay sincronización automática,
editor de partituras, editor de cifrados, programa de sábados ni historial de versiones
implementados en esta publicación.
