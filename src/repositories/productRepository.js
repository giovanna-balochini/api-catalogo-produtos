const { db } = require('../db');

const mapProductRow = (row) => {
    if (!row) return null;
    return {
        id: row.id,
        sku: row.sku,
        name: row.name,
        description: row.description,
        priceCents: row.price_cents,
        stock: row.stock,
        isActive: Boolean(row.is_active),
        createdAt: row.created_at,
        updatedAt: row.updated_at
    };
};

const insertProduct = ({ sku, name, description, priceCents, stock, isActive }) => {
    const stmt = db.prepare(`
        INSERT INTO products (sku, name, description, price_cents, stock, is_active)
        VALUES (@sku, @name, @description, @priceCents, @stock, @isActive)
    `);

    const result = stmt.run({
        sku,
        name,
        description: description ?? null,
        priceCents,
        stock,
        isActive: isActive ? 1 : 0
    });

    return selectProductById(result.lastInsertRowid);
};

const selectProductById = (id) => {
    const stmt = db.prepare(`
        SELECT id, sku, name, description, price_cents, stock, is_active, created_at, updated_at
        FROM products
        WHERE id = ? AND deleted_at IS NULL
    `);
    return mapProductRow(stmt.get(id));
};

const updateProductById = (id, patch) => {
    const columns = [];
    const params = { id };

    if (patch.sku !== undefined) {
        columns.push('sku = @sku');
        params.sku = patch.sku;
    }
    if (patch.name !== undefined) {
        columns.push('name = @name');
        params.name = patch.name;
    }
    if (patch.description !== undefined) {
        columns.push('description = @description');
        params.description = patch.description ?? null;
    }
    if (patch.priceCents !== undefined) {
        columns.push('price_cents = @priceCents');
        params.priceCents = patch.priceCents;
    }
    if (patch.stock !== undefined) {
        columns.push('stock = @stock');
        params.stock = patch.stock;
    }
    if (patch.isActive !== undefined) {
        columns.push('is_active = @isActive');
        params.isActive = patch.isActive ? 1 : 0;
    }

    if (columns.length === 0) return selectProductById(id);

    const stmt = db.prepare(`
        UPDATE products
        SET ${columns.join(', ')}
        WHERE id = @id AND deleted_at IS NULL
    `);
    const result = stmt.run(params);
    if (result.changes === 0) return null;
    return selectProductById(id);
};

const softDeleteProductById = (id) => {
    const stmt = db.prepare(`
        UPDATE products
        SET deleted_at = datetime('now')
        WHERE id = ? AND deleted_at IS NULL
    `);
    const result = stmt.run(id);
    return result.changes > 0;
};

const selectProducts = ({ page, limit, search, minPriceCents, maxPriceCents, isActive }) => {
    const where = ['deleted_at IS NULL'];
    const params = {};

    if (search) {
        where.push('(name LIKE @search OR sku LIKE @search)');
        params.search = `%${search}%`;
    }
    if (minPriceCents !== undefined) {
        where.push('price_cents >= @minPriceCents');
        params.minPriceCents = minPriceCents;
    }
    if (maxPriceCents !== undefined) {
        where.push('price_cents <= @maxPriceCents');
        params.maxPriceCents = maxPriceCents;
    }
    if (isActive !== undefined) {
        where.push('is_active = @isActive');
        params.isActive = isActive ? 1 : 0;
    }

    const offset = (page - 1) * limit;
    params.limit = limit;
    params.offset = offset;

    const countStmt = db.prepare(`SELECT COUNT(*) as total FROM products WHERE ${where.join(' AND ')}`);
    const total = countStmt.get(params).total;

    const stmt = db.prepare(`
        SELECT id, sku, name, description, price_cents, stock, is_active, created_at, updated_at
        FROM products
        WHERE ${where.join(' AND ')}
        ORDER BY created_at DESC, id DESC
        LIMIT @limit OFFSET @offset
    `);

    const items = stmt.all(params).map(mapProductRow);

    return { items, total };
};

module.exports = {
    insertProduct,
    selectProductById,
    selectProducts,
    softDeleteProductById,
    updateProductById
};
