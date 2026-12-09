// Modelo para consultas médicas y análisis clínicos
const CATALOGOS_META = {
  consulta: {
    clave: STORAGE_KEYS.consultas,
    campoPrecio: "tarifa",
    prefijoId: "con",
    etiqueta: "Consulta"
  },
  analisis: {
    clave: STORAGE_KEYS.analisis,
    campoPrecio: "precio",
    prefijoId: "ana",
    etiqueta: "Análisis"
  }
};

const CatalogosModel = {
  obtenerTodos(tipo, filtro = "") {
    const meta = CATALOGOS_META[tipo];
    const texto = filtro.trim().toLowerCase();
    return StorageModel.leerLista(meta.clave).filter((item) =>
      item.nombre.toLowerCase().includes(texto)
    );
  },

  buscarPorId(tipo, id) {
    const meta = CATALOGOS_META[tipo];
    return StorageModel.leerLista(meta.clave).find((item) => item.id === id) || null;
  },

  guardar(tipo, { id, nombre, precio }) {
    const meta = CATALOGOS_META[tipo];
    const nombreLimpio = nombre.trim();
    const monto = parseFloat(precio);

    if (!nombreLimpio) {
      return { ok: false, mensaje: `El nombre del ${meta.etiqueta.toLowerCase()} es obligatorio.` };
    }
    if (isNaN(monto) || monto <= 0) {
      return { ok: false, mensaje: "El precio o tarifa debe ser mayor a 0." };
    }

    const lista = StorageModel.leerLista(meta.clave);

    if (id) {
      const idx = lista.findIndex((x) => x.id === id);
      if (idx !== -1) {
        lista[idx].nombre = nombreLimpio;
        lista[idx][meta.campoPrecio] = monto;
      }
      StorageModel.guardarLista(meta.clave, lista);
      return { ok: true, mensaje: `${meta.etiqueta} actualizado correctamente.` };
    }

    const nuevo = { id: StorageModel.generarId(meta.prefijoId), nombre: nombreLimpio };
    nuevo[meta.campoPrecio] = monto;
    lista.push(nuevo);
    StorageModel.guardarLista(meta.clave, lista);
    return { ok: true, mensaje: `${meta.etiqueta} registrado correctamente.` };
  }
};
