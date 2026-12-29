# Alojamiento y operación

## Servicios

- GitHub: código fuente y versiones.
- Cloudflare Pages: interfaz estática generada con `web/`.
- Supabase, proyecto `music-app`: Auth, Postgres, PDFs privados y función `library`.

Usar solo planes gratuitos. No se activaron planes de pago ni complementos.
Los planes gratuitos tienen cuotas y disponibilidad limitada; revisar los paneles de uso.
Supabase puede pausar el proyecto tras una semana de inactividad. El límite de la app
controla espacio de archivos; no elimina la cuota mensual de transferencia del proveedor.

## Subir canciones

1. Conservar el original en Drive como respaldo.
2. Comprimir el PDF si hace falta, manteniendo legibles las notas y letras.
3. Entrar en la web con Admin y seleccionar Subir partitura.
4. Adjuntar el PDF (máximo 10 MB), completar título e instrumentos y añadir los datos disponibles.
5. Guardar. La canción aparece en la biblioteca sin recompilar ni publicar nuevamente.
6. Los músicos entran con Músico para buscar, ver y descargar.

Admin muestra el uso del almacenamiento. La función de servidor reserva espacio de
forma atómica y rechaza cargas por encima de 800 MB, incluyendo cargas simultáneas.
No subir copias innecesarias. Una sustitución requiere espacio temporal para ambos PDFs.

## Código y despliegues

Instalar y construir desde `web`: `npm ci` y `npm run build`, salida `dist`.
Cloudflare Pages puede compilar desde Git o recibir el contenido compilado por Direct Upload.
Cada publicación del frontend mantiene la biblioteca de Supabase.
La función se despliega por separado desde `supabase/functions/library/`.

## Permisos

Solo los dos perfiles autorizados pueden leer tablas y PDFs. No hay políticas de
escritura directa para los clientes: incluso Admin carga a través de `library` para
respetar la cuota y la validación del PDF. La función verifica el JWT con `getUser()`
y consulta el perfil antes de cada cambio.

El gateway JWT de la función está desactivado porque la función valida cada token
explícitamente y admite las claves de firma actuales de Supabase. No permite operaciones
anónimas. `library_quota` solo puede ejecutarse por el rol de servidor.

Las tablas de reservas y eventos tienen RLS sin políticas para clientes de forma
intencionada; solo el servidor opera sobre ellas. No publicar claves secretas.

## Backups y recuperación

Conservar los PDFs originales en Drive. Mantener una exportación de los metadatos de
Postgres y una copia de los objetos de Storage; una copia de base de datos no incluye PDFs.
La base SQLite y `uploads/` anteriores se conservaron localmente y no se importaron
automáticamente. El administrador incorporará las canciones manualmente.

## Comprobación

El test `web/tests/cloud.test.mjs` verifica ambos accesos, el bloqueo del registro,
permisos de datos y almacenamiento y el ciclo de un PDF temporal, que borra al terminar.
Solo se ejecuta contra el backend si se configura `MUSIC_APP_TEST_PASSWORD`.

## Varios instrumentos

En Subir o Editar, marcar uno o varios instrumentos. Cada canción aparece en los filtros
de todos los instrumentos seleccionados. Se puede cambiar la selección conservando el PDF.
Para instalar el esquema desde cero, aplicar `supabase/schema.sql` y luego
`supabase/multi-instruments.sql`. Esta actualización conserva el instrumento y PDF originales.
