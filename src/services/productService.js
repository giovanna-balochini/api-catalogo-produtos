const { HttpError } = require('../errors');
const {
    insertProduct,
    selectProductById,
    selectProducts,
    softDeleteProductById,
    updateProductById
} = require('../repositories/productRepository');

const normalizeListParams = ({ page, limit }) => {
    const safePage = Number.isInteger(page) && page > 0 ? page : 1;
    const safeLimit = Number.isInteger(limit) && limit > 0 && limit <= 100 ? limit : 20;
    return { page: safePage, limit: safeLimit };
};

const createProduct = (data) => {
    try {
        return insertProduct(data);
    } catch (err) {
        if (err && err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            throw new HttpError(409, 'SKU já existe');
        }
        throw err;
    }
};

const getProductById = (id) => selectProductById(id);

const listProducts = (params) => {
    const { page, limit } = normalizeListParams(params);
    const { items, total } = selectProducts({ ...params, page, limit });
    return {
        items,
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
    };
};

const updateProduct = (id, patch) => {
    try {
        return updateProductById(id, patch);
    } catch (err) {
        if (err && err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            throw new HttpError(409, 'SKU já existe');
        }
        throw err;
    }
};

const deleteProduct = (id) => softDeleteProductById(id);

module.exports = {
    createProduct,
    deleteProduct,
    getProductById,
    listProducts,
    updateProduct
};
