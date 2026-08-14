const express = require("express");
const app = express();

require("dotenv").config();

const conectarDB = require("./database");

const PORT = 8080;

const { engine } = require("express-handlebars");
const path = require("path");

const http = require("http");
const { Server } = require("socket.io");

const cartsRouter = require("./routes/carts.router");
const productsRouter = require("./routes/products.router");
const viewsRouter = require("./routes/views.router");

const ProductDAO = require("./dao/ProductDAO");
const productDAO = new ProductDAO();

// Crear servidor HTTP
const httpServer = http.createServer(app);

// Crear Socket.io
const io = new Server(httpServer);

// middleware
app.use(express.json());

app.engine("handlebars", engine());
app.set("view engine", "handlebars");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));

app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);
app.use("/", viewsRouter);

// Socket.io
io.on("connection", async (socket) => {
  console.log("Cliente conectado a Socket.io");

  // Enviar productos actuales al cliente
  const productos = await productDAO.getAll();

  socket.emit(
    "productos",
    productos.map((producto) => producto.toObject()),
  );

  // Agregar producto
  socket.on("agregarProducto", async (producto) => {
    try {
      await productDAO.create(producto);

      const productos = await productDAO.getAll();

      io.emit(
        "productos",
        productos.map((producto) => producto.toObject()),
      );
    } catch (error) {
      console.error("Error al agregar producto:", error);
    }
  });

  // Eliminar producto
  socket.on("eliminarProducto", async (productoId) => {
    try {
      await productDAO.delete(productoId);

      const productos = await productDAO.getAll();

      io.emit(
        "productos",
        productos.map((producto) => producto.toObject()),
      );
    } catch (error) {
      console.error("Error al eliminar producto:", error);
    }
  });
});

app.get("/", (req, res) => {
  res.send("Bienvenido a BLC PC");
});

conectarDB();

httpServer.listen(PORT, () => {
  console.log(`Servidor escuchando en el puerto ${PORT}`);
});
