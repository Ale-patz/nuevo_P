const producto = document.getElementById("producto");
const cantidad = document.getElementById("cantidad");
const resultado = document.getElementById("resultado");
const aviso = document.getElementById("mensaje-promocion");
const verPromo = document.getElementById("boton-promocion");
const calcular = document.getElementById("calcular");
const limpiar = document.getElementById("limpiar");

if (verPromo) {
    verPromo.addEventListener("click", function () {
        aviso.textContent = "10 % de descuento desde $500 MXN.";
    });
}

function cotizar() {
    const precio = Number(producto.value);
    const unidades = Number(cantidad.value);
    if (producto.value === "") {
        resultado.textContent = "Selecciona un producto.";
        return;
    }
    if (!Number.isInteger(unidades) || unidades < 1 || unidades > 20) {
        resultado.textContent = "Escribe un entero entre 1 y 20.";
        return;
    }
    const subtotal = precio * unidades;
    let descuento = 0;
    if (subtotal >= 500) {
        descuento = subtotal * 0.10;
    }
    const total = subtotal - descuento;
    resultado.textContent =
        "Subtotal: $" + subtotal.toFixed(2) +
        " | Descuento: $" + descuento.toFixed(2) +
        " | Total: $" + total.toFixed(2) + " MXN";
}

if (calcular) {
    calcular.addEventListener("click", cotizar);
}

if (limpiar) {
    limpiar.addEventListener("click", function () {
        producto.value = "";
        cantidad.value = "";
        resultado.textContent = "";
        aviso.textContent = "";
        producto.focus();
    });
}

/* Lógica para guardar y calcular los productos */
const productosCompra = [
    { precio: 500, cantidadId: "cantidad-1", subtotalId: "subtotal-1" },
    { precio: 350, cantidadId: "cantidad-2", subtotalId: "subtotal-2" },
    { precio: 1200, cantidadId: "cantidad-3", subtotalId: "subtotal-3" },
    { precio: 800, cantidadId: "cantidad-4", subtotalId: "subtotal-4" },
    { precio: 25, cantidadId: "cantidad-5", subtotalId: "subtotal-5" },
    { precio: 25, cantidadId: "cantidad-6", subtotalId: "subtotal-6" }
];

function claveCantidad(prod) {
    return "mi-negocio:" + location.pathname + ":" + prod.cantidadId;
}

function activarGuardadoPedido() {
    for (const prod of productosCompra) {
        const campo = document.getElementById(prod.cantidadId);
        campo.addEventListener("input", () => {
            const clave = claveCantidad(prod);
            if (campo.value === "" || !campo.validity.valid) {
                localStorage.removeItem(clave);
                return;
            }
            localStorage.setItem(clave, campo.value);
        });
    }
}

function calcularCompra() {
    let total = 0;
    for (const prod of productosCompra) {
        const campo = document.getElementById(prod.cantidadId);
        const cant = Number(campo.value);
        if (campo.value.trim() === "" || !Number.isInteger(cant) || cant < 0) {
            alert("Escribe cantidades enteras iguales o mayores que cero.");
            campo.focus();
            return null;
        }
        const subtotal = prod.precio * cant;
        document.getElementById(prod.subtotalId).textContent = subtotal.toFixed(2);
        total += subtotal;
    }
    return total;
}

function actualizarResumenCompra() {
    const importe = calcularCompra();
    if (importe === null) return;
    let descuento = 0;
    // Nota: Asegúrate de que este mínimo (1000 o 300) sea igual al de recibir_pedido.php
    if (importe >= 1000) {
        descuento = importe * 0.10;
    }
    const totalPagar = importe - descuento;
    document.getElementById("importe-compra").textContent = importe.toFixed(2);
    document.getElementById("descuento-compra").textContent = descuento.toFixed(2);
    document.getElementById("total-compra").textContent = totalPagar.toFixed(2);
}

function recuperarPedido() {
    for (const prod of productosCompra) {
        const campo = document.getElementById(prod.cantidadId);
        const guardada = localStorage.getItem(claveCantidad(prod));
        campo.value = guardada ?? "0";
        if (campo.value === "" || !campo.validity.valid) {
            campo.value = "0";
        }
    }
    actualizarResumenCompra();
}

function vaciarPedido() {
    for (const prod of productosCompra) {
        localStorage.removeItem(claveCantidad(prod));
    }
    recuperarPedido();
}

const botonCalcularPedido = document.getElementById("calcular-compra");
const botonVaciarPedido = document.getElementById("vaciar-pedido");

if (botonCalcularPedido) {
    botonCalcularPedido.addEventListener("click", actualizarResumenCompra);
    activarGuardadoPedido();
    recuperarPedido();
}

if (botonVaciarPedido) {
    botonVaciarPedido.addEventListener("click", vaciarPedido);
}

/* Confirmación del pedido (envío real por POST a recibir_pedido.php) */
const formularioPedido = document.getElementById("form-confirmar");
const mensajePedido = document.getElementById("mensaje-pedido");

function mostrarMensajePedido(texto, estado) {
    if (mensajePedido) {
        mensajePedido.textContent = texto;
        mensajePedido.className = estado;
    }
}

if (formularioPedido) {
    formularioPedido.addEventListener("submit", function (evento) {
        const cliente = document.getElementById("cliente-pedido");
        const campos = Array.from(
            formularioPedido.elements
        ).filter(campo => campo.hasAttribute("data-cantidad-pedido"));

        if (!cliente.value.trim()) {
            evento.preventDefault();
            mostrarMensajePedido("Escribe tu nombre.", "pedido-error");
            cliente.focus();
            return;
        }
        if (!campos.some(campo => Number(campo.value) > 0)) {
            evento.preventDefault();
            mostrarMensajePedido("Agrega al menos un producto.", "pedido-error");
            return;
        }
        mostrarMensajePedido("", "");
    });
}