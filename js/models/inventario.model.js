// Modelo para el inventario de medicamentos y control de stock
const InventarioModel = {
  obtenerTodos(filtro = "") {
    const texto = filtro.trim().toLowerCase();
    return StorageModel.leerLista(STORAGE_KEYS.medicamentos).filter(
      (m) =>
        m.nombre.toLowerCase().includes(texto) ||
        m.presentacion.toLowerCase().includes(texto)
    );
  },

  buscarPorId(id) {
    return StorageModel.leerLista(STORAGE_KEYS.medicamentos).find((m) => m.id === id) || null;
  },

  guardar({ id, nombre, presentacion, precio, stock }) {
    const nombreLimpio = nombre.trim();
    const presLimpia = presentacion.trim();
    const precioNum = parseFloat(precio);
    const stockNum = Number(stock);

    if (!nombreLimpio || !presLimpia) {
      return { ok: false, mensaje: "Nombre y presentación del medicamento son obligatorios." };
    }
    if (isNaN(precioNum) || precioNum <= 0) {
      return { ok: false, mensaje: "El precio unitario debe ser mayor a 0." };
    }
    if (!Number.isInteger(stockNum) || stockNum < 0) {
      return { ok: false, mensaje: "El stock debe ser un número entero mayor o igual a 0." };
    }

    const lista = StorageModel.leerLista(STORAGE_KEYS.medicamentos);

    if (id) {
      const idx = lista.findIndex((m) => m.id === id);
      if (idx !== -1) {
        lista[idx] = {
          ...lista[idx],
          nombre: nombreLimpio,
          presentacion: presLimpia,
          precio: precioNum,
          stock: stockNum
        };
      }
      StorageModel.guardarLista(STORAGE_KEYS.medicamentos, lista);
      return { ok: true, mensaje: "Medicamento actualizado en el inventario." };
    }

    lista.push({
      id: StorageModel.generarId("med"),
      nombre: nombreLimpio,
      presentacion: presLimpia,
      precio: precioNum,
      stock: stockNum
    });
    StorageModel.guardarLista(STORAGE_KEYS.medicamentos, lista);
    return { ok: true, mensaje: "Medicamento registrado en el inventario." };
  },

  descontarStock(itemsFactura) {
    const meds = StorageModel.leerLista(STORAGE_KEYS.medicamentos);
    itemsFactura
      .filter((item) => item.categoria === "medicamento")
      .forEach((item) => {
        const med = meds.find((m) => m.id === item.id);
        if (med) {
          med.stock = Math.max(0, med.stock - item.cantidad);
        }
      });

    StorageModel.guardarLista(STORAGE_KEYS.medicamentos, meds);
  }
};
