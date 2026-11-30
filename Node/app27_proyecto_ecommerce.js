require('dotenv').config();
const express = require('express');
const path = require('path');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { DatabaseSync } = require('node:sqlite');
const nodemailer = require('nodemailer');
const { number } = require('zod');
const { error } = require('console');

const app = express();

// Habilitamos hasta 10MB para permitir subir fotos reales desde la PC o el celular
app.use(express.json({ limit: '10mb' }));

const JWT_SECRET = process.env.JWT_SECRET || 'clave_secreta_marketplace_2026';
const db = new DatabaseSync(path.join(__dirname, 'ecomerce_proyecto3.db'));

// 1. Creación de las 5 Tablas del Marketplace
db.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        rol TEXT NOT NULL
    );


    CREATE TABLE IF NOT EXISTS productos(
        id  INTEGER PRIMARY KEY AUTOINCREMENT,
        vendedor_id INTEGER NOT NULL,
        nombre TEXT NOT NULL,
        descripcion TEXT NOT NULL,
        precio INTEGER NOT NULL,
        stock INTEGER NOT NULL,
        imagen TEXT NOT NULL,
        FOREIGN KEY (vendedor_id) REFERENCES usuarios(id)
    );

    CREATE TABLE IF NOT EXISTS compras (
        id  INTEGER PRIMARY KEY AUTOINCREMENT,
        comprador_id INTEGER NOT NULL,
        producto_id INTEGER NOT NULL,
        cantidad INTEGER NOT NULL,
        metodo_pago TEXT NOT NULL,
        cuotas INTEGER DEFAULT 1,
        total_pagado INTEGER NOT NULL,
        fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (comprador_id) REFERENCES usuarios(id),
        FOREIGN KEY (producto_id) REFERENCES productos(id)
    );


    CREATE TABLE IF NOT EXISTS consultas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        producto_id INTEGER NOT NULL,
        usuario_nombre TEXT NOT NULL,
        pregunta TEXT NOT NULL,
        respuesta TEXT,
        fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (producto_id) REFERENCES productos(id)
    );


    CREATE TABLE IF NOT EXISTS resenas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        producto_id INTEGER NOT NULL,
        comprador_id INTEGER NOT NULL,
        puntuacion INTEGER NOT NULL,
        comentario TEXT NOT NULL,
        fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (producto_id) REFERENCES productos(id),
        FOREIGN KEY (comprador_id) REFERENCES usuarios(id)
    );
    
`);

// 2. Función para Enviar Correo al Cliente (al Registrarse o al Iniciar Sesión)
async function enviarCorreoBienvenida(nombre, email, rol, tipo = 'REGISTRO') {
    const intentoCorreo = async () => {
        let transporter;
        let usandoGmailReal = false;
        if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
            usandoGmailReal = true;
            transporter = nodemailer.createTransport({
                service: 'gmail',
                connectionTimeout: 2500,
                greetingTimeout: 2500,
                socketTimeout: 2500,
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS
                }
            });
        } else {
            const cuentaPrueba = await nodemailer.createTestAccount();
            transporter = nodemailer.createTransport({
                host: cuentaPrueba.smtp.host,
                port: cuentaPrueba.smtp.port,
                secure: cuentaPrueba.smtp.secure,
                connectionTimeout: 2500,
                greetingTimeout: 2500,
                socketTimeout: 2500,
                auth: {
                    user: cuentaPrueba.user,
                    pass: cuentaPrueba.pass
                }
            });
        }
        const asunto = tipo === 'LOGIN'
            ? `👋 ¡Hola de nuevo ${nombre}! Ingresaste a nuestro Marketplace`
            : `🎉 ¡Bienvenido/a ${nombre} a nuestro Marketplace!`;
        const mensajePrincipal = tipo === 'LOGIN'
            ? `Acabás de iniciar sesión en tu cuenta con perfil de <b>${rol}</b>. ¡Qué alegría tenerte de vuelta!`
            : `Tu cuenta fue creada con éxito con el perfil de <b>${rol}</b>. ¡Gracias por sumarte!`;
        const info = await transporter.sendMail({
            from: `"Marketplace de Tomás 🛒" <${process.env.EMAIL_USER || 'bienvenida@marketplacetomas.com'}>`,
            to: email,
            subject: asunto,
            html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; background: #0f172a; color: #f8fafc; border-radius: 12px;">
          <h2 style="color: #f59e0b;">¡Hola ${nombre}! 👋</h2>
          <p>${mensajePrincipal}</p>
          <hr style="border-color: #334155;" />
          <small style="color: #94a3b8;">Correo enviado automáticamente a ${email} por el Marketplace de Tomás.</small>
        </div>
      `
        });
        if (usandoGmailReal) {
            console.log(`✅ Correo REAL (${tipo}) enviado al cliente: ${email}`);
            return null;
        } else {
            const urlVistaPrevia = nodemailer.getTestMessageUrl(info);
            console.log(`📩 Correo (${tipo}) enviado a ${email}. Ver correo: ${urlVistaPrevia}`);
            return urlVistaPrevia;
        }
    };

    try {
        const timeout = new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Tiempo máximo de espera SMTP alcanzado (2.5s)')), 2500)
        );
        return await Promise.race([intentoCorreo(), timeout]);
    } catch (err) {
        console.log('⚠️ Aviso de correo:', err.message);
        return null;
    }
}

// 3. Semilla Inicial (1 Vendedor, 1 Comprador y 2 Productos con Imagen)

async function inicializarDatos() {
    const hash = await bcrypt.hashSync('1234', 10);
    const insUser = db.prepare(
        'INSERT OR IGNORE INTO usuarios (nombre, email, password_hash, rol) VALUES (?, ?, ?, ?)'
    );
    insUser.run('Tomas_Vendedor', 'tomas@vendedor.com', hash, 'VENDEDOR');
    insUser.run('Martin_Comprador', 'martin@comprador.com', hash, 'COMPRADOR');

    const cantProd = db.prepare('SELECT COUNT(*) AS total FROM productos').get().total;
    if (cantProd === 0) {
        const vendedor = db.prepare("SELECT id FROM  usuarios WHERE rol = 'VENDEDOR' LIMIT 1").get();
        const insProd = db.prepare(`
      INSERT INTO productos (vendedor_id, nombre, descripcion, precio, stock, imagen)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
        insProd.run(
            vendedor.id,
            'Kit Bartender Profecional Acero',
            'Cacerola 750ml + Jigger medidor + Cuchara trenzada + Colador.',
            45000,
            10,
            'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=600'
        );

        insProd.run(
            vendedor.id,
            'Botella Gin Artesanal Botánico 750ml',
            'Destilado triple en alambique de cobre con bayas de enebro y cítricos.',
            28000,
            15,
            'https://images.unsplash.com/photo-1563223771-5fe4038fbfc9?w=600'
        );
    }
    console.log('✅ Marketplace inicializado en ecommerce_proyecto3.db');

}


// 4. Middleware JWT para identificar al Usuario conectado

function verificarToken(req, res, next) {
    const token = req.headers['authorization'];
    if (!token) {
        return res.status(401).json({ error: 'Debés iniciar sesión para realizar esta acción.' });

    }
    try {
        req.usuario = jwt.verify(token, JWT_SECRET);
        next();
    } catch (err) {
        return res.status(403).json({ error: 'Sesión inválida o expirada. Volvé a iniciar sesión.' });

    }
}


// 5. Ruta Principal (Frontend del Marketplace)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'ecommerce_fullstack.html'));
});


// 6. POST /api/registro - Registro PÚBLICO (Fuerza siempre el rol COMPRADOR por seguridad)
app.post('/api/registro', async (req, res) => {
    const { nombre, email, password } = req.body;
    const rol = 'COMPRADOR'; // 🔒 Nadie desde afuera puede auto-asignarse VENDEDOR
    if (!nombre || !email || !password) {
        return res.status(400).json({
            error: 'Completá nombre, email y contraseña para crear tu cuenta de cliente.'
        });
    }
    const existe = db.prepare('SELECT id FROM usuarios WHERE nombre = ? OR email = ?').get(nombre, email);
    if (existe) {
        return res.status(409).json({ error: 'Ese nombre de usuario o correo ya está registrado.' });
    }
    const hash = await bcrypt.hash(password, 10);
    const info = db.prepare(
        'INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES (?, ?, ?, ?)'
    ).run(nombre, email, hash, rol);
    const linkCorreo = await enviarCorreoBienvenida(nombre, email, rol);
    const token = jwt.sign({ id: info.lastInsertRowid, nombre, email, rol }, JWT_SECRET, { expiresIn: '4h' });
    res.status(201).json({
        mensaje: `¡Bienvenido/a ${nombre}! Tu cuenta de COMPRADOR fue creada y enviamos un correo a ${email}.`,
        linkCorreo,
        token,
        usuario: { id: info.lastInsertRowid, nombre, email, rol }
    });
});
// 6.B POST /api/admin/crear-vendedor - Solo el Dueño/Vendedor actual puede habilitar otro VENDEDOR
app.post('/api/admin/crear-vendedor', verificarToken, async (req, res) => {
    if (req.usuario.rol !== 'VENDEDOR') {
        return res.status(403).json({
            error: '🚫 Acceso denegado: Solo el Dueño o Administrador puede dar de alta nuevos vendedores.'
        });
    }
    const { nombre, email, password } = req.body;
    const rol = 'VENDEDOR';
    if (!nombre || !email || !password) {
        return res.status(400).json({ error: 'Completá nombre, email y contraseña del nuevo vendedor.' });
    }
    const existe = db.prepare('SELECT id FROM usuarios WHERE nombre = ? OR email = ?').get(nombre, email);
    if (existe) {
        return res.status(409).json({ error: 'Ese nombre de usuario o correo ya existe.' });
    }
    const hash = await bcrypt.hash(password, 10);
    db.prepare(
        'INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES (?, ?, ?, ?)'
    ).run(nombre, email, hash, rol);
    const linkCorreo = await enviarCorreoBienvenida(nombre, email, rol);
    res.status(201).json({
        mensaje: `✅ Nuevo VENDEDOR "${nombre}" (${email}) dado de alta con éxito por ${req.usuario.nombre}.`,
        linkCorreo
    });
});



// 7. POST /api/login - Iniciar sesión y enviar correo de bienvenida al cliente
app.post('/api/login', async (req, res) => {
    const { nombre, password } = req.body;
    const user = db.prepare('SELECT * FROM usuarios WHERE nombre = ? OR email = ?').get(nombre, nombre);
    if (!user) {
        return res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
    }
    const coincide = await bcrypt.compare(password, user.password_hash);
    if (!coincide) {
        return res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
    }
    // 📩 Enviamos el correo al email del cliente también cuando inicia sesión
    const linkCorreo = await enviarCorreoBienvenida(user.nombre, user.email, user.rol, 'LOGIN');
    const token = jwt.sign({ id: user.id, nombre: user.nombre, email: user.email, rol: user.rol }, JWT_SECRET, { expiresIn: '4h' });
    res.json({
        mensaje: `¡Bienvenido de nuevo, ${user.nombre}! Se envió el aviso de ingreso a tu correo (${user.email}).`,
        linkCorreo,
        token,
        usuario: { id: user.id, nombre: user.nombre, email: user.email, rol: user.rol }
    });
});

// 8. GET /api/productos - Listar catálogo con vendedor, promedio de estrellas, consultas y reseñas

app.get('/api/productos', (req, res) => {
    const productos = db.prepare(`
    SELECT productos.*, usuarios.nombre AS vendedor_nombre
    FROM productos
    INNER JOIN usuarios ON productos.vendedor_id = usuarios.id
    ORDER BY productos.id DESC
  `).all();

    const catalogo = productos.map(p => {
        const consultas = db.prepare('SELECT * FROM consultas WHERE producto_id = ? ORDER BY id DESC').all(p.id);
        const resenas = db.prepare(`
      SELECT resenas.*, usuarios.nombre AS comprador_nombre
      FROM resenas
      INNER JOIN usuarios ON resenas.comprador_id = usuarios.id
      WHERE resenas.producto_id = ?
      ORDER BY resenas.id DESC
    `).all(p.id);

        const promedio = resenas.length > 0
            ? (resenas.reduce((acc, r) => acc + r.puntuacion, 0) / resenas.length).toFixed(1)
            : null;
        return { ...p, promedio_estrellas: promedio, consultas, resenas };
    });

    res.json(catalogo);
});
// Migración automática: Agrega columnas 'categoria' y 'condicion' (NUEVO / USADO) si no existen

try { db.exec("ALTER TABLE productos ADD COLUMN categoria TEXT DEFAULT 'Coctelería'"); } catch (e) { }
try { db.exec("ALTER TABLE productos ADD COLUMN condicion TEXT DEFAULT 'NUEVO'"); } catch (e) { }

// 9. POST /api/productos - Publicar producto con imagen, categoría y condición (Solo VENDEDOR)
app.post('/api/productos', verificarToken, (req, res) => {
    if (req.usuario.rol !== 'VENDEDOR') {
        return res.status(403).json({ error: 'Solo los usuarios con rol VENDEDOR pueden publicar productos.' });
    }

    const { nombre, descripcion, precio, stock, imagen, categoria, condicion } = req.body;
    const catFinal = categoria || 'General';
    const condFinal = ['NUEVO', 'USADO'].includes(condicion) ? condicion : 'NUEVO';

    if (!nombre || !descripcion || !precio || !stock || !imagen) {
        return res.status(400).json({ error: 'Completá todos los datos del producto y cargá su imagen.' });
    }
    db.prepare(`
    INSERT INTO productos (vendedor_id, nombre, descripcion, precio, stock, imagen, categoria, condicion)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(req.usuario.id, nombre, descripcion, Number(precio), Number(stock), imagen, catFinal, condFinal);
    res.status(201).json({ mensaje: `¡Producto "${nombre}" (${condFinal} - ${catFinal}) publicado con éxito!` });
});


// 10. POST /api/comprar - Comprar con Tarjeta de Crédito, Débito o Transferencia
app.post('/api/comprar', verificarToken, (req, res) => {
    const { producto_id, cantidad, metodo_pago, cuotas } = req.body;
    const cant = Number(cantidad) || 1;
    const cantCuotas = metodo_pago == 'CREDITO' ? (Number(cuotas) || 1) : 1;

    if (!producto_id || !['CREDITO', 'DEBITO', 'TRANSFERENCIA'].includes(metodo_pago)) {
        return res.status(400).json({ error: 'Seleccioná un producto y un método de pago válido (CREDITO, DEBITO o TRANSFERENCIA).' });

    }

    const producto = db.prepare('SELECT * FROM productos WHERE id = ?').get(producto_id);
    if (!producto) {
        return res.status(404).json({ error: 'El producto no existe.' });

    }
    if (producto.stock < cant) {
        return res.status(400).json({ error: `Stock insuficiente. Solo quedan ${producto.stock} unidades.` });
    }

    const totalPagado = producto.precio * cant;
    const valorCuota = Math.round(totalPagado / cantCuotas);

    // Descontar stock y registrar la compra
    db.prepare('UPDATE productos SET stock = stock - ? WHERE id = ?').run(cant, producto_id);
    db.prepare(`
        INSERT INTO compras (comprador_id, producto_id, cantidad, metodo_pago, cuotas, total_pagado)
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(req.usuario.id, producto_id, cant, metodo_pago, cantCuotas, totalPagado);

    const detallePago = metodo_pago === 'CREDITO'
        ? `Tarjeta de Crédito en ${cantCuotas} cuota(s) de $${valorCuota}`
        : (metodo_pago === 'DEBITO' ? 'Tarjeta de Débito (1 pago)' : 'Transferencia Bancaria');

    res.status(201).json({
        mensaje: `¡Compra exitosa de ${cant}x "${producto.nombre}" por $${totalPagado} con ${detallePago}! Ya estás habilitado para puntuar este producto.`
    });
});

// 11. POST /api/consultas - Hacer una consulta sobre un producto

app.post('/api/consultas', verificarToken, (req, res) => {
    const { producto_id, pregunta } = req.body;
    if (!producto_id || !pregunta) {
        return res.status(400).json({ error: 'Escribí tu consulta sobre el producto.' });
    }
    db.prepare(`
        INSERT INTO consultas (producto_id, usuario_nombre, pregunta)
        VALUES (?,?,?)
      `).run(producto_id, req.usuario.nombre, pregunta);

    res.status(201).json({ mensaje: 'Tu consulta fue publicada. El vendedor te responderá pronto.' });

});


// 12. PUT /api/consultas/:id/responder - El VENDEDOR responde una consulta

app.put('/api/consultas/:id/responder', verificarToken, (req, res) => {
    if (req.usuario.rol !== 'VENDEDOR') {
        return res.status(403).json({ error: 'Solo un VENDEDOR puede responder consultas.' });
    }
    const { respuesta } = req.body;
    if (!respuesta) {
        return res.status(400).json({ error: 'Escribí una respuesta.' });

    }
    db.prepare('UPDATE consultas SET respuesta = ? WHERE id = ?').run(respuesta, Number(req.params.id));
    res.json({ mensaje: 'Respuesta publicada con éxito.' });
});

// 13. POST /api/resenas - Calificar con Estrellas (1 a 5) y Comentario (SOLO COMPRADORES QUE COMPRARON)
app.post('/api/resenas', verificarToken, (req, res) => {
    const { producto_id, puntuacion, comentario } = req.body;
    const puntos = Number(puntuacion);

    if (!producto_id || !comentario || puntos < 1 || puntos > 5) {
        return res.status(400).json({
            error: 'Elegí una puntuación de 1 a 5 estrellas y escribí tu comentario.'

        });
    }
    // REGLA DE ORO: Verificar que este usuario realmente haya comprado este producto

    const compro = db.prepare(
        'SELECT id FROM compras WHERE comprador_id = ? AND producto_id = ?'
    ).get(req.usuario.id, producto_id);

    if (!compro) {
        return res.status(403).json({
            error: '🚫 Solo las personas que compraron este producto pueden dejar una puntuación y reseña.'
        });
    }

    db.prepare(`
        INSERT INTO resenas (producto_id, comprador_id, puntuacion, comentario)
        VALUES(?,?,?,?)
        `).run(producto_id, req.usuario.id, puntos, comentario);

    res.status(201).json({
        mensaje: `¡Gracias por tu reseña de ${puntos} ⭐! Tu opinión ayuda a otros compradores.`
    });

});

// 14. PUT /api/productos/:id - Editar precio, stock, categoría o condición (NUEVO/USADO) (Solo VENDEDOR)

app.put('/api/productos/:id', verificarToken, (req, res) => {
    if (req.usuario.rol !== 'VENDEDOR') {
        return res.status(403).json({ error: 'Solo un VENDEDOR puede editar productos.' });
    }
    const prodId = Number(req.params.id);
    const { precio, stock, categoria, condicion } = req.body;

    const prod = db.prepare('SELECT * FROM productos WHERE id =?').get(prodId);
    if (!prod) {
        return res.status(404).json({ error: 'Producto no encontrado.' });
    }

    const nuevoPrecio = precio !== undefined ? Number(precio) : prod.precio;
    const nuevoStock = stock !== undefined ? Number(stock) : prod.stock;
    const nuevaCat = categoria || prod.categoria || 'General';
    const nuevaCond = ['NUEVO', 'USADO'].includes(condicion) ? condicion : (prod.condicion || 'NUEVO');

    db.prepare(`
        UPDATE productos
        SET precio = ?, stock = ?, categoria = ?, condicion = ?
        WHERE id = ?
    `).run(nuevoPrecio, nuevoStock, nuevaCat, nuevaCond, prodId);

    res.json({ mensaje: `✅ Producto "${prod.nombre}" actualizado ($${nuevoPrecio} | Stock: ${nuevoStock} | ${nuevaCond}).` });
});

// 15. DELETE /api/productos/:id - Eliminar producto del catálogo (Solo VENDEDOR)

app.delete('/api/productos/:id', verificarToken, (req, res) => {
    if (req.usuario.rol !== 'VENDEDOR') {
        return res.status(403).json({ error: 'Solo un VENDEDOR puede eliminar productos.' });

    }
    const prodId = Number(req.params.id);
    db.prepare('DELETE FROM consultas WHERE producto_id = ?').run(prodId);
    db.prepare('DELETE FROM resenas WHERE producto_id = ?').run(prodId);
    db.prepare('DELETE FROM compras WHERE producto_id = ?').run(prodId);
    db.prepare('DELETE FROM productos WHERE id = ?').run(prodId);

    res.json({ mensaje: '🗑️ Producto eliminado correctamente del catálogo.' });
});
// 16. GET /api/mis-compras - Historial de compras y tickets del COMPRADOR conectado
app.get('/api/mis-compras', verificarToken, (req, res) => {
    const compras = db.prepare(`
    SELECT compras.*, productos.nombre AS producto_nombre, productos.imagen, productos.condicion
    FROM compras
    INNER JOIN productos ON compras.producto_id = productos.id
    WHERE compras.comprador_id = ?
    ORDER BY compras.id DESC
  `).all(req.usuario.id);

    res.json(compras);
});
// 17. GET /api/admin/ventas - Reporte de Caja y Ventas Totales para el VENDEDOR/DUEÑO
app.get('/api/admin/ventas', verificarToken, (req, res) => {
    if (req.usuario.rol !== 'VENDEDOR') {
        return res.status(403).json({ error: 'Acceso exclusivo para VENDEDOR.' });
    }
    const ventas = db.prepare(`
    SELECT compras.*, usuarios.nombre AS comprador_nombre, productos.nombre AS producto_nombre
    FROM compras
    INNER JOIN usuarios ON compras.comprador_id = usuarios.id
    INNER JOIN productos ON compras.producto_id = productos.id
    ORDER BY compras.id DESC
  `).all();

    const totalRecaudado = db.prepare(
        'SELECT COALESCE(SUM(total_pagado), 0) AS total FROM compras'
    ).get().total;

    res.json({ totalRecaudado, cantidadVentas: ventas.length, ventas });
});

// 18. CANAL DE CONVERSACIÓN PRIVADO (EXCLUSIVO PARA VENDEDORES)

db.exec(`
    CREATE TABLE IF NOT EXISTS chat_vendedores(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        vendedor_id INTEGER NOT NULL,
        vendedor_nombre TEXT NOT NULL,
        mensaje TEXT NOT NULL,
        fecha DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        
`);

// GET /api/admin/chat - Leer historial del canal de vendedores
app.get('/api/admin/chat', verificarToken, (req, res) => {
    if (req.usuario.rol !== 'VENDEDOR') {
        return res.status(403).json({ error: '🚫 Acceso denegado: Canal exclusivo para VENDEDORES.' });
    }
    const mensajes = db.prepare('SELECT * FROM chat_vendedores ORDER BY id ASC').all();
    res.json(mensajes);
});

// POST /api/admin/chat - Enviar mensaje al canal de vendedores
app.post('/api/admin/chat', verificarToken, (req, res) => {
    if (req.usuario.rol != 'VENDEDOR') {
        return res.status(403).json({ error: '🚫 Acceso denegado: Solo VENDEDORES pueden escribir en este canal.' });
    }
    const { mensaje } = req.body;
    if (!mensaje || !mensaje.trim()) {
        return res.status(400).json({ error: 'Escribí un mensaje para enviar al canal.' });

    }
    db.prepare(`
        INSERT INTO chat_vendedores (vendedor_id, vendedor_nombre, mensaje)
        VALUES (?,?,?)
        `).run(req.usuario.id, req.usuario.nombre, mensaje.trim());

    res.status(201).json({ mensaje: 'Mensaje enviado al canal de vendedores.' });

});

// 14. Inicializar Marketplace y Encender Servidor

const PORT = process.env.PORT || 3003;
inicializarDatos().then(() => {
    app.listen(PORT, () => {
        console.log(`🛒 Marketplace E-Commerce corriendo en http://localhost:${PORT}`);
    });
});