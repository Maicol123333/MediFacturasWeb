// Utilidades de interfaz compartidas entre vistas
const UIView = {
  alertaTimer: null,

  formatearMoneda(valor) {
    const num = Number(valor) || 0;
    return `RD$ ${num.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  },

  escaparHtml(texto) {
    return String(texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  },

  mostrarAlerta(mensaje, tipo = "success") {
    const box = document.getElementById("alerta-global");
    box.textContent = mensaje;
    box.className = `alert alert-${tipo} no-print`;

    // Sube suavemente para que se vea el encabezado y el aviso
    if (window.scrollY > 120) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (this.alertaTimer) clearTimeout(this.alertaTimer);
    this.alertaTimer = setTimeout(() => {
      box.classList.add("hidden");
    }, 4000);
  },

  activarPestana(nombreTab) {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === nombreTab);
    });
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${nombreTab}`);
    });
  }
};
