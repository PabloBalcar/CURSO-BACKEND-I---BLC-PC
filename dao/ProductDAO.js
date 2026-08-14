const Product = require("../models/product.model");

class ProductDAO {
  async getAll() {
    return await Product.find();
  }

  async getPaginated({ limit, page, query, sort }) {
    const filtro = {};

    if (query) {
      if (query === "true" || query === "false") {
        filtro.status = query === "true";
      } else {
        filtro.category = query;
      }
    }

    const skip = (page - 1) * limit;

    let consulta = Product.find(filtro);

    if (sort === "asc") {
      consulta = consulta.sort({ price: 1 });
    }

    if (sort === "desc") {
      consulta = consulta.sort({ price: -1 });
    }

    const productos = await consulta.skip(skip).limit(limit);

    const totalProducts = await Product.countDocuments(filtro);

    const totalPages = Math.ceil(totalProducts / limit);

    return {
      productos,
      totalPages,
    };
  }

  async getById(id) {
    return await Product.findById(id);
  }

  async create(productData) {
    return await Product.create(productData);
  }

  async update(id, productData) {
    return await Product.findByIdAndUpdate(id, productData, { new: true });
  }

  async delete(id) {
    return await Product.findByIdAndDelete(id);
  }
}

module.exports = ProductDAO;
