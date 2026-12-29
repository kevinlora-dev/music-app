# Music App web

Versión estática para Cloudflare Pages. React, Vite y el diseño original del ministerio.
Usa Supabase Auth, Postgres, Storage privado y la Edge Function `library`.

El botón de sol/luna permite alternar entre modo claro y oscuro desde el acceso
y todas las pantallas de la biblioteca. La preferencia se guarda en el navegador;
sin una selección previa, se utiliza el tema del dispositivo. El tema también se
aplica a formularios, tarjetas y notificaciones; los PDFs conservan sus colores.

```powershell
npm ci
npm run dev
npm run build
```

Los únicos valores del navegador son la URL del proyecto y su clave publicable.
Las contraseñas y la clave de servidor no se incluyen en el código ni en el build.

## Pruebas de integración

Configurar `MUSIC_APP_TEST_PASSWORD` en el entorno y ejecutar `npm test`.
La prueba inicia sesión con ambas cuentas, verifica RLS, rechaza registro público,
prueba el ciclo completo de un PDF vacío y lo elimina al finalizar.
Sin esa variable, la prueba remota se omite.

## Publicación

- Directorio raíz de la compilación: `web`.
- Comando de compilación: `npm run build`.
- Directorio de salida: `dist`.
- Entorno Node.js: 22.12 o posterior; el proyecto se verificó con Node 26.
- `_redirects` sirve la SPA al navegar directamente a una canción.
- `_headers` establece las cabeceras de seguridad del sitio.

También puede desplegarse un ZIP del contenido de `dist` mediante Direct Upload.
Los PDFs cargados por Admin se guardan en Supabase y aparecen sin recompilar la web.
