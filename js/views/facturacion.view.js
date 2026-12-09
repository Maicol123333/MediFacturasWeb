// Vista para facturación directa, comprobante imprimible e historial
const NOMBRES_CATEGORIA = {
  consulta: "Consulta Médica",
  analisis: "Análisis Clínico",
  medicamento: "Medicamento"
};

const FacturacionView = {
  obtenerCategoriaSeleccionada() {
    return document.getElementById("factura-categoria").value;
  },

  obtenerItemSeleccionado() {
    return {
      categoria: this.obtenerCategoriaSeleccionada(),
      itemId: document.getElementById("factura-item").value,
      cantidad: document.getElementById("factura-cantidad").value
    };
  },

  obtenerNombrePaciente() {
    return document.getElementById("factura-paciente").value;
  },

  obtenerFiltroHistorial() {
    return document.getElementById("buscar-historial").value;
  },

  reiniciarCantidad() {
    document.getElementById("factura-cantidad").value = "1";
  },

  limpiarFormularioFactura() {
    document.getElementById("factura-paciente").value = "";
    this.reiniciarCantidad();
  },

  renderizarSelectItems(items) {
    const select = document.getElementById("factura-item");
    if (items.length === 0) {
      select.innerHTML = '<option value="">Sin elementos disponibles</option>';
      return;
    }

    select.innerHTML = items
      .map((item) => {
        const infoStock =
          item.stock === null
            ? ""
            : item.stock > 0
              ? ` [Stock: ${item.stock}]`
              : " [Agotado]";
        return `<option value="${item.id}">${UIView.escaparHtml(item.nombre)} - ${UIView.formatearMoneda(item.precio)}${infoStock}</option>`;
      })
      .join("");
  },

  renderizarAutocompletadoPacientes(nombres) {
    const datalist = document.getElementById("lista-pacientes-historial");
    datalist.innerHTML = nombres
      .map((nombre) => `<option value="${UIView.escaparHtml(nombre)}"></option>`)
      .join("");
  },

  renderizarDetalle(items, total) {
    const tbody = document.getElementById("tbody-detalle-factura");
    const totalEl = document.getElementById("factura-total");

    if (items.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-row">No hay ítems agregados todavía.</td></tr>';
      totalEl.textContent = UIView.formatearMoneda(0);
      return;
    }

    tbody.innerHTML = items
      .map((item, idx) => {
        const subtotal = item.precio * item.cantidad;
        return `
          <tr>
            <td>${UIView.escaparHtml(item.nombre)}</td>
            <td>${NOMBRES_CATEGORIA[item.categoria]}</td>
            <td>${UIView.formatearMoneda(item.precio)}</td>
            <td>
              <input
                type="number"
                class="qty-input input-cant-detalle"
                data-index="${idx}"
                min="1"
                step="1"
                value="${item.cantidad}"
              />
            </td>
            <td>${UIView.formatearMoneda(subtotal)}</td>
            <td>
              <button type="button" class="btn btn-danger btn-sm btn-quitar-detalle" data-index="${idx}">
                Quitar
              </button>
            </td>
          </tr>`;
      })
      .join("");

    totalEl.textContent = UIView.formatearMoneda(total);
  },

  mostrarComprobante(factura) {
    document.getElementById("comp-numero").textContent = factura.numero;
    document.getElementById("comp-fecha").textContent = factura.fecha;
    document.getElementById("comp-paciente").textContent = factura.paciente;
    document.getElementById("comp-total").textContent = UIView.formatearMoneda(factura.total);

    document.getElementById("tbody-comprobante").innerHTML = factura.items
      .map(
        (item) => `
        <tr>
          <td>${UIView.escaparHtml(item.nombre)}</td>
          <td>${NOMBRES_CATEGORIA[item.categoria]}</td>
          <td>${UIView.formatearMoneda(item.precio)}</td>
          <td>${item.cantidad}</td>
          <td>${UIView.formatearMoneda(item.precio * item.cantidad)}</td>
        </tr>`
      )
      .join("");

    document.getElementById("comprobante-section").classList.remove("hidden");
  },

  ocultarComprobante() {
    document.getElementById("comprobante-section").classList.add("hidden");
  },

  mostrarModalConfirmacion(paciente, cantidadItems, total) {
    document.getElementById("modal-paciente").textContent = paciente;
    document.getElementById("modal-items-count").textContent = String(cantidadItems);
    document.getElementById("modal-total").textContent = UIView.formatearMoneda(total);
    document.getElementById("modal-confirmar-factura").classList.remove("hidden");
  },

  ocultarModalConfirmacion() {
    document.getElementById("modal-confirmar-factura").classList.add("hidden");
  },

  renderizarHistorial(facturas) {
    const tbody = document.getElementById("tbody-historial");

    if (facturas.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-row">No hay facturas emitidas todavía.</td></tr>';
      return;
    }

    tbody.innerHTML = facturas
      .map(
        (f) => `
        <tr>
          <td><strong>${UIView.escaparHtml(f.numero)}</strong></td>
          <td>${UIView.escaparHtml(f.fecha)}</td>
          <td>${UIView.escaparHtml(f.paciente)}</td>
          <td>${f.items.length}</td>
          <td>${UIView.formatearMoneda(f.total)}</td>
          <td>
            <button type="button" class="btn btn-ghost btn-sm btn-ver-factura" data-id="${f.id}">
              Ver / Reimprimir
            </button>
          </td>
        </tr>`
      )
      .join("");
  }
};
