// Controlador para facturación directa, impresión e historial
const FacturacionController = {
  init() {
    document.getElementById("factura-categoria").addEventListener("change", () => {
      this.refrescarSelectItems();
    });

    document.getElementById("btn-agregar-item").addEventListener("click", () => {
      this.agregarItem();
    });

    document.getElementById("btn-limpiar-factura").addEventListener("click", () => {
      this.limpiarFactura();
    });

    document.getElementById("btn-emitir-factura").addEventListener("click", () => {
      this.solicitarConfirmacion();
    });

    document.getElementById("btn-confirmar-emision").addEventListener("click", () => {
      FacturacionView.ocultarModalConfirmacion();
      this.emitirFactura();
    });

    document.getElementById("btn-cancelar-emision").addEventListener("click", () => {
      FacturacionView.ocultarModalConfirmacion();
      UIView.mostrarAlerta("Emisión cancelada. Puedes seguir editando la factura.", "warning");
    });

    document.getElementById("btn-imprimir-factura").addEventListener("click", () => {
      window.print();
    });

    document.getElementById("btn-cerrar-comprobante").addEventListener("click", () => {
      FacturacionView.ocultarComprobante();
    });

    document.getElementById("tbody-detalle-factura").addEventListener("change", (e) => {
      if (e.target.classList.contains("input-cant-detalle")) {
        this.actualizarCantidad(Number(e.target.dataset.index), e.target.value);
      }
    });

    document.getElementById("tbody-detalle-factura").addEventListener("click", (e) => {
      const btn = e.target.closest(".btn-quitar-detalle");
      if (btn) {
        FacturacionModel.quitarItem(Number(btn.dataset.index));
        this.refrescarDetalle();
        UIView.mostrarAlerta("Ítem eliminado del detalle.", "warning");
      }
    });

    document.getElementById("buscar-historial").addEventListener("input", () => {
      this.refrescarHistorial();
    });

    document.getElementById("tbody-historial").addEventListener("click", (e) => {
      const btn = e.target.closest(".btn-ver-factura");
      if (!btn) return;
      const factura = FacturacionModel.buscarFacturaPorId(btn.dataset.id);
      if (factura) {
        UIView.activarPestana("facturacion");
        FacturacionView.mostrarComprobante(factura);
      }
    });

    this.refrescarSelectItems();
    this.refrescarAutocompletado();
    this.refrescarDetalle();
    this.refrescarHistorial();
  },

  refrescarSelectItems() {
    const categoria = FacturacionView.obtenerCategoriaSeleccionada();
    const opciones = FacturacionModel.obtenerOpcionesPorCategoria(categoria);
    FacturacionView.renderizarSelectItems(opciones);
  },

  refrescarAutocompletado() {
    FacturacionView.renderizarAutocompletadoPacientes(
      FacturacionModel.obtenerNombresPacientes()
    );
  },

  refrescarDetalle() {
    FacturacionView.renderizarDetalle(
      FacturacionModel.detalleActual,
      FacturacionModel.calcularTotal()
    );
  },

  refrescarHistorial() {
    const filtro = FacturacionView.obtenerFiltroHistorial();
    FacturacionView.renderizarHistorial(FacturacionModel.obtenerHistorial(filtro));
  },

  agregarItem() {
    const { categoria, itemId, cantidad } = FacturacionView.obtenerItemSeleccionado();
    const res = FacturacionModel.agregarItem(categoria, itemId, cantidad);

    if (!res.ok) {
      UIView.mostrarAlerta(res.mensaje, "error");
      return;
    }

    FacturacionView.reiniciarCantidad();
    this.refrescarDetalle();
    UIView.mostrarAlerta("Ítem agregado a la factura.");
  },

  actualizarCantidad(index, valor) {
    const res = FacturacionModel.actualizarCantidad(index, valor);
    if (!res.ok && res.mensaje) {
      UIView.mostrarAlerta(res.mensaje, "error");
    }
    this.refrescarDetalle();
  },

  limpiarFactura() {
    FacturacionModel.limpiarDetalle();
    FacturacionView.limpiarFormularioFactura();
    this.refrescarDetalle();
    UIView.mostrarAlerta("Formulario de factura limpiado.", "warning");
  },

  solicitarConfirmacion() {
    const paciente = FacturacionView.obtenerNombrePaciente();
    const validacion = FacturacionModel.validarAntesDeEmitir(paciente);

    if (!validacion.ok) {
      UIView.mostrarAlerta(validacion.mensaje, "error");
      return;
    }

    FacturacionView.mostrarModalConfirmacion(
      validacion.paciente,
      FacturacionModel.detalleActual.length,
      FacturacionModel.calcularTotal()
    );
  },

  emitirFactura() {
    const paciente = FacturacionView.obtenerNombrePaciente();
    const res = FacturacionModel.emitirFactura(paciente);

    if (!res.ok) {
      UIView.mostrarAlerta(res.mensaje, "error");
      return;
    }

    FacturacionView.limpiarFormularioFactura();
    this.refrescarDetalle();
    this.refrescarSelectItems();
    this.refrescarAutocompletado();
    this.refrescarHistorial();
    InventarioController.refrescarTabla();

    FacturacionView.mostrarComprobante(res.factura);
    UIView.mostrarAlerta(`Factura ${res.factura.numero} emitida correctamente.`);
  }
};
