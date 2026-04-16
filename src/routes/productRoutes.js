const express = require('express');
const { z } = require('zod');
const { createProduct, deleteProduct, getProductById, listProducts, updateProduct } = require('../services/productService');

const router = express.Router();

const parseIntParam = (value) => {
    if (value === undefined) return undefined;
    const parsed = Number.parseInt(value, 10);
    if (Number.isNaN(parsed)) return undefined;
    return parsed;
};

const parseBoolParam = (value) => {
    if (value === undefined) return undefined;
    if (value === 'true' || value === '1') return true;
    if (value === 'false' || value === '0') return false;
    return undefined;
};

const productCreateSchema = z
    .object({
        sku: z.string().trim().min(1).max(64),
        name: z.string().trim().min(1).max(200),
        description: z.string().trim().max(2000).optional(),
        priceCents: z.number().int().nonnegative().optional(),
        price: z.number().nonnegative().optional(),
        stock: z.number().int().nonnegative().optional().default(0),
        isActive: z.boolean().optional().default(true)
    })
    .refine((data) => data.priceCents !== undefined || data.price !== undefined, {
        message: 'Informe priceCents ou price'
    });

const productUpdateSchema = z
    .object({
        sku: z.string().trim().min(1).max(64).optional(),
        name: z.string().trim().min(1).max(200).optional(),
        description: z.string().trim().max(2000).optional().nullable(),
        priceCents: z.number().int().nonnegative().optional(),
        price: z.number().nonnegative().optional(),
        stock: z.number().int().nonnegative().optional(),
        isActive: z.boolean().optional()
    })
    .refine((data) => Object.keys(data).length > 0, { message: 'Informe ao menos um campo para atualizar' });

router.get("/", (req, res, next) => {
    try {
        const page = parseIntParam(req.query.page) ?? 1;
        const limit = parseIntParam(req.query.limit) ?? 20;
        const search = typeof req.query.search === 'string' ? req.query.search : undefined;
        const minPriceCents = parseIntParam(req.query.minPriceCents);
        const maxPriceCents = parseIntParam(req.query.maxPriceCents);
        const isActive = parseBoolParam(req.query.isActive);

        const result = listProducts({ page, limit, search, minPriceCents, maxPriceCents, isActive });
        res.json(result);
    } catch (err) {
        next(err);
    }
});

router.get("/:id", (req, res, next) => {
    try {
        const id = Number.parseInt(req.params.id, 10);
        if (Number.isNaN(id)) return res.status(400).json({ error: { message: 'id inválido' } });

        const product = getProductById(id);
        if (!product) return res.status(404).json({ error: { message: 'Produto não encontrado' } });

        res.json({ product });
    } catch (err) {
        next(err);
    }
});

router.post("/", (req, res, next) => {
    try {
        const data = productCreateSchema.parse(req.body);
        const priceCents = data.priceCents ?? Math.round(data.price * 100);

        const product = createProduct({
            sku: data.sku,
            name: data.name,
            description: data.description,
            priceCents,
            stock: data.stock,
            isActive: data.isActive
        });

        res.status(201).json({ product });
    } catch (err) {
        next(err);
    }
});

router.put("/:id", (req, res, next) => {
    try {
        const id = Number.parseInt(req.params.id, 10);
        if (Number.isNaN(id)) return res.status(400).json({ error: { message: 'id inválido' } });

        const data = productCreateSchema.parse(req.body);
        const priceCents = data.priceCents ?? Math.round(data.price * 100);

        const product = updateProduct(id, {
            sku: data.sku,
            name: data.name,
            description: data.description,
            priceCents,
            stock: data.stock,
            isActive: data.isActive
        });

        if (!product) return res.status(404).json({ error: { message: 'Produto não encontrado' } });
        res.json({ product });
    } catch (err) {
        next(err);
    }
});

router.patch("/:id", (req, res, next) => {
    try {
        const id = Number.parseInt(req.params.id, 10);
        if (Number.isNaN(id)) return res.status(400).json({ error: { message: 'id inválido' } });

        const data = productUpdateSchema.parse(req.body);
        const priceCents = data.priceCents ?? (data.price !== undefined ? Math.round(data.price * 100) : undefined);

        const product = updateProduct(id, {
            sku: data.sku,
            name: data.name,
            description: data.description === null ? undefined : data.description,
            priceCents,
            stock: data.stock,
            isActive: data.isActive
        });

        if (!product) return res.status(404).json({ error: { message: 'Produto não encontrado' } });
        res.json({ product });
    } catch (err) {
        next(err);
    }
});

router.delete("/:id", (req, res, next) => {
    try {
        const id = Number.parseInt(req.params.id, 10);
        if (Number.isNaN(id)) return res.status(400).json({ error: { message: 'id inválido' } });

        const deleted = deleteProduct(id);
        if (!deleted) return res.status(404).json({ error: { message: 'Produto não encontrado' } });

        res.status(204).send();
    } catch (err) {
        next(err);
    }
});

module.exports = router;
