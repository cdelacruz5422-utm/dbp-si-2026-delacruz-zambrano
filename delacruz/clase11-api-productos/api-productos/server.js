const express = require('express');
const app = express();
const PORT = 3000;

// Permite recibir datos en formato JSON
app.use(express.json());

// Publica los archivos de la carpeta public
app.use(express.static('public'));

// "Base de datos" temporal
let productos = [
    { id: 1, nombre: 'Laptop', precio: 850, categoria: 'Computadoras' },
    { id: 2, nombre: 'Mouse', precio: 15, categoria: 'Accesorios' },
    { id: 3, nombre: 'Teclado', precio: 25, categoria: 'Accesorios' }
];
let siguienteId = 4;

// Valida el precio (Mejora 2): devuelve un mensaje de error o null si es válido
function validarPrecio(precio) {
    const esTextoVacio = typeof precio === 'string' && precio.trim() === '';
    const valor = Number(precio);
    if (typeof precio === 'boolean' || precio === null || esTextoVacio || !Number.isFinite(valor)) {
        return 'El precio debe ser un número';
    }
    if (valor < 0) {
        return 'El precio no puede ser negativo';
    }
    return null;
}

// Listar todos los productos
app.get('/productos', (req, res) => {
    res.json(productos);
});

// Mejora 3: buscar por nombre -> GET /buscar?nombre=mouse
// (debe ir antes de cualquier ruta con parámetros que pudiera chocar)
app.get('/buscar', (req, res) => {
    const nombre = (req.query.nombre || '').toString().trim().toLowerCase();
    if (!nombre) {
        return res.status(400).json({
            error: 'Debe enviar el parámetro nombre. Ej: /buscar?nombre=mouse'
        });
    }
    const resultado = productos.filter(p =>
        p.nombre.toLowerCase().includes(nombre)
    );
    res.json(resultado);
});

// Obtener un producto por su id
app.get('/productos/:id', (req, res) => {
    const id = Number(req.params.id);
    const producto = productos.find(p => p.id === id);
    if (!producto) {
        return res.status(404)
            .json({ error: 'Producto no encontrado' });
    }
    res.json(producto);
});

// Crear un producto nuevo
app.post('/productos', (req, res) => {
    const { nombre, precio, categoria } = req.body;
    if (!nombre || precio === undefined) {
        return res.status(400).json({
            error: 'Nombre y precio son obligatorios'
        });
    }
    const errorPrecio = validarPrecio(precio);
    if (errorPrecio) {
        return res.status(400).json({ error: errorPrecio });
    }
    const nuevo = {
        id: siguienteId++,
        nombre,
        precio: Number(precio),
        categoria: categoria || 'Sin categoría'
    };
    productos.push(nuevo);
    res.status(201).json(nuevo);
});

// Actualizar un producto
app.put('/productos/:id', (req, res) => {
    const id = Number(req.params.id);
    const producto = productos.find(p => p.id === id);
    if (!producto) {
        return res.status(404)
            .json({ error: 'Producto no encontrado' });
    }
    const { nombre, precio, categoria } = req.body;
    // Se valida ANTES de modificar para no dejar datos a medias
    if (precio !== undefined) {
        const errorPrecio = validarPrecio(precio);
        if (errorPrecio) {
            return res.status(400).json({ error: errorPrecio });
        }
        producto.precio = Number(precio);
    }
    if (nombre !== undefined) producto.nombre = nombre;
    if (categoria !== undefined) producto.categoria = categoria;
    res.json(producto);
});

// Eliminar un producto
app.delete('/productos/:id', (req, res) => {
    const id = Number(req.params.id);
    const existe = productos.some(p => p.id === id);
    if (!existe) {
        return res.status(404)
            .json({ error: 'Producto no encontrado' });
    }
    productos = productos.filter(p => p.id !== id);
    res.json({ mensaje: 'Producto eliminado' });
});

app.listen(PORT, () => {
    console.log(`Servidor en http://localhost:${PORT}`);
});
