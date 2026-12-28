# Alojamiento de Music App

## Qué necesita esta versión

- Un servidor Node.js que ejecute `npm run build` y `npm start`.
- Una URL HTTPS y las variables privadas de `.env.example`.
- Disco persistente para SQLite y `uploads/`, con copias de seguridad.
- Una sola instancia de la app con esta configuración SQLite.

GitHub almacena el código. Subir un commit no publica la aplicación ni importa PDFs.
No se incluyen `.env`, la base de datos, `uploads/`, `MusicFolder/` ni los backups.

## Instalación en el servidor

1. Obtener el código y ejecutar `npm ci`.
2. Configurar las variables de `.env.example`. `NEXTAUTH_URL` debe ser la URL HTTPS real.
3. Configurar `DATABASE_URL` en una ruta persistente; SQLite resuelve rutas relativas
   desde el directorio del esquema Prisma. Se puede usar una ruta absoluta `file:/...`.
4. Persistir `uploads/` en el directorio de ejecución de la aplicación. No usar disco
   temporal para los PDFs ni para la base de datos.
5. Para una instalación nueva, ejecutar `npm run setup`, después `npm run build` y `npm start`.
6. Para trasladar la biblioteca existente, copiar juntos la base de datos y `uploads/`
   con la aplicación detenida, o mediante una copia consistente de SQLite.
7. Programar backups de ambos y probar su restauración. Las actualizaciones de código
   deben conservar esos directorios y las variables privadas.

`npm run setup` sincroniza los dos usuarios y reasigna el material de cuentas anteriores.
No se debe ejecutar contra una base existente sin tener una copia de seguridad.

## Biblioteca de Drive

La cantidad de canciones no determina el espacio: sumar el tamaño de todos los PDFs.
El código actual acepta PDFs de hasta 20 MB por carga. Un archivo en una carpeta local
o en Drive no aparece automáticamente en la biblioteca: necesita cargarse y registrarse.

Se puede importar el material descargado de Drive mediante una futura carga por lotes,
manteniendo títulos, instrumentos y demás datos. También se puede integrar Drive como
fuente mediante sus permisos y API; esta versión todavía no tiene esa integración.

## Permisos

- **Admin:** subir, editar, eliminar, visualizar y descargar partituras.
- **Músico:** buscar, visualizar y descargar partituras; sin cambios en la biblioteca.
- Sin sesión: los archivos no se sirven.

Para varios servidores o una plataforma sin disco persistente, adaptar antes SQLite
a una base de datos compartida y `src/lib/storage.ts` a almacenamiento de objetos.
