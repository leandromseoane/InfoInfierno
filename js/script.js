document.addEventListener("DOMContentLoaded", () => {

    const formContacto = document.getElementById("form-contacto");
    const mensajeFormEl = document.getElementById("mensaje-form");
    const productosContainer = document.getElementById("productos-container");
    const carritoItemsContainer = document.getElementById("carrito-items");
    const carritoTotalEl = document.getElementById("carrito-total");
    const contadorBadgeEl = document.getElementById("contador-badge");
    const btnFinalizar = document.getElementById("btn-finalizar");
    const btnVaciar = document.getElementById("btn-vaciar");
    const mensajeTiendaEl = document.getElementById("mensaje-tienda");

    const STORAGE_KEY = "infoInfiernoCarrito";
    let productosDisponibles = [];
    let carrito = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

    function mostrarMensajeForm(texto, tipo) {
        if (!mensajeFormEl) return;
        mensajeFormEl.textContent = texto;
        mensajeFormEl.className = `mensaje-form ${tipo}`;
    }

    function validarEmail(correo) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(correo);
    }

    if (formContacto) {
        const inputNombre = document.getElementById("nombre");
        const inputCorreo = document.getElementById("correo");
        const inputTelefono = document.getElementById("telefono");
        const inputMensaje = document.getElementById("mensaje");

        [inputNombre, inputCorreo, inputTelefono, inputMensaje].forEach((campo) => {
            if (!campo) return;
            campo.addEventListener("input", () => {
                campo.classList.remove("input-error");
            });
        });

        formContacto.addEventListener("submit", async (e) => {
            e.preventDefault();

            const nombre = inputNombre.value.trim();
            const correo = inputCorreo.value.trim();
            const telefono = inputTelefono.value.trim();
            const mensaje = inputMensaje.value.trim();

            let hayErrores = false;

            if (nombre.length < 3) {
                inputNombre.classList.add("input-error");
                hayErrores = true;
            }

            if (!validarEmail(correo)) {
                inputCorreo.classList.add("input-error");
                hayErrores = true;
            }

            if (telefono.length < 10) {
                inputTelefono.classList.add("input-error");
                hayErrores = true;
            }

            if (mensaje.length < 4) {
                inputMensaje.classList.add("input-error");
                hayErrores = true;
            }

            if (hayErrores) {
                mostrarMensajeForm(
                    "Revisá los campos marcados: ingresá un nombre y apellido válidos, un correo electrónico correcto, teléfono valido y un mensaje de al menos 4 caracteres.",
                    "error"
                );
                return;
            }

            try {
                mostrarMensajeForm("Enviando solicitud...", "info");
                const respuesta = await fetch(formContacto.action, {
                    method: formContacto.method,
                    body: new FormData(formContacto),
                    headers: { Accept: "application/json" }
                });

                if (respuesta.ok) {
                    formContacto.reset();
                    mostrarMensajeForm(
                        "¡Solicitud exitosa! Nos pondremos en contacto a la brevedad.",
                        "exito"
                    );
                } else {
                    mostrarMensajeForm(
                        "Hubo un problema al enviar el formulario. Intentá nuevamente más tarde.",
                        "error"
                    );
                }
            } catch (error) {
                console.error("Error al enviar formulario:", error);
                mostrarMensajeForm(
                    "Error de conexión al enviar la solicitud. Verificá tu internet.",
                    "error"
                );
            }
        });
    }

    function formatearPrecio(valor) {
        return "$" + Number(valor).toLocaleString("es-AR");
    }

    function guardarCarrito() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(carrito));
    }

    function mostrarMensaje(texto, tipo = "info") {
        if (!mensajeTiendaEl) return;
        mensajeTiendaEl.textContent = texto;
        mensajeTiendaEl.className = `mensaje-tienda ${tipo}`;
        clearTimeout(mensajeTiendaEl._timer);
        mensajeTiendaEl._timer = setTimeout(() => {
            mensajeTiendaEl.textContent = "";
            mensajeTiendaEl.className = "mensaje-tienda";
        }, 3500);
    }

    async function cargarProductos() {
        if (!productosContainer) return;

        try {
            const respuesta = await fetch("../data/productos.json");
            if (!respuesta.ok) {
                throw new Error(`Error HTTP: ${respuesta.status}`);
            }
            productosDisponibles = await respuesta.json();
            renderizarProductos(productosDisponibles);
        } catch (error) {
            console.error("Error al cargar productos:", error);
            productosContainer.innerHTML =
                '<p class="estado-carga">No se pudieron cargar los productos.</p>';
        }
    }

    function renderizarProductos(lista) {
        productosContainer.innerHTML = "";

        lista.forEach((producto) => {
            const card = document.createElement("article");
            card.className = "producto-card";

            card.innerHTML = `
                <div class="producto-img-wrapper">
                    <img src="${producto.imagen}" alt="${producto.titulo}">
                </div>
                <div class="producto-contenido">
                    <h3>${producto.titulo}</h3>
                    <p class="producto-desc">${producto.descripcion}</p>
                    <p class="producto-precio">${formatearPrecio(producto.precio)}</p>
                    <button type="button" class="btn-agregar" data-id="${producto.id}">
                        Agregar al carrito
                    </button>
                </div>
            `;

            productosContainer.appendChild(card);
        });
    }

    function agregarAlCarrito(idProducto) {
        const producto = productosDisponibles.find((p) => p.id === idProducto);
        if (!producto) return;

        const existente = carrito.find((item) => item.id === idProducto);
        if (existente) {
            existente.cantidad += 1;
        } else {
            carrito.push({
                id: producto.id,
                titulo: producto.titulo,
                precio: producto.precio,
                imagen: producto.imagen,
                cantidad: 1
            });
        }

        guardarCarrito();
        renderizarCarrito();
        mostrarMensaje(`Agregaste "${producto.titulo}" al carrito.`, "exito");
    }

    function cambiarCantidad(idProducto, delta) {
        const item = carrito.find((p) => p.id === idProducto);
        if (!item) return;

        item.cantidad += delta;
        if (item.cantidad <= 0) {
            carrito = carrito.filter((p) => p.id !== idProducto);
        }

        guardarCarrito();
        renderizarCarrito();
    }

    function eliminarDelCarrito(idProducto) {
        carrito = carrito.filter((p) => p.id !== idProducto);
        guardarCarrito();
        renderizarCarrito();
        mostrarMensaje("Producto eliminado del carrito.", "info");
    }

    function renderizarCarrito() {
        if (!carritoItemsContainer) return;

        const totalUnidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);
        const totalPrecio = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

        if (contadorBadgeEl) {
            contadorBadgeEl.textContent = `${totalUnidades} ${totalUnidades === 1 ? "ítem" : "ítems"}`;
        }
        if (carritoTotalEl) carritoTotalEl.textContent = formatearPrecio(totalPrecio);

        if (carrito.length === 0) {
            carritoItemsContainer.innerHTML = '<p class="carrito-vacio">Tu carrito está vacío.</p>';
            return;
        }

        carritoItemsContainer.innerHTML = "";

        carrito.forEach((item) => {
            const fila = document.createElement("div");
            fila.className = "carrito-item";
            const subtotal = item.precio * item.cantidad;

            fila.innerHTML = `
                <div class="carrito-item-info">
                    <h4>${item.titulo}</h4>
                    <p>${formatearPrecio(item.precio)} c/u · Subtotal: <strong>${formatearPrecio(subtotal)}</strong></p>
                </div>
                <div class="carrito-item-controles">
                    <button type="button" class="btn-qty" data-action="restar" data-id="${item.id}" aria-label="Restar unidad">-</button>
                    <span>${item.cantidad}</span>
                    <button type="button" class="btn-qty" data-action="sumar" data-id="${item.id}" aria-label="Sumar unidad">+</button>
                    <button type="button" class="btn-eliminar" data-action="eliminar" data-id="${item.id}" aria-label="Eliminar producto">&times;</button>
                </div>
            `;

            carritoItemsContainer.appendChild(fila);
        });
    }

    if (productosContainer) {
        productosContainer.addEventListener("click", (e) => {
            const btn = e.target.closest(".btn-agregar");
            if (!btn) return;
            const id = Number(btn.dataset.id);
            agregarAlCarrito(id);
        });
    }

    if (carritoItemsContainer) {
        carritoItemsContainer.addEventListener("click", (e) => {
            const btn = e.target.closest("button");
            if (!btn) return;
            const id = Number(btn.dataset.id);
            const action = btn.dataset.action;

            if (action === "sumar") cambiarCantidad(id, 1);
            if (action === "restar") cambiarCantidad(id, -1);
            if (action === "eliminar") eliminarDelCarrito(id);
        });
    }

    if (btnVaciar) {
        btnVaciar.addEventListener("click", () => {
            if (carrito.length === 0) {
                mostrarMensaje("El carrito ya está vacío.", "info");
                return;
            }
            carrito = [];
            guardarCarrito();
            renderizarCarrito();
            mostrarMensaje("Vaciaste el carrito.", "info");
        });
    }

    if (btnFinalizar) {
        btnFinalizar.addEventListener("click", () => {
            if (carrito.length === 0) {
                mostrarMensaje("Agregá al menos un producto antes de comprar.", "error");
                return;
            }
            carrito = [];
            guardarCarrito();
            renderizarCarrito();
            mostrarMensaje("¡Compra exitosa! Ya estas listo para alentar al rojo.", "exito");
        });
    }

    cargarProductos();
    renderizarCarrito();
});