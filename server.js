require('dotenv').config();
const express = require('express');
const sql = require('mssql');
const cors = require('cors');
const path = require('path');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const app = express();
app.use(cors());
app.use(express.json());

// Servir archivos desde la raíz
app.use(express.static(__dirname));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

const dbConfig = {
    user: 'sa',
    password: '123456',
    server: '127.0.0.1',
    port: 1433,
    database: 'EstanciasMalegrande',
    options: { encrypt: false, trustServerCertificate: true }
};

app.post('/api/reservaciones', async (req, res) => {
    const { alojamiento, cliente, telefono, fecha_entrada, fecha_salida } = req.body;
    try {
        let pool = await sql.connect(dbConfig);
        await pool.request()
            .input('aloj', sql.VarChar, alojamiento)
            .input('cli', sql.VarChar, cliente)
            .input('tel', sql.VarChar, telefono)
            .input('ent', sql.Date, fecha_entrada)
            .input('sal', sql.Date, fecha_salida)
            .query("INSERT INTO Reservaciones (alojamiento, cliente, telefono, fecha_entrada, fecha_salida, estatus) VALUES (@aloj, @cli, @tel, @ent, @sal, 'pendiente_pago')");
        res.status(200).json({ mensaje: "Reserva registrada" });
    } catch (err) {
        console.error("Error SQL:", err);
        res.status(500).json({ error: "Error al guardar en BD: " + err.message });
    }
});

app.post('/api/crear-sesion-pago', async (req, res) => {
    const { precio, alojamiento } = req.body;
    try {
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [{
                price_data: {
                    currency: 'mxn',
                    product_data: { name: `Reserva: ${alojamiento}` },
                    unit_amount: Math.round(precio * 100),
                },
                quantity: 1,
            }],
            mode: 'payment',
            success_url: `${req.headers.origin}/index.html?pago=exitoso`,
            cancel_url: `${req.headers.origin}/index.html?pago=cancelado`,
        });
        res.status(200).json({ url: session.url });
    } catch (err) {
        console.error("Error Stripe:", err);
        res.status(500).json({ error: "Error en Stripe: " + err.message });
    }
});

app.listen(3000, () => console.log("Servidor iniciado en http://localhost:3000"));