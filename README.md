# El Rincón del Gustito – Sistema de reservas

Aplicación web hecha con **React + Vite + Bootstrap** y un servidor sencillo en **PHP + MySQL (XAMPP)** para gestionar las reservas de mesas de un restaurante.
Tiene dos zonas **separadas**:

| Zona | Dirección | Quién la usa |
|------|-----------|--------------|
| Sitio del cliente | `/` , `/carta`, `/promociones`, `/nosotros`, `/contacto`, `/reservar`, `/opiniones` | Clientes |
| Panel del administrador | `/login` y `/admin/...` | Personal del restaurante |

## 1. Requisitos

- [Node.js](https://nodejs.org) 18 o superior (`node -v`).
- [XAMPP](https://www.apachefriends.org) con **Apache** y **MySQL**.

## 2. Poner en marcha el servidor (XAMPP)

1. Abre el **Panel de control de XAMPP** y pulsa **Start** en *Apache* y en *MySQL*.
2. Copia la carpeta `backend/rincon-api` dentro de `C:\xampp\htdocs\` (debe quedar `C:\xampp\htdocs\rincon-api`).
3. Entra a http://localhost/phpmyadmin → pestaña **Importar** → elige `backend/database.sql` → **Importar**. Esto crea la base `rincon_gustito` con datos de ejemplo.
4. Comprueba que funciona: abre http://localhost/rincon-api/mesas.php. Debe verse una lista de mesas en JSON.

Si tu MySQL tiene clave para `root`, ponla en `backend/rincon-api/config.php`. Si Apache usa otro puerto (por ejemplo 8080), cambia la dirección en `src/api/config.js`.

## 3. Ejecutar la aplicación React

```bash
npm install
npm start
```

Abre la dirección que muestra la terminal (normalmente http://localhost:5173). Otros comandos:

| Comando | Para qué sirve |
|---------|----------------|
| `npm test` | Corre las pruebas con Jest y Testing Library |
| `npm run build` | Genera la versión para producción en `dist/` |

Si `npm install` falla, borra `node_modules` y `package-lock.json` y vuelve a instalar. Abre la terminal **dentro** de la carpeta que tiene el archivo `package.json`.

## 4. Acceso al panel de administración

- Dirección: http://localhost:5173/login (se escribe a mano: el sitio del cliente no tiene enlace al panel)
- Usuario: `admin`
- Clave: `1234`

La clave se guarda con hash en MySQL y el servidor entrega un token al iniciar sesión. Las acciones del administrador (aprobar, editar mesas, ver datos personales de los clientes) piden ese token.

## 5. Cómo se conectan las partes

```
Cliente (/reservar) ──► React ──fetch──► API en PHP ──► MySQL (XAMPP)
                          ▲                                │
Administrador (/admin) ───┘◄──────── se vuelve a pedir cada 10 s
```

- El cliente envía una reserva → queda **Pendiente**.
- El administrador la ve en su panel y la **aprueba o anula**. Como React consulta la API cada 10 segundos, los cambios aparecen sin recargar.
- Si el administrador marca un plato como **agotado**, o añade o elimina un plato o promoción, el cliente lo ve en `/carta` o `/promociones`.
- La API pública de reservas solo devuelve fecha, hora y mesa (para mostrar disponibilidad). Los nombres, teléfonos y pagos solo los recibe el administrador.
- **Sin datos externos:** todo (reservas, mesas, platos, promociones, opiniones, mensajes de contacto y datos del restaurante) vive en MySQL de XAMPP y se pide a la API propia en PHP. La app no consulta ningún servicio de internet.

Archivos de la API (`backend/rincon-api/`): `reservas.php`, `mesas.php`, `platos.php`, `promociones.php`, `opiniones.php`, `mensajes.php`, `configuracion.php`, `login.php`, `salud.php` (¿responde el servidor?), `errores.php` (registro de errores), más `lib.php` (funciones comunes) y `config.php`.

## 6. Estructura del proyecto

```
backend/
├── database.sql              Tablas y datos de ejemplo (importar en phpMyAdmin)
└── rincon-api/               API en PHP (copiar a htdocs)
src/
├── main.jsx, App.jsx         Entrada y rutas (el panel admin carga con React.lazy)
├── api/                      fetch() centralizado (api.js) y dirección del servidor
├── context/                  ReservasContext.jsx (useContext) + reservasReducer.js (useReducer)
├── hooks/                    Hooks propios: useOpiniones, useSalud
├── utils/                    reservas.js (conflictos, fechas), monitoreo.js
├── data/datos.js             Horarios, estados, métodos de pago
├── components/               Componentes reutilizables (formularios, calendario, listas, gráficos, avisos)
├── cliente/                  Páginas del cliente
└── admin/                    Páginas del administrador (incluye Reportes y Opiniones)
.github/workflows/ci.yml      Integración continua (pruebas + build)
```

## 7. Dónde se cumple cada criterio de la rúbrica (parte React)

| Criterio | Dónde está |
|----------|-----------|
| Componentes reutilizables con JSX | `src/components/` |
| `useState` y `useEffect` | Formularios, `ReservasContext.jsx` (carga y actualización cada 10 s) |
| `useReducer` + `useContext` | `reservasReducer.js` y `ReservasContext.jsx` |
| Integración de API y actualización de datos | API propia en PHP/MySQL (`src/api/api.js`), consultada cada 10 s |
| `React.memo` | `BadgeEstado`, `CalendarioMensual`, `ListaReservas`, gráficos, `TablaOcupacion`, `EstadoServidor`, `FormularioOpinion` |
| `useCallback` y `useMemo` | `ReservasContext.jsx`, `Dashboard.jsx`, `Reservas.jsx`, `FormularioReserva.jsx` |
| Carga perezosa | `React.lazy` y `Suspense` en `App.jsx` |
| Pruebas con Jest y Testing Library | `npm test` (archivos `*.test.js` y `*.test.jsx`) |
| Monitoreo continuo | Dashboard → *Estado del servidor*: `salud.php` se consulta cada 15 s (`useSalud.js`) y los errores del navegador se guardan en MySQL (`utils/monitoreo.js`, `errores.php`) |
| CI/CD y mantenimiento | `.github/workflows/ci.yml` (revisa PHP, corre Jest, compila y guarda el build), `.github/dependabot.yml` (actualizaciones), `ErrorBoundary.jsx` |
| Actualización en tiempo real | Los datos se piden al servidor cada 10 s; el panel muestra la hora de la última actualización |
| Reportes y PDF | Admin → *Reportes* (`Reportes.jsx`, `utils/reportes.js`; el PDF sale del botón Imprimir del navegador) |
| Pruebas de usabilidad | Página pública `/opiniones` (y encuesta al final de `/reservar`); resultados en Admin → *Opiniones* |

> Falta aparte (no es código): el diseño en **Figma**, aplicar las pruebas de usabilidad con personas reales y el **PDF** de la sustentación.

## 7. Reglas de las reservas

- El restaurante atiende de **09:00 a 22:00**.
- Se puede llegar cada **30 minutos** (09:00, 09:30, 10:00...). La última hora de llegada es 20:30.
- Cada reserva ocupa la mesa **1 hora y 30 minutos** (por ejemplo, 13:00 a 14:30).
- Una mesa no se puede reservar si el tramo se cruza con otra reserva (13:30 con una reserva de 13:00 está ocupado; 14:30 ya está libre).
- Las reservas **canceladas** liberan la mesa.
- **Cuando pasa la hora de la reserva** (hora de llegada + 1 h 30 min) el estado cambia solo:
  una reserva **Confirmada** pasa a **Completada** y una **Pendiente** que nadie aprobó pasa a **Vencida**.
  Ninguna de las dos tiene botones de acción (se muestra "Sin acciones"). Se calcula con la hora actual
  (`estadoActual()` en `utils/reservas.js`), se actualiza cada minuto y no hace falta recargar la página.
- El cliente debe dejar nombre, teléfono y **correo**.
- Las reglas se comprueban dos veces: en React (respuesta rápida) y en PHP (la validación que cuenta).

- **Adelanto:** toda reserva lleva un pago por adelanto de **S/ 10 por persona** (se cambia en `ADELANTO_POR_PERSONA`, archivo `src/data/datos.js`). El cliente paga por Yape, Plin o transferencia y escribe el código de operación. El administrador **verifica el pago** y recién entonces puede **aprobar** la reserva. Es una simulación: la página no cobra de verdad.
- **Mesas:** el administrador puede crear, editar y eliminar mesas, y cambiar su estado (*Disponible, Mantenimiento, Dañada, Fuera de servicio*). Solo las mesas *Disponibles* se pueden reservar. No se puede eliminar una mesa con reservas pendientes o confirmadas.
- **Reservas confirmadas:** se pueden **editar** o **anular** desde el Dashboard o desde *Reservas* si el cliente cometió un error.

## 8. Cómo probar la aplicación

1. **Reserva normal:** en `/reservar` elige un día en el calendario, personas, hora, mesa y tus datos. Debe salir un mensaje verde.
2. **Pago y aprobación:** entra a `/login` → *Dashboard*. La solicitud aparece en "pendientes" con el adelanto "Por verificar" y **Aprobar** bloqueado. Pulsa **Verificar pago** y luego **Aprobar**.
3. **Cruce de horarios:** reserva la Mesa 01 de 13:00 a 14:30 y luego intenta reservarla a las 14:00: la mesa aparece **OCUPADA**. A las 14:30 sí queda libre.
4. **Horas llenas:** las horas sin mesas libres aparecen en gris y no se pueden elegir.
5. **Capacidad:** elige 6 personas; solo la Mesa 04 queda habilitada.
6. **Editar y anular:** en el Dashboard, en *Reservas confirmadas*, pulsa **Editar** para cambiar la mesa, la hora o las personas, o **Anular** para liberar la mesa.
7. **Calendario:** en *Calendario y horarios* haz clic en distintos días y revisa la tabla de ocupación.
8. **Platos:** en *Platos* marca uno como agotado y revisa `/carta`.
7b. **Completada:** las reservas de ejemplo de hoy (13:00 y 14:00) pasan a **Completada** cuando termina su tiempo (14:30 y 15:30), sin botones de acción. Para verlo de inmediato, en phpMyAdmin cambia la `fecha` de una reserva Confirmada a un día anterior: el Dashboard cuenta una más en *Completadas*.
8b. **Añadir, editar y eliminar plato/promoción:** en *Platos* o *Promociones* pulsa **Añadir plato** / **Añadir promoción**, llena el formulario de la ventana (la foto debe pesar menos de 500 KB) y pulsa **Agregar**: se guarda en MySQL y aparece en `/carta` o `/promociones`. El botón **Editar** de cada fila abre la misma ventana con los datos cargados (si no cambias la foto, se conserva la actual). El botón **Eliminar** pide confirmación y lo borra de la base de datos (también desaparece del sitio del cliente).
9. **Responsive:** reduce el ancho del navegador (o usa el modo móvil) y comprueba que los menús se adaptan.
10. **Mesas:** en *Mesas* crea una mesa nueva, cámbiale el estado a *Dañada* y comprueba que en `/reservar` aparece bloqueada. Prueba eliminar una mesa con reservas (no debe dejar).
11. **Restablecer datos de ejemplo:** en phpMyAdmin vuelve a importar `backend/database.sql`.
12. **Monitoreo:** en el Dashboard, la tarjeta *Estado del servidor* debe decir *En línea*. Apaga MySQL en XAMPP y espera 15 s (o pulsa *Comprobar*): pasa a *Sin respuesta*.
13. **Opiniones:** envía tu opinión desde la página **Tu opinión** (`/opiniones`, también está en el menú y en el pie de página) o desde la encuesta al final de `/reservar`, y revísala en Admin → *Opiniones*.
14. **Servidor apagado:** apaga Apache en XAMPP y recarga: debe salir el aviso con el botón *Reintentar*.

## 9. Paleta de colores

Se define **una sola vez** en `src/estilos.css` (variables `--grafito`, `--dorado`, etc.) y reemplaza los colores de Bootstrap,
por eso las páginas siguen usando las clases normales (`bg-dark`, `btn-warning`, `bg-success`, `text-muted`...).

| Color | Hex | Dónde se ve |
|-------|-----|-------------|
| Negro grafito | `#222222` | Menú lateral, barras de navegación, encabezados de tabla (`bg-dark`, `table-dark`) |
| Gris cálido | `#77736C` | Textos secundarios, etiquetas (`text-muted`, `bg-secondary`) |
| Marfil | `#F5F3EF` | Fondo de las páginas (`body`, `bg-light`) |
| Dorado champagne | `#C6A76A` | Botones destacados, ítem activo del menú, pendientes (`btn-warning`, `btn-primary`, `bg-warning`) |
| Blanco | `#FFFFFF` | Tarjetas, formularios, ventanas emergentes (`card`, `form-control`, `modal-content`) |
| Verde bosque | `#467653` | Reservas confirmadas y mensajes de éxito (`bg-success`, `alert-success`) |
| Ladrillo (extra) | `#A64B3C` | Solo canceladas y errores (`bg-danger`); no está en el diseño original |

Para cambiar un color basta con editar su variable al inicio de `estilos.css`.

## 10. Integrantes