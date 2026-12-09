// Modelo para el carrito de facturación, cálculos e historial
const FacturacionModel = {
  detalleActual: [],

  obtenerOpcionesPorCategoria(categoria) {
    if (categoria === "consulta") {
      return CatalogosModel.obtenerTodos("consulta").map((c) => ({
        id: c.id,
        nombre: c.nombre,
        precio: c.tarifa,
        stock: null
      }));
    }
    if (categoria === "analisis") {
      return CatalogosModel.obtenerTodos("analisis").map((a) => ({
        id: a.id,
        nombre: a.nombre,
        precio: a.precio,
        stock: null
      }));
    }
    return InventarioModel.obtenerTodos().map((m) => ({
      id: m.id,
      nombre: `${m.nombre} (${m.presentacion})`,
      precio: m.precio,
      stock: m.stock
    }));
  },

  agregarItem(categoria, itemId, cantidadRaw) {
    const cantidad = Number(cantidadRaw);
    if (!itemId) {
      return { ok: false, mensaje: "Selecciona un servicio o medicamento válido." };
    }
    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      return { ok: false, mensaje: "La cantidad debe ser un número entero mayor a 0." };
    }

    const opciones = this.obtenerOpcionesPorCategoria(categoria);
    const encontrado = opciones.find((x) => x.id === itemId);
    if (!encontrado) {
      return { ok: false, mensaje: "El elemento seleccionado no existe." };
    }

    const existente = this.detalleActual.find(
      (x) => x.categoria === categoria && x.id === itemId
    );
    const cantidadTotal = (existente ? existente.cantidad : 0) + cantidad;

    if (categoria === "medicamento") {
      if (encontrado.stock <= 0) {
        return { ok: false, mensaje: `El medicamento "${encontrado.nombre}" está agotado.` };
      }
      if (cantidadTotal > encontrado.stock) {
        return {
          ok: false,
          mensaje: `Stock insuficiente para "${encontrado.nombre}". Disponible: ${encontrado.stock}.`
        };
      }
    }

    if (existente) {
      existente.cantidad = cantidadTotal;
    } else {
      this.detalleActual.push({
        id: encontrado.id,
        categoria,
        nombre: encontrado.nombre,
        precio: encontrado.precio,
        cantidad
      });
    }

    return { ok: true };
  },

  actualizarCantidad(index, nuevaCantidadRaw) {
    const item = this.detalleActual[index];
    if (!item) return { ok: false };

    const nuevaCantidad = Number(nuevaCantidadRaw);
    if (!Number.isInteger(nuevaCantidad) || nuevaCantidad < 1) {
      return { ok: false, mensaje: "La cantidad mínima por línea es 1." };
    }

    if (item.categoria === "medicamento") {
      const med = InventarioModel.buscarPorId(item.id);
      if (!med || nuevaCantidad > med.stock) {
        return {
          ok: false,
          mensaje: `No puedes facturar ${nuevaCantidad} unidades de "${item.nombre}". Stock disponible: ${med ? med.stock : 0}.`
        };
      }
    }

    item.cantidad = nuevaCantidad;
    return { ok: true };
  },

  quitarItem(index) {
    this.detalleActual.splice(index, 1);
  },

  limpiarDetalle() {
    this.detalleActual = [];
  },

  calcularTotal() {
    return this.detalleActual.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
  },

  validarAntesDeEmitir(nombrePaciente) {
    const paciente = nombrePaciente.trim();
    if (!paciente) {
      return { ok: false, mensaje: "Debes ingresar el nombre del paciente para emitir la factura." };
    }
    if (this.detalleActual.length === 0) {
      return { ok: false, mensaje: "Agrega al menos un servicio o medicamento a la factura." };
    }

    // Revisa el stock actual antes de confirmar la venta
    for (const item of this.detalleActual) {
      if (item.categoria === "medicamento") {
        const med = InventarioModel.buscarPorId(item.id);
        if (!med || item.cantidad > med.stock) {
          return { ok: false, mensaje: `Stock insuficiente para "${item.nombre}".` };
        }
      }
    }

    return { ok: true, paciente };
  },

  emitirFactura(nombrePaciente) {
    const validacion = this.validarAntesDeEmitir(nombrePaciente);
    if (!validacion.ok) return validacion;

    const factura = {
      id: StorageModel.generarId("fac"),
      numero: StorageModel.siguienteNumeroFactura(),
      fecha: new Date().toLocaleString("es-DO"),
      paciente: validacion.paciente,
      items: this.detalleActual.map((x) => ({ ...x })),
      total: this.calcularTotal()
    };

    InventarioModel.descontarStock(factura.items);

    const historial = StorageModel.leerLista(STORAGE_KEYS.facturas);
    historial.unshift(factura);
    StorageModel.guardarLista(STORAGE_KEYS.facturas, historial);

    this.limpiarDetalle();
    return { ok: true, factura };
  },

  obtenerHistorial(filtro = "") {
    const texto = filtro.trim().toLowerCase();
    return StorageModel.leerLista(STORAGE_KEYS.facturas).filter(
      (f) =>
        f.numero.toLowerCase().includes(texto) ||
        f.paciente.toLowerCase().includes(texto)
    );
  },

  buscarFacturaPorId(id) {
    return StorageModel.leerLista(STORAGE_KEYS.facturas).find((f) => f.id === id) || null;
  },

  obtenerNombresPacientes() {
    const facturas = StorageModel.leerLista(STORAGE_KEYS.facturas);
    return [...new Set(facturas.map((f) => f.paciente))];
  }
};
