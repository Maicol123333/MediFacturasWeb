// Controlador para el inventario de medicamentos
const InventarioController = {
  init() {
    document.getElementById("form-medicamento").addEventListener("submit", (e) => {
      e.preventDefault();
      this.guardar();
    });

    document.getElementById("btn-cancelar-medicamento").addEventListener("click", () => {
      InventarioView.limpiarFormulario();
    });

    document.getElementById("buscar-medicamento").addEventListener("input", () => {
      this.refrescarTabla();
    });

    document.getElementById("tbody-medicamentos").addEventListener("click", (e) => {
      const btn = e.target.closest(".btn-editar-med");
      if (btn) this.cargarEdicion(btn.dataset.id);
    });

    this.refrescarTabla();
  },

  refrescarTabla() {
    const filtro = InventarioView.obtenerFiltro();
    const lista = InventarioModel.obtenerTodos(filtro);
    InventarioView.renderizarTabla(lista);
  },

  guardar() {
    const datos = InventarioView.leerFormulario();
    const res = InventarioModel.guardar(datos);

    if (!res.ok) {
      UIView.mostrarAlerta(res.mensaje, "error");
      return;
    }

    InventarioView.limpiarFormulario();
    this.refrescarTabla();
    FacturacionController.refrescarSelectItems();
    UIView.mostrarAlerta(res.mensaje);
  },

  cargarEdicion(id) {
    const med = InventarioModel.buscarPorId(id);
    if (med) InventarioView.cargarEnFormulario(med);
  }
};
