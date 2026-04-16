process.env.DB_PATH = ':memory:';

const test = require('node:test');
const assert = require('node:assert/strict');

const app = require('../src/app');

const startServer = () =>
    new Promise((resolve) => {
        const server = app.listen(0, () => {
            const { port } = server.address();
            resolve({ server, baseUrl: `http://localhost:${port}` });
        });
    });

const requestJson = async (baseUrl, path, options) => {
    const res = await fetch(`${baseUrl}${path}`, {
        ...options,
        headers: {
            'content-type': 'application/json',
            ...(options && options.headers ? options.headers : {})
        }
    });
    const text = await res.text();
    const body = text ? JSON.parse(text) : undefined;
    return { res, body };
};

test('CRUD de produtos', async (t) => {
    const { server, baseUrl } = await startServer();
    t.after(() => server.close());

    {
        const { res, body } = await requestJson(baseUrl, '/products', {
            method: 'POST',
            body: JSON.stringify({
                sku: 'SKU-001',
                name: 'Notebook',
                priceCents: 350000,
                stock: 10
            })
        });

        assert.equal(res.status, 201);
        assert.equal(body.product.sku, 'SKU-001');
        assert.equal(body.product.priceCents, 350000);
        assert.equal(body.product.stock, 10);
        assert.ok(body.product.id);
    }

    {
        const { res, body } = await requestJson(baseUrl, '/products', { method: 'GET' });
        assert.equal(res.status, 200);
        assert.equal(body.total, 1);
        assert.equal(body.items.length, 1);
        assert.equal(body.items[0].sku, 'SKU-001');
    }

    let createdId;
    {
        const { body } = await requestJson(baseUrl, '/products', { method: 'GET' });
        createdId = body.items[0].id;
    }

    {
        const { res, body } = await requestJson(baseUrl, `/products/${createdId}`, { method: 'GET' });
        assert.equal(res.status, 200);
        assert.equal(body.product.id, createdId);
    }

    {
        const { res, body } = await requestJson(baseUrl, `/products/${createdId}`, {
            method: 'PATCH',
            body: JSON.stringify({ stock: 5 })
        });
        assert.equal(res.status, 200);
        assert.equal(body.product.stock, 5);
    }

    {
        const { res } = await requestJson(baseUrl, `/products/${createdId}`, { method: 'DELETE' });
        assert.equal(res.status, 204);
    }

    {
        const { res } = await requestJson(baseUrl, `/products/${createdId}`, { method: 'GET' });
        assert.equal(res.status, 404);
    }
});
