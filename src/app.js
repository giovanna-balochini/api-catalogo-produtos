const express = require('express');
const { ZodError } = require('zod');
const { HttpError } = require('./errors');
const app = express();

app.use(express.json());

const productRoutes = require('./routes/productRoutes');
app.use('/products', productRoutes);

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.use((req, res) => {
    res.status(404).json({ error: { message: 'Rota não encontrada' } });
});

app.use((err, req, res, next) => {
    if (err instanceof ZodError) {
        return res.status(400).json({
            error: {
                message: 'Payload inválido',
                details: err.issues
            }
        });
    }

    if (err instanceof HttpError) {
        return res.status(err.status).json({
            error: {
                message: err.message,
                details: err.details
            }
        });
    }

    return res.status(500).json({ error: { message: 'Erro interno' } });
});

module.exports = app;
