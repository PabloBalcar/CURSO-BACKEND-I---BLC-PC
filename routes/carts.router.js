const express = require("express");

const router = express.Router();

const CartDAO = require("../dao/CartDAO");

const cartDAO = new CartDAO();

// POST /api/carts
// Crear carrito vacío
router.post("/", async (req, res) => {
  try {
    const nuevoCarrito = await cartDAO.create();

    res.status(201).json({
      status: "success",
      payload: nuevoCarrito,
    });
  } catch (error) {
    console.error("Error al crear carrito:", error);

    res.status(500).json({
      status: "error",
      message: "Error al crear el carrito",
    });
  }
});

// GET /api/carts/:cid
// Obtener carrito con información completa de los productos
router.get("/:cid", async (req, res) => {
  try {
    const { cid } = req.params;

    const carrito = await cartDAO.getById(cid);

    if (!carrito) {
      return res.status(404).json({
        status: "error",
        message: "Carrito no encontrado",
      });
    }

    res.json({
      status: "success",
      payload: carrito,
    });
  } catch (error) {
    console.error("Error al obtener carrito:", error);

    res.status(400).json({
      status: "error",
      message: "ID de carrito inválido",
    });
  }
});

// POST /api/carts/:cid/products/:pid
// Agregar producto al carrito
router.post("/:cid/products/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;

    const carrito = await cartDAO.addProduct(cid, pid);

    if (!carrito) {
      return res.status(404).json({
        status: "error",
        message: "Carrito no encontrado",
      });
    }

    res.json({
      status: "success",
      payload: carrito,
    });
  } catch (error) {
    console.error("Error al agregar producto:", error);

    res.status(400).json({
      status: "error",
      message: "Error al agregar el producto al carrito",
    });
  }
});

// DELETE /api/carts/:cid/products/:pid
// Eliminar producto del carrito
router.delete("/:cid/products/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;

    const carrito = await cartDAO.deleteProduct(cid, pid);

    if (!carrito) {
      return res.status(404).json({
        status: "error",
        message: "Carrito no encontrado",
      });
    }

    res.json({
      status: "success",
      payload: carrito,
    });
  } catch (error) {
    console.error("Error al eliminar producto:", error);

    res.status(400).json({
      status: "error",
      message: "Error al eliminar el producto del carrito",
    });
  }
});

// PUT /api/carts/:cid
// Actualizar todos los productos del carrito
router.put("/:cid", async (req, res) => {
  try {
    const { cid } = req.params;

    const { products } = req.body;

    if (!Array.isArray(products)) {
      return res.status(400).json({
        status: "error",
        message: "El campo products debe ser un array",
      });
    }

    const carrito = await cartDAO.updateCart(cid, products);

    if (!carrito) {
      return res.status(404).json({
        status: "error",
        message: "Carrito no encontrado",
      });
    }

    res.json({
      status: "success",
      payload: carrito,
    });
  } catch (error) {
    console.error("Error al actualizar carrito:", error);

    res.status(400).json({
      status: "error",
      message: "Error al actualizar el carrito",
    });
  }
});

// PUT /api/carts/:cid/products/:pid
// Actualizar cantidad de un producto
router.put("/:cid/products/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;

    const { quantity } = req.body;

    if (quantity === undefined || quantity < 1) {
      return res.status(400).json({
        status: "error",
        message: "La cantidad debe ser mayor a 0",
      });
    }

    const carrito = await cartDAO.updateProductQuantity(cid, pid, quantity);

    if (!carrito) {
      return res.status(404).json({
        status: "error",
        message: "Carrito o producto no encontrado",
      });
    }

    res.json({
      status: "success",
      payload: carrito,
    });
  } catch (error) {
    console.error("Error al actualizar cantidad:", error);

    res.status(400).json({
      status: "error",
      message: "Error al actualizar la cantidad",
    });
  }
});

// DELETE /api/carts/:cid
// Vaciar carrito
router.delete("/:cid", async (req, res) => {
  try {
    const { cid } = req.params;

    const carrito = await cartDAO.clearCart(cid);

    if (!carrito) {
      return res.status(404).json({
        status: "error",
        message: "Carrito no encontrado",
      });
    }

    res.json({
      status: "success",
      message: "Carrito vaciado correctamente",
      payload: carrito,
    });
  } catch (error) {
    console.error("Error al vaciar carrito:", error);

    res.status(400).json({
      status: "error",
      message: "Error al vaciar el carrito",
    });
  }
});

module.exports = router;
