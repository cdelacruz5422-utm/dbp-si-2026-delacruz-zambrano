const lista = document.getElementById('lista');
const formulario = document.getElementById('formulario');
const mensaje = document.getElementById('mensaje');

// GET: obtiene y muestra los productos
async function cargarProductos() {
    const respuesta = await fetch('/productos');
    const productos = await respuesta.json();
    lista.innerHTML = '';
    productos.forEach(p => {
        const li = document.createElement('li');
        li.textContent = `${p.id} - ${p.nombre} (${p.categoria}): $${p.precio} `;

        // Mejora 4: botón Eliminar que invoca DELETE
        const btnEliminar = document.createElement('button');
        btnEliminar.textContent = 'Eliminar';
        btnEliminar.addEventListener('click', () => eliminarProducto(p.id));
        li.appendChild(btnEliminar);

        lista.appendChild(li);
    });
}

// DELETE: elimina un producto por su id
async function eliminarProducto(id) {
    const respuesta = await fetch(`/productos/${id}`, { method: 'DELETE' });
    if (!respuesta.ok) {
        const datos = await respuesta.json();
        mensaje.textContent = datos.error;
    } else {
        mensaje.textContent = '';
    }
    cargarProductos();
}

// POST: envía el formulario a la API
formulario.addEventListener('submit', async (e) => {
    e.preventDefault();
    const respuesta = await fetch('/productos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            nombre: document.getElementById('nombre').value,
            precio: document.getElementById('precio').value,
            categoria: document.getElementById('categoria').value
        })
    });
    if (!respuesta.ok) {
        // Muestra el error 400 de la API (ej. precio negativo)
        const datos = await respuesta.json();
        mensaje.textContent = datos.error;
        return;
    }
    mensaje.textContent = '';
    formulario.reset();
    cargarProductos();
});

cargarProductos();
