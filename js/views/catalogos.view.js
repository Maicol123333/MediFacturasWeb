// Vista para los catálogos de consultas médicas y análisis clínicos
const CATALOGOS_DOM = {
  consulta: {
    campoPrecio: "tarifa",
    tituloRegistrar: "Registrar Consulta Médica",
    tituloEditar: "Editar Consulta Médica",
    formId: "form-consulta",
    idInput: "consulta-id",
    nombreInput: "consulta-nombre",
    precioInput: "consulta-tarifa",
    tituloEl: "consulta-form-titulo",
    btnCancelar: "btn-cancelar-consulta",
    buscarInput: "buscar-consulta",
    tbodyId: "tbody-consultas"
  },
  analisis: {
    campoPrecio: "precio",
    tituloRegistrar: "Registrar Análisis Clínico",
    tituloEditar: "Editar Análisis Clínico",
    formId: "form-analisis",
    idInput: "analisis-id",
    nombreInput: "analisis-nombre",
    precioInput: "analisis-precio",
    tituloEl: "analisis-form-titulo",
    btnCancelar: "btn-cancelar-analisis",
    buscarInput: "buscar-analisis",
    tbodyId: "tbody-analisis"
  }
};

const CatalogosView = {
  leerFormulario(tipo) {
    const dom = CATALOGOS_DOM[tipo];
    return {
      id: document.getElementById(dom.idInput).value.trim(),
      nombre: document.getElementById(dom.nombreInput).value,
      precio: document.getElementById(dom.precioInput).value
    };
  },

  obtenerFiltro(tipo) {
    return document.getElementById(CATALOGOS_DOM[tipo].buscarInput).value;
  },

  limpiarFormulario(tipo) {
    const dom = CATALOGOS_DOM[tipo];
    document.getElementById(dom.formId).reset();
    document.getElementById(dom.idInput).value = "";
    document.getElementById(dom.tituloEl).textContent = dom.tituloRegistrar;
    document.getElementById(dom.btnCancelar).classList.add("hidden");
  },

  cargarEnFormulario(tipo, item) {
    const dom = CATALOGOS_DOM[tipo];
    document.getElementById(dom.idInput).value = item.id;
    document.getElementById(dom.nombreInput).value = item.nombre;
    document.getElementById(dom.precioInput).value = item[dom.campoPrecio];
    document.getElementById(dom.tituloEl).textContent = dom.tituloEditar;
    document.getElementById(dom.btnCancelar).classList.remove("hidden");
  },

  renderizarTabla(tipo, lista) {
    const dom = CATALOGOS_DOM[tipo];
    const tbody = document.getElementById(dom.tbodyId);

    if (lista.length === 0) {
      tbody.innerHTML = '<tr><td colspan="3" class="empty-row">No hay registros para mostrar.</td></tr>';
      return;
    }

    tbody.innerHTML = lista
      .map(
        (item) => `
        <tr>
          <td>${UIView.escaparHtml(item.nombre)}</td>
          <td>${UIView.formatearMoneda(item[dom.campoPrecio])}</td>
          <td>
            <button type="button" class="btn btn-ghost btn-sm btn-editar-${tipo}" data-id="${item.id}">
              Editar
            </button>
          </td>
        </tr>`
      )
      .join("");
  }
};
