const express = require("express");

const router = express.Router();

const CartDAO = require("../dao/CartDAO");
const cartDAO = new CartDAO();

const ProductDAO = require("../dao/ProductDAO");
const productDAO = new ProductDAO();

// GET /products
router.get("/products", async (req, res) => {
  try {
    let { limit = 10, page = 1 } = req.query;

    limit = Number(limit);
    page = Number(page);

    const resultado = await productDAO.getPaginated({
      limit,
      page,
    });

    const productos = resultado.productos.map((producto) =>
      producto.toObject(),
    );

    const { totalPages } = resultado;

    res.render("products/home", {
      productos,
      totalPages,
      page,
      hasPrevPage: page > 1,
      hasNextPage: page < totalPages,
      prevPage: page > 1 ? page - 1 : null,
      nextPage: page < totalPages ? page + 1 : null,
    });
  } catch (error) {
    console.error("Error al cargar productos:", error);

    res.status(500).send("Error al cargar los productos");
  }
});

// GET /products/:pid
router.get("/products/:pid", async (req, res) => {
  try {
    const { pid } = req.params;

    const producto = await productDAO.getById(pid);

    if (!producto) {
      return res.status(404).send("Producto no encontrado");
    }

    res.render("products/detail", {
      producto: producto.toObject(),
    });
  } catch (error) {
    console.error("Error al cargar el producto:", error);

    res.status(400).send("ID de producto inválido");
  }
});

// GET /carts/:cid
router.get("/carts/:cid", async (req, res) => {
  try {
    const { cid } = req.params;

    const carrito = await cartDAO.getById(cid);

    if (!carrito) {
      return res.status(404).send("Carrito no encontrado");
    }

    res.render("carts/detail", {
      carrito: carrito.toObject(),
    });
  } catch (error) {
    console.error("Error al cargar el carrito:", error);

    res.status(400).send("ID de carrito inválido");
  }
});

// GET /realtimeproducts
router.get("/realtimeproducts", async (req, res) => {
  try {
    const productos = await productDAO.getAll();

    res.render("products/realtimeproducts", {
      productos: productos.map((producto) => producto.toObject()),
    });
  } catch (error) {
    console.error("Error al cargar productos:", error);

    res.status(500).send("Error al cargar los productos");
  }
});
module.exports = router;
