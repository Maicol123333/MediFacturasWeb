// Modelo base para manejar la persistencia en localStorage
const STORAGE_KEYS = {
  consultas: "mf_consultas",
  analisis: "mf_analisis",
  medicamentos: "mf_medicamentos",
  facturas: "mf_facturas",
  secuencia: "mf_secuencia_factura"
};

const DATOS_INICIALES = {
  consultas: [
    { id: "con-1", nombre: "Medicina General", tarifa: 1500 },
    { id: "con-2", nombre: "Pediatría", tarifa: 2000 },
    { id: "con-3", nombre: "Cardiología", tarifa: 3000 }
  ],
  analisis: [
    { id: "ana-1", nombre: "Hemograma Completo", precio: 650 },
    { id: "ana-2", nombre: "Glicemia en Ayunas", precio: 400 },
    { id: "ana-3", nombre: "Perfil Lipídico", precio: 1200 }
  ],
  medicamentos: [
    { id: "med-1", nombre: "Acetaminofén", presentacion: "500 mg (Caja 10 tab.)", precio: 180, stock: 25 },
    { id: "med-2", nombre: "Amoxicilina", presentacion: "500 mg (Caja 12 cáp.)", precio: 450, stock: 12 },
    { id: "med-3", nombre: "Ibuprofeno", presentacion: "400 mg (Blíster 10 tab.)", precio: 220, stock: 0 }
  ]
};

const StorageModel = {
  inicializar() {
    if (!localStorage.getItem(STORAGE_KEYS.consultas)) {
      this.guardarLista(STORAGE_KEYS.consultas, DATOS_INICIALES.consultas);
    }
    if (!localStorage.getItem(STORAGE_KEYS.analisis)) {
      this.guardarLista(STORAGE_KEYS.analisis, DATOS_INICIALES.analisis);
    }
    if (!localStorage.getItem(STORAGE_KEYS.medicamentos)) {
      this.guardarLista(STORAGE_KEYS.medicamentos, DATOS_INICIALES.medicamentos);
    }
    if (!localStorage.getItem(STORAGE_KEYS.facturas)) {
      this.guardarLista(STORAGE_KEYS.facturas, []);
    }
    if (!localStorage.getItem(STORAGE_KEYS.secuencia)) {
      localStorage.setItem(STORAGE_KEYS.secuencia, "0");
    }
  },

  leerLista(clave) {
    try {
      const raw = localStorage.getItem(clave);
      return raw ? JSON.parse(raw) : [];
    } catch (err) {
      return [];
    }
  },

  guardarLista(clave, lista) {
    localStorage.setItem(clave, JSON.stringify(lista));
  },

  generarId(prefijo) {
    return `${prefijo}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  },

  siguienteNumeroFactura() {
    const actual = parseInt(localStorage.getItem(STORAGE_KEYS.secuencia) || "0", 10);
    const nuevo = actual + 1;
    localStorage.setItem(STORAGE_KEYS.secuencia, String(nuevo));
    return `FAC-${String(nuevo).padStart(4, "0")}`;
  }
};
