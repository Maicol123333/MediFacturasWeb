// Controlador para consultas médicas y análisis clínicos
const CatalogosController = {
  init() {
    ["consulta", "analisis"].forEach((tipo) => {
      const dom = CATALOGOS_DOM[tipo];

      document.getElementById(dom.formId).addEventListener("submit", (e) => {
        e.preventDefault();
        this.guardar(tipo);
      });

      document.getElementById(dom.btnCancelar).addEventListener("click", () => {
        CatalogosView.limpiarFormulario(tipo);
      });

      document.getElementById(dom.buscarInput).addEventListener("input", () => {
        this.refrescarTabla(tipo);
      });

      document.getElementById(dom.tbodyId).addEventListener("click", (e) => {
        const btn = e.target.closest(`.btn-editar-${tipo}`);
        if (btn) this.cargarEdicion(tipo, btn.dataset.id);
      });

      this.refrescarTabla(tipo);
    });
  },

  refrescarTabla(tipo) {
    const filtro = CatalogosView.obtenerFiltro(tipo);
    const lista = CatalogosModel.obtenerTodos(tipo, filtro);
    CatalogosView.renderizarTabla(tipo, lista);
  },

  guardar(tipo) {
    const datos = CatalogosView.leerFormulario(tipo);
    const res = CatalogosModel.guardar(tipo, datos);

    if (!res.ok) {
      UIView.mostrarAlerta(res.mensaje, "error");
      return;
    }

    CatalogosView.limpiarFormulario(tipo);
    this.refrescarTabla(tipo);
    FacturacionController.refrescarSelectItems();
    UIView.mostrarAlerta(res.mensaje);
  },

  cargarEdicion(tipo, id) {
    const item = CatalogosModel.buscarPorId(tipo, id);
    if (item) CatalogosView.cargarEnFormulario(tipo, item);
  }
};
