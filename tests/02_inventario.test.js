const assert = require("assert");
const { By } = require("selenium-webdriver");
const { iniciarServidor, detenerServidor } = require("./helpers/server.helper");
const {
  pausa,
  crearDriver,
  guardarCaptura,
  reiniciarApp,
  escribirEnInput
} = require("./helpers/test.helper");

describe("Módulo 2: Inventario de Medicamentos", function () {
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

  it("CP-03 (HU-03): Registrar, reabastecer medicamento y mostrar alerta Agotado cuando stock es 0", async () => {
    await reiniciarApp(driver, url);
    await driver.findElement(By.id("tab-btn-inventario")).click();
    await pausa(driver);

    await escribirEnInput(driver, "medicamento-nombre", "Omeprazol");
    await escribirEnInput(driver, "medicamento-presentacion", "20 mg (Caja 14 cáp.)");
    await escribirEnInput(driver, "medicamento-precio", "300");
    await escribirEnInput(driver, "medicamento-stock", "10");
    await driver.findElement(By.id("btn-guardar-medicamento")).click();
    await pausa(driver);

    let textoInv = await driver.findElement(By.id("tbody-medicamentos")).getText();
    assert.ok(textoInv.includes("Omeprazol"), "Debe listarse el medicamento registrado");

    // Editar y reabastecer Omeprazol de 10 a 15 unidades
    const botonesEditar = await driver.findElements(By.css("#tbody-medicamentos .btn-editar-med"));
    await botonesEditar[botonesEditar.length - 1].click();
    await pausa(driver);

    await escribirEnInput(driver, "medicamento-stock", "15");
    await driver.findElement(By.id("btn-guardar-medicamento")).click();
    await pausa(driver);

    const filas = await driver.findElements(By.css("#tbody-medicamentos tr"));
    let omeprazolReabastecido = false;
    for (const fila of filas) {
      const t = await fila.getText();
      if (t.includes("Omeprazol")) {
        const celdas = await fila.findElements(By.css("td"));
        const stockTxt = await celdas[3].getText();
        if (stockTxt.trim() === "15") omeprazolReabastecido = true;
      }
    }
    assert.ok(omeprazolReabastecido, "Omeprazol debe quedar reabastecido con stock 15");

    // Ibuprofeno viene con stock 0 en datos iniciales
    textoInv = await driver.findElement(By.id("tbody-medicamentos")).getText();
    assert.ok(textoInv.includes("Ibuprofeno"), "Debe existir Ibuprofeno en el inventario");
    const badgeAgotado = await driver.findElement(By.css("#tbody-medicamentos .badge-agotado")).getText();
    assert.strictEqual(badgeAgotado.trim(), "Agotado");
    await guardarCaptura(driver, "HU-03_inventario.png");
  });
});
