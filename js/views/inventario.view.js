// Vista para el inventario de medicamentos
const InventarioView = {
  leerFormulario() {
    return {
      id: document.getElementById("medicamento-id").value.trim(),
      nombre: document.getElementById("medicamento-nombre").value,
      presentacion: document.getElementById("medicamento-presentacion").value,
      precio: document.getElementById("medicamento-precio").value,
      stock: document.getElementById("medicamento-stock").value
    };
  },

  obtenerFiltro() {
    return document.getElementById("buscar-medicamento").value;
  },

  limpiarFormulario() {
    document.getElementById("form-medicamento").reset();
    document.getElementById("medicamento-id").value = "";
    document.getElementById("medicamento-form-titulo").textContent = "Registrar Medicamento";
    document.getElementById("btn-cancelar-medicamento").classList.add("hidden");
  },

  cargarEnFormulario(med) {
    document.getElementById("medicamento-id").value = med.id;
    document.getElementById("medicamento-nombre").value = med.nombre;
    document.getElementById("medicamento-presentacion").value = med.presentacion;
    document.getElementById("medicamento-precio").value = med.precio;
    document.getElementById("medicamento-stock").value = med.stock;
    document.getElementById("medicamento-form-titulo").textContent = "Editar / Reabastecer Medicamento";
    document.getElementById("btn-cancelar-medicamento").classList.remove("hidden");
  },

  renderizarTabla(lista) {
    const tbody = document.getElementById("tbody-medicamentos");

    if (lista.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-row">No hay medicamentos registrados.</td></tr>';
      return;
    }

    tbody.innerHTML = lista
      .map((med) => {
        const agotado = med.stock <= 0;
        const badge = agotado
          ? '<span class="badge badge-agotado">Agotado</span>'
          : '<span class="badge badge-ok">Disponible</span>';

        return `
          <tr class="${agotado ? "row-agotado" : ""}">
            <td>${UIView.escaparHtml(med.nombre)}</td>
            <td>${UIView.escaparHtml(med.presentacion)}</td>
            <td>${UIView.formatearMoneda(med.precio)}</td>
            <td>${med.stock}</td>
            <td>${badge}</td>
            <td>
              <button type="button" class="btn btn-ghost btn-sm btn-editar-med" data-id="${med.id}">
                Editar / Reabastecer
              </button>
            </td>
          </tr>`;
      })
      .join("");
  }
};
