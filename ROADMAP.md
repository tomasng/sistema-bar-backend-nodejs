# 🗺️ Roadmap de Aprendizaje hacia Desarrollador Backend Junior

Este documento registra tu progreso real paso a paso. Se actualizará **automáticamente** cada vez que completemos y validemos un nuevo tema con su tilde `[x]` y fecha correspondiente.

---

## 📌 FASE 1: Fundamentos Sólidos de JavaScript
- [x] **Variables y Tipos de Datos Primitivos** (`let`, `const`, strings, numbers, booleans) — *(Completado: Octubre 2026)*
- [x] **Estructuras de Control y Flujo** (`if/else`, switch, operadores lógicos `&&`, `||`, ternarios) — *(Completado: Octubre 2026)*
- [x] **Colecciones de Datos** (Arrays y Objetos literales, acceso y modificación de propiedades) — *(Completado: Octubre 2026)*
- [x] **Funciones y Modularización** (Funciones clásicas, arrow functions, parámetros, `return`) — *(Completado: Octubre 2026)*
- [x] **Métodos Avanzados de Arrays** (`.map()`, `.filter()`, `.reduce()`, `.find()`, `.forEach()`) — *(Completado: Octubre 2026)*
- [x] **Programación Asíncrona** (Callbacks, Promesas, `async / await`, manejo de errores con `try / catch`) — *(Completado: Octubre 2026)*

---

## 📌 FASE 2: Backend con Node.js y Express (Arquitectura REST)
- [x] **Node.js Core y Módulos del Sistema** (`fs/promises`, `path`, lectura y escritura de archivos `.json`) — *(Completado: Octubre 2026)*
- [x] **Servidor HTTP con Express** (Instalación de paquetes, arranque de servidor con `app.listen`) — *(Completado: Octubre 2026)*
- [x] **Diseño de APIs REST: Métodos HTTP y Status Codes** (`GET`, `POST`, códigos 200, 400, 404, 500) — *(Completado: Octubre 2026)*
- [x] **CRUD Completo con Persistencia** (Actualizaciones con `PUT`, eliminaciones con `DELETE`) — *(Completado: 07/10/2026)*
- [x] **Middlewares Personalizados y Seguridad** (Logger global con `app.use`, `next()`, Patovica de autenticación por headers/query) — *(Completado: 07/10/2026)*
- [x] **Modularización Profesional con `express.Router()`** (División en `rutasBar.js`, `rutasAdmin.js` y `app17.js`) — *(Completado: 22/10/2026)*
- [x] **Manejo Centralizado de Errores y Variables de Entorno** (Middleware de 4 parámetros `(err, req, res, next)` y archivo `.env` con `dotenv`) — *(Completado: 23/10/2026)*
- [x] **Validación de Datos en Backend** (Uso de bibliotecas de validación como Joi o Zod para blindar las entradas) — *(Completado: 27/10/2026)*

---

## 📌 FASE 3: Bases de Datos Profesionales (Persistencia Real)
- [x] **Introducción a Bases de Datos Relacionales (SQL)**: Modelado de tablas, claves primarias y foráneas (SQLite / PostgreSQL) — *(Completado: 27/10/2026)*
- [x] **Consultas SQL Esenciales y Relaciones**: `INSERT` de ventas, `UPDATE` de stock y consultas combinadas con `JOIN` — *(Completado: 29/10/2026)*
- [x] **Configuración de Respaldo Local e Historial (`AGENTS.md` + `historico_conversaciones.txt`)** — *(Completado: 02/11/2026)*
- [x] **ORM Moderno (Prisma ORM)**: Conectar Node.js con base de datos mediante modelos tipados y migraciones (`schema.prisma`, `PrismaClient`, `.upsert()`, `.findMany()`) — *(Completado: 02/11/2026)*
- [x] **Relaciones entre Entidades**: 1 a muchos (`realizarVenta` con `findUnique`, `venta.create` con `tragoId`, `{ decrement: 1 }`, `include: { trago: true }` y `.aggregate()`) — *(Completado: 04/11/2026)*

---

## 📌 FASE 4: Autenticación, Seguridad y Autorización
- [x] **Hashing de Contraseñas**: Seguridad con `bcrypt` (nunca guardar passwords en texto plano: `bcrypt.hash` y `bcrypt.compare` en `app23_bcrypt.js`) — *(Completado: 06/11/2026)*
- [x] **Autenticación con JWT (JSON Web Tokens)**: Registro (`/register`), Login (`/login`), emisión con `jwt.sign` y middleware `verificarToken` con `jwt.verify` (`app24_jwt.js`) — *(Completado: 09/11/2026)*
- [x] **Control de Acceso por Roles (RBAC)**: Middleware `soloAdmin` para diferenciar permisos (Rol: Cliente vs. Rol: Administrador en `/caja-fuerte`) — *(Completado: 09/11/2026)*

---

## 📌 FASE 5: Control de Versiones con Git y Portafolio
- [x] **Git y GitHub**: Control de versiones, ramas, commits descriptivos y subida de repositorio a la nube (`tomasng/sistema-bar-backend-nodejs`) — *(Completado: 09/11/2026)*
- [x] **Documentación de APIs**: Escribir `README.md` profesionales con ejemplos de endpoints para reclutadores — *(Completado: 09/11/2026)*
- [x] **Despliegue a la Nube (Deploy)**: Subir servidores Node.js a plataformas gratuitas (**Render.com** conectado a GitHub con despliegue continuo) accesibles desde cualquier navegador — *(Completado: 09/11/2026)*

---

## 📌 FASE 6: Proyectos Finales y Salida Laboral
- [x] **Proyecto 1: Sistema de Gestión de Comercio / API de Bar Completa** (CRUD + Base de Datos SQLite + Autenticación Bcrypt/JWT + Frontend Full-Stack en `app25_proyecto_bar.js` y `bar_fullstack.html`) — *(Completado: 12/11/2026)*
- [x] **Proyecto 2: API de E-commerce o Reservas** (Manejo de estados `PENDIENTE`/`CONFIRMADA`/`CANCELADA`, pagos de seña y turnos anti-overbooking `409 Conflict` en `app26_proyecto_reservas.js` y `reservas_fullstack.html`) — *(Completado: 18/11/2026)*
- [x] **Proyecto 3: Marketplace E-Commerce Completo & App Móvil V4.0 (iOS + Android PWA)** (Roles `COMPRADOR`/`VENDEDOR` con blindaje anti-escalada de privilegios, email en registro y login con timeout resiliente `Promise.race`, menú hamburguesa de filtrado avanzado por precio y estado `NUEVO`/`USADO`, vista de detalle con miniaturas sugeridas, modal de tarjeta, carrito, consultas, reseñas verificadas, canal de chat interno en vivo para vendedores e instalación como App Móvil en iPhone y Android en `app27_proyecto_ecommerce.js` y `ecommerce_fullstack.html`) — *(Completado: 29/11/2026)*
- [x] **Proyecto 4 (Entorno Privado / Propiedad Intelectual Protegida)**: Plataforma Multiplataforma V3.5 (PC + iOS + Android PWA con Safe-Area) FinTech Social Marketplace Modular de 10 módulos y **24 tablas + 14 índices (incl. órdenes de cobro QR Posnet e índice único parcial de boletos activos) en PostgreSQL Cloud (Neon — AWS São Paulo)** desplegada **24/7 en Render.com** desde repositorio privado independiente (excluido del repo público mediante `.gitignore`), con **galería multi-imagen (hasta 6 fotos comprimidas en `<canvas>`, carrusel táctil `scroll-snap`, fotos sin recorte `object-fit: contain`, zoom hover PC sobre área real de foto y visor fullscreen móvil con swipe)**, **Posnet QR dinámico anti-estafas** (monto fijado exclusivamente en servidor por el vendedor con `FOR UPDATE` y un solo uso, botón minimalista dorado en modo oscuro / negro en modo claro + `Cargar monto`), **unificación total de 500+ emojis a íconos SVG minimalistas multiplataforma**, **cámaras a pantalla completa nativa (`100vw × 100dvh` con `env(safe-area-inset-*)` para QR, Verificación Facial KYC y captura de DNI)**, selector híbrido de números (tablero deslizante de 100 números + azar `+1/+3/+5` + compra ACID `409`), blindaje de inputs monetarios argentinos, auditoría UX/A11y dual-agent (`Impeccable` — `0` defectos), saldo con ojito de privacidad (`$ •••••`), compresión HTTP GZIP, fin del `N+1`, fail-fast de secretos, Splash Screen dorado metálico inteligente, Social Marketplace, Billetera Home Banking móvil, Deep Links + Open Graph + Placa HD 9:16 con QR, Visitas + Destacados, Hora AR 24 hs, Transferencias y Alias P2P ACID, cifrado **`AES-256-GCM`**, Brevo HTTPS API, Backoffice `/admin` con 2FA, Sorteos Semanales, Múltiples Ganadores con Segunda Vuelta, Suscripciones SaaS, WebAuthn y Paleta Negro Grafito + Dorado — *(Completado V3.5: 18/12/2026)*
- [ ] **Armado de CV, LinkedIn y Postulaciones**: Estrategia de búsqueda para puestos Trainee / Jr y captación de clientes freelance — *(Próximo paso)*
