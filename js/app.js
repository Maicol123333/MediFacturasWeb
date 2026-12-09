// Punto de entrada de MediFacturas Web
document.addEventListener("DOMContentLoaded", () => {
  StorageModel.inicializar();

  CatalogosController.init();
  InventarioController.init();
  FacturacionController.init();

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => UIView.activarPestana(btn.dataset.tab));
  });
});
