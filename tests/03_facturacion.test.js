const assert = require("assert");
const { By } = require("selenium-webdriver");
const { iniciarServidor, detenerServidor } = require("./helpers/server.helper");
const {
  pausa,
  crearDriver,
  guardarCaptura,
  reiniciarApp,
  escribirEnInput,
  seleccionarCategoriaYItem
} = require("./helpers/test.helper");

describe("Módulo 3: Facturación Directa, Stock e Historial", function () {
  this.timeout(180000);

  let server;
  let url;
  let driver;

  before(async () => {
    const srv = await iniciarServidor();
    server = srv.server;
    url = srv.url;
    driver = await crearDriver();
  });

  after(async () => {
    if (driver) await driver.quit();
    await detenerServidor(server);
  });

  it("CP-05 (HU-05): Bloquear emisión sin paciente y aceptar nombre válido en modal", async () => {
    await reiniciarApp(driver, url);

    await seleccionarCategoriaYItem(driver, "consulta", "con-1");
    await driver.findElement(By.id("btn-agregar-item")).click();
    await pausa(driver);

    // Intentar emitir con nombre vacío
    await driver.findElement(By.id("btn-emitir-factura")).click();
    await pausa(driver);
    const alerta = await driver.findElement(By.id("alerta-global"));
    const alertaClase = await alerta.getAttribute("class");
    assert.ok(!alertaClase.includes("hidden"), "Debe mostrar alerta de error");
    assert.ok(
      (await alerta.getText()).toLowerCase().includes("paciente"),
      "La alerta debe indicar que falta el nombre del paciente"
    );

    const modalClase = await driver.findElement(By.id("modal-confirmar-factura")).getAttribute("class");
    assert.ok(modalClase.includes("hidden"), "No debe abrir el modal sin nombre de paciente");

    // Escribir nombre válido y verificar apertura de modal
    await escribirEnInput(driver, "factura-paciente", "Carlos Méndez");
    await driver.findElement(By.id("btn-emitir-factura")).click();
    await pausa(driver);

    const modal = await driver.findElement(By.id("modal-confirmar-factura"));
    await driver.wait(async () => !(await modal.getAttribute("class")).includes("hidden"), 3000);
    const modalPaciente = await driver.findElement(By.id("modal-paciente")).getText();
    assert.strictEqual(modalPaciente, "Carlos Méndez");
    await guardarCaptura(driver, "HU-05_paciente.png");
  });

  it("CP-06 (HU-06): Armar factura combinada y acumular cantidad si se repite un ítem", async () => {
    await reiniciarApp(driver, url);

    await seleccionarCategoriaYItem(driver, "consulta", "con-1");
    await driver.findElement(By.id("btn-agregar-item")).click();
    await pausa(driver);

    await seleccionarCategoriaYItem(driver, "analisis", "ana-1");
    await driver.findElement(By.id("btn-agregar-item")).click();
    await pausa(driver);

    await seleccionarCategoriaYItem(driver, "medicamento", "med-1");
    await escribirEnInput(driver, "factura-cantidad", "2");
    await driver.findElement(By.id("btn-agregar-item")).click();
    await pausa(driver);

    // Agregar el mismo medicamento otra vez (debe sumar a 3 sin duplicar fila)
    await seleccionarCategoriaYItem(driver, "medicamento", "med-1");
    await escribirEnInput(driver, "factura-cantidad", "1");
    await driver.findElement(By.id("btn-agregar-item")).click();
    await pausa(driver);

    const filas = await driver.findElements(By.css("#tbody-detalle-factura tr"));
    assert.strictEqual(filas.length, 3, "Deben existir exactamente 3 filas sin duplicar el medicamento");

    const cantInputs = await driver.findElements(By.css("#tbody-detalle-factura .input-cant-detalle"));
    const cantMed = await cantInputs[2].getAttribute("value");
    assert.strictEqual(cantMed, "3", "La cantidad acumulada del medicamento debe ser 3");
    await driver.executeScript(
      "document.getElementById('factura-total').scrollIntoView({ block: 'end' });"
    );
    await guardarCaptura(driver, "HU-06_factura_combinada.png");
  });

  it("CP-07 (HU-07): Editar cantidad y eliminar línea del detalle antes de facturar", async () => {
    await reiniciarApp(driver, url);

    await seleccionarCategoriaYItem(driver, "consulta", "con-1"); // 1500
    await driver.findElement(By.id("btn-agregar-item")).click();
    await pausa(driver);

    await seleccionarCategoriaYItem(driver, "analisis", "ana-1"); // 650
    await driver.findElement(By.id("btn-agregar-item")).click();
    await pausa(driver);

    // Cambiar cantidad de la primera línea a 2 (1500*2 + 650 = 3650)
    const primerCant = await driver.findElement(By.css('#tbody-detalle-factura .input-cant-detalle[data-index="0"]'));
    await driver.executeScript(
      "arguments[0].value = '2'; arguments[0].dispatchEvent(new Event('change', { bubbles: true }));",
      primerCant
    );
    await pausa(driver);

    let totalTexto = await driver.findElement(By.id("factura-total")).getText();
    assert.strictEqual(totalTexto, "RD$ 3,650.00");

    // Quitar la segunda línea (queda 1500*2 = 3000)
    await driver.findElement(By.css('#tbody-detalle-factura .btn-quitar-detalle[data-index="1"]')).click();
    await pausa(driver);
    const filas = await driver.findElements(By.css("#tbody-detalle-factura tr"));
    assert.strictEqual(filas.length, 1, "Debe quedar solo 1 fila en el detalle");

    totalTexto = await driver.findElement(By.id("factura-total")).getText();
    assert.strictEqual(totalTexto, "RD$ 3,000.00");
    await driver.executeScript(
      "document.getElementById('factura-total').scrollIntoView({ block: 'end' });"
    );
    await guardarCaptura(driver, "HU-07_editar_detalle.png");
  });

  it("CP-08 (HU-08): Verificar cálculo automático de subtotales y total general", async () => {
    await reiniciarApp(driver, url);

    await seleccionarCategoriaYItem(driver, "consulta", "con-2"); // 2000 x 1 = 2000
    await driver.findElement(By.id("btn-agregar-item")).click();
    await pausa(driver);

    await seleccionarCategoriaYItem(driver, "analisis", "ana-2"); // 400 x 2 = 800
    await escribirEnInput(driver, "factura-cantidad", "2");
    await driver.findElement(By.id("btn-agregar-item")).click();
    await pausa(driver);

    await seleccionarCategoriaYItem(driver, "medicamento", "med-1"); // 180 x 3 = 540
    await escribirEnInput(driver, "factura-cantidad", "3");
    await driver.findElement(By.id("btn-agregar-item")).click();
    await pausa(driver);

    const textoDetalle = await driver.findElement(By.id("tbody-detalle-factura")).getText();
    assert.ok(textoDetalle.includes("RD$ 2,000.00"), "Subtotal de consulta incorrecto");
    assert.ok(textoDetalle.includes("RD$ 800.00"), "Subtotal de análisis incorrecto");
    assert.ok(textoDetalle.includes("RD$ 540.00"), "Subtotal de medicamento incorrecto");

    const total = await driver.findElement(By.id("factura-total")).getText();
    assert.strictEqual(total, "RD$ 3,340.00", "El total general debe sumar 3,340.00");
    await driver.executeScript(
      "document.getElementById('factura-total').scrollIntoView({ block: 'end' });"
    );
    await guardarCaptura(driver, "HU-08_calculo_totales.png");
  });

  it("CP-09 (HU-09): Bloquear exceso de stock y descontar automáticamente al emitir factura", async () => {
    await reiniciarApp(driver, url);

    // Amoxicilina (med-2) inicia con stock 12; intentar agregar 20
    await seleccionarCategoriaYItem(driver, "medicamento", "med-2");
    await escribirEnInput(driver, "factura-cantidad", "20");
    await driver.findElement(By.id("btn-agregar-item")).click();
    await pausa(driver);

    const alertaTexto = await driver.findElement(By.id("alerta-global")).getText();
    assert.ok(alertaTexto.includes("Stock insuficiente"), "Debe bloquear cantidades mayores al stock");

    // Agregar 4 unidades válidas y emitir factura
    await escribirEnInput(driver, "factura-paciente", "Ana Gómez");
    await escribirEnInput(driver, "factura-cantidad", "4");
    await driver.findElement(By.id("btn-agregar-item")).click();
    await pausa(driver);

    await driver.findElement(By.id("btn-emitir-factura")).click();
    await pausa(driver);
    await driver.findElement(By.id("btn-confirmar-emision")).click();
    await pausa(driver);

    // Ir a Inventario y confirmar que bajó de 12 a 8
    await driver.findElement(By.id("tab-btn-inventario")).click();
    await pausa(driver);
    const filas = await driver.findElements(By.css("#tbody-medicamentos tr"));
    let encontrado = false;
    for (const f of filas) {
      const txt = await f.getText();
      if (txt.includes("Amoxicilina")) {
        encontrado = true;
        const celdas = await f.findElements(By.css("td"));
        const stockTexto = await celdas[3].getText();
        assert.strictEqual(stockTexto.trim(), "8", "El stock visual debe quedar en 8");
      }
    }
    assert.ok(encontrado, "Amoxicilina debe estar en la tabla de inventario");

    const stockStorage = await driver.executeScript(
      'const meds = JSON.parse(localStorage.getItem("mf_medicamentos")); return meds.find(m => m.id === "med-2").stock;'
    );
    assert.strictEqual(stockStorage, 8, "El stock en localStorage debe ser 8");
    await guardarCaptura(driver, "HU-09_descuento_stock.png");
  });

  it("CP-10 (HU-10): Generar comprobante numerado FAC-0001, guardar en historial y reimprimir", async () => {
    await reiniciarApp(driver, url);

    await escribirEnInput(driver, "factura-paciente", "Luis Rosario");
    await seleccionarCategoriaYItem(driver, "consulta", "con-1");
    await driver.findElement(By.id("btn-agregar-item")).click();
    await pausa(driver);

    await driver.findElement(By.id("btn-emitir-factura")).click();
    await pausa(driver);
    await driver.findElement(By.id("btn-confirmar-emision")).click();
    await pausa(driver);

    const comp = await driver.findElement(By.id("comprobante-section"));
    assert.ok(!(await comp.getAttribute("class")).includes("hidden"), "Debe mostrarse el comprobante");
    assert.strictEqual(await driver.findElement(By.id("comp-numero")).getText(), "FAC-0001");
    assert.strictEqual(await driver.findElement(By.id("comp-paciente")).getText(), "Luis Rosario");
    assert.strictEqual(await driver.findElement(By.id("comp-total")).getText(), "RD$ 1,500.00");

    // Recargar y consultar en Historial para reimprimir
    await driver.navigate().refresh();
    await driver.findElement(By.id("tab-btn-historial")).click();
    await pausa(driver);

    const historialTxt = await driver.findElement(By.id("tbody-historial")).getText();
    assert.ok(historialTxt.includes("FAC-0001"), "FAC-0001 debe persistir en el historial");
    assert.ok(historialTxt.includes("Luis Rosario"));

    await driver.findElement(By.css("#tbody-historial .btn-ver-factura")).click();
    await pausa(driver);
    const compReimpresion = await driver.findElement(By.id("comprobante-section"));
    assert.ok(
      !(await compReimpresion.getAttribute("class")).includes("hidden"),
      "Al reimprimir debe volver a abrir el comprobante"
    );
    await driver.executeScript(
      "arguments[0].scrollIntoView({ block: 'center' });",
      compReimpresion
    );
    await guardarCaptura(driver, "HU-10_comprobante_historial.png");
  });
});
