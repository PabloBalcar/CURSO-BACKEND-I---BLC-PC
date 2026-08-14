const express = require("express");

const router = express.Router();

const ProductDAO = require("../dao/ProductDAO");

const productDAO = new ProductDAO();

// GET /api/products
// Soporta: limit, page, query, sort
router.get("/", async (req, res) => {
  try {
    let { limit = 10, page = 1, query, sort } = req.query;

    limit = Number(limit);
    page = Number(page);

    const resultado = await productDAO.getPaginated({
      limit,
      page,
      query,
      sort,
    });

    const { productos, totalPages } = resultado;

    const hasPrevPage = page > 1;
    const hasNextPage = page < totalPages;

    const prevPage = hasPrevPage ? page - 1 : null;
    const nextPage = hasNextPage ? page + 1 : null;

    const baseUrl = `${req.protocol}://${req.get("host")}${req.baseUrl}`;

    const prevLink = hasPrevPage
      ? `${baseUrl}?limit=${limit}&page=${prevPage}${query ? `&query=${query}` : ""}${sort ? `&sort=${sort}` : ""}`
      : null;

    const nextLink = hasNextPage
      ? `${baseUrl}?limit=${limit}&page=${nextPage}${query ? `&query=${query}` : ""}${sort ? `&sort=${sort}` : ""}`
      : null;

    res.json({
      status: "success",
      payload: productos,
      totalPages,
      prevPage,
      nextPage,
      page,
      hasPrevPage,
      hasNextPage,
      prevLink,
      nextLink,
    });
  } catch (error) {
    console.error("Error al obtener productos:", error);

    res.status(500).json({
      status: "error",
      message: "Error al obtener los productos",
    });
  }
});

// GET /api/products/:pid
router.get("/:pid", async (req, res) => {
  try {
    const { pid } = req.params;

    const producto = await productDAO.getById(pid);

    if (!producto) {
      return res.status(404).json({
        status: "error",
        message: "Producto no encontrado",
      });
    }

    res.json({
      status: "success",
      payload: producto,
    });
  } catch (error) {
    console.error("Error al obtener producto:", error);

    res.status(400).json({
      status: "error",
      message: "ID de producto inválido",
    });
  }
});

// POST /api/products
router.post("/", async (req, res) => {
  try {
    const {
      title,
      description,
      code,
      price,
      status,
      stock,
      category,
      thumbnails,
    } = req.body;

    // Validación de campos
    if (
      !title ||
      !description ||
      !code ||
      price === undefined ||
      status === undefined ||
      stock === undefined ||
      !category ||
      !thumbnails
    ) {
      return res.status(400).json({
        status: "error",
        message: "Faltan campos obligatorios",
      });
    }

    // Validación del precio
    if (price <= 0) {
      return res.status(400).json({
        status: "error",
        message: "El precio debe ser mayor a 0",
      });
    }

    // Validación del stock
    if (stock < 0) {
      return res.status(400).json({
        status: "error",
        message: "El stock no puede ser negativo",
      });
    }

    const nuevoProducto = await productDAO.create({
      title,
      description,
      code,
      price,
      status,
      stock,
      category,
      thumbnails,
    });

    res.status(201).json({
      status: "success",
      payload: nuevoProducto,
    });
  } catch (error) {
    console.error("Error al crear producto:", error);

    // Código duplicado
    if (error.code === 11000) {
      return res.status(400).json({
        status: "error",
        message: "El código del producto ya existe",
      });
    }

    res.status(500).json({
      status: "error",
      message: "Error al crear el producto",
    });
  }
});

// PUT /api/products/:pid
router.put("/:pid", async (req, res) => {
  try {
    const { pid } = req.params;

    // Evitamos que puedan modificar el _id
    delete req.body._id;
    delete req.body.id;

    const productoActualizado = await productDAO.update(pid, req.body);

    if (!productoActualizado) {
      return res.status(404).json({
        status: "error",
        message: "Producto no encontrado",
      });
    }

    res.json({
      status: "success",
      payload: productoActualizado,
    });
  } catch (error) {
    console.error("Error al actualizar producto:", error);

    res.status(400).json({
      status: "error",
      message: "Error al actualizar el producto",
    });
  }
});

// DELETE /api/products/:pid
router.delete("/:pid", async (req, res) => {
  try {
    const { pid } = req.params;

    const productoEliminado = await productDAO.delete(pid);

    if (!productoEliminado) {
      return res.status(404).json({
        status: "error",
        message: "Producto no encontrado",
      });
    }

    res.json({
      status: "success",
      message: "Producto eliminado correctamente",
      payload: productoEliminado,
    });
  } catch (error) {
    console.error("Error al eliminar producto:", error);

    res.status(400).json({
      status: "error",
      message: "Error al eliminar el producto",
    });
  }
});

module.exports = router;
