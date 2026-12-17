# Little Lemon: app de reservaciones

React Native + Expo SDK 58, TypeScript, Expo Router y SQLite (`expo-sqlite`).

## Ejecutar

Necesitas Node.js 22.13 o superior.

```bash
npm install
npx expo start
```

- **Celular:** instala o actualiza Expo Go y escanea el código QR.
- **Emulador Android:** presiona `a`. **Simulador iOS (solo Mac):** presiona `i`.
- **Navegador:** presiona `w` (SQLite en web es experimental; úsalo solo para ver la app).

Si Expo Go dice que el proyecto no es compatible, actualízalo: debe ser para SDK 58.

## Pantallas (`src/screens`)

Cada archivo de `src/app` es solo la ruta que abre su pantalla. El navegador principal está en
`src/app/_layout.tsx`: sin sesión muestra Sign In y Sign Up; con sesión, Home, Profile y el resto.

| Archivo | Pantalla en Figma |
| --- | --- |
| `SignIn.tsx` | Sign In |
| `SignUp.tsx` | Sign Up |
| `Home.js` | Home |
| `Reserve.tsx` | Reservation Details |
| `Confirm.tsx` | Reservation Confirmation |
| `Success.tsx` | Success reservation |
| `Profile.tsx` | No está en Figma: lista, edita y cancela reservaciones |

## Base de datos (`src/db`)

El archivo `little_lemon` se crea en el dispositivo la primera vez que se abre la app.

| Tabla | Contenido |
| --- | --- |
| `users` | Nombre, correo (único) y contraseña cifrada con hash PBKDF2 + salt |
| `session` | Usuario con la sesión abierta |
| `menu` | Copia local del menú remoto |
| `reservations` | Fecha, hora, personas, lugar y peticiones; ligada a `users` |

`schema.ts` crea las tablas. Para cambiarlas después de publicar, sube `SCHEMA_VERSION`
y agrega ahí la migración.

## Menú remoto (`src/lib/menu-api.ts` y `src/db/menu.ts`)

1. Al entrar a Home, la app busca el menú en la tabla `menu`.
2. Si está vacía, descarga `capstone.json` con `fetch` y lo guarda en SQLite.
3. Si ya hay datos, los lee de SQLite y no consulta el servidor.

Las fotos se bajan del mismo repositorio y `expo-image` las guarda en el dispositivo.
Grilled Fish y Lemon Dessert muestran un ícono porque sus fotos en ese repositorio están en
negro; pon las tuyas en `REPLACEMENTS`, dentro de `menu-api.ts`.
Para volver a descargar el menú, borra los datos de la app.

## Qué personalizar

- **Fondo y foto del chef:** las de `assets/images` son recortes de baja resolución de la captura.
  Expórtalas de Figma y reemplázalas con el mismo nombre.
- **Logo:** `src/components/Logo.tsx`.
- **Colores y fuentes:** `src/theme.ts`.
- **Horario:** `src/lib/datetime.ts` (12pm a 10pm).

## Pendiente

- Google y Apple muestran un aviso: requieren credenciales OAuth propias.
- "Forgot your password?" también muestra un aviso; no tiene pantalla en el diseño.
- El carrito del diseño se reemplazó por el avatar que pide el ejercicio. Faltan el buscador y el carrito.
- Los datos viven solo en el dispositivo. Para que el restaurante reciba las reservaciones hace falta un servidor.
