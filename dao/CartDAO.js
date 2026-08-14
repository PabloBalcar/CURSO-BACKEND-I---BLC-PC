const Cart = require("../models/cart.model");

class CartDAO {
  // Crear un carrito vacío
  async create() {
    return await Cart.create({
      products: [],
    });
  }

  // Obtener un carrito por ID
  // populate trae la información completa de los productos
  async getById(id) {
    return await Cart.findById(id).populate("products.product");
  }

  // Agregar un producto al carrito
  async addProduct(cartId, productId) {
    const cart = await Cart.findById(cartId);

    if (!cart) {
      return null;
    }

    const productoExistente = cart.products.find(
      (item) => item.product.toString() === productId,
    );

    if (productoExistente) {
      productoExistente.quantity += 1;
    } else {
      cart.products.push({
        product: productId,
        quantity: 1,
      });
    }

    await cart.save();

    return await Cart.findById(cartId).populate("products.product");
  }

  // Eliminar un producto del carrito
  async deleteProduct(cartId, productId) {
    const cart = await Cart.findById(cartId);

    if (!cart) {
      return null;
    }

    cart.products = cart.products.filter(
      (item) => item.product.toString() !== productId,
    );

    await cart.save();

    return await Cart.findById(cartId).populate("products.product");
  }

  // Actualizar todos los productos del carrito
  async updateCart(cartId, products) {
    const cart = await Cart.findByIdAndUpdate(
      cartId,
      { products },
      { new: true },
    ).populate("products.product");

    return cart;
  }

  // Actualizar la cantidad de un producto
  async updateProductQuantity(cartId, productId, quantity) {
    const cart = await Cart.findById(cartId);

    if (!cart) {
      return null;
    }

    const producto = cart.products.find(
      (item) => item.product.toString() === productId,
    );

    if (!producto) {
      return null;
    }

    producto.quantity = quantity;

    await cart.save();

    return await Cart.findById(cartId).populate("products.product");
  }

  // Vaciar carrito
  async clearCart(cartId) {
    const cart = await Cart.findByIdAndUpdate(
      cartId,
      { products: [] },
      { new: true },
    );

    return cart;
  }
}

module.exports = CartDAO;
