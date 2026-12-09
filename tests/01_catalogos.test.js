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

describe("Módulo 1: Catálogos de Consultas, Análisis y Búsqueda", function () {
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

  it("CP-01 (HU-01): Registrar, editar consulta médica y persistir en localStorage", async () => {
    await reiniciarApp(driver, url);
    await driver.findElement(By.id("tab-btn-consultas")).click();
    await pausa(driver);

    await escribirEnInput(driver, "consulta-nombre", "Dermatología");
    await escribirEnInput(driver, "consulta-tarifa", "2500");
    await driver.findElement(By.id("btn-guardar-consulta")).click();
    await pausa(driver);

    const textoTabla = await driver.findElement(By.id("tbody-consultas")).getText();
    assert.ok(textoTabla.includes("Dermatología"), "Debe aparecer la consulta registrada");

    // Editar la consulta recién agregada sin duplicarla
    const botonesEditar = await driver.findElements(By.css("#tbody-consultas .btn-editar-consulta"));
    await botonesEditar[botonesEditar.length - 1].click();
    await pausa(driver);

    await escribirEnInput(driver, "consulta-tarifa", "2800");
    await driver.findElement(By.id("btn-guardar-consulta")).click();
    await pausa(driver);

    // Recargar para comprobar persistencia en localStorage
    await driver.navigate().refresh();
    await driver.findElement(By.id("tab-btn-consultas")).click();
    await pausa(driver);

    const filas = await driver.findElements(By.css("#tbody-consultas tr"));
    let coincidencias = 0;
    for (const fila of filas) {
      const t = await fila.getText();
      if (t.includes("Dermatología")) {
        coincidencias++;
        assert.ok(t.includes("RD$ 2,800.00"), "La tarifa editada debe persistir");
      }
    }
    assert.strictEqual(coincidencias, 1, "No debe duplicarse la consulta al editar");
    await guardarCaptura(driver, "HU-01_consultas.png");
  });

  it("CP-02 (HU-02): Registrar, editar análisis clínico y sincronizar con Facturación", async () => {
    await reiniciarApp(driver, url);
    await driver.findElement(By.id("tab-btn-analisis")).click();
    await pausa(driver);

    await escribirEnInput(driver, "analisis-nombre", "Prueba de Tiroides");
    await escribirEnInput(driver, "analisis-precio", "950");
    await driver.findElement(By.id("btn-guardar-analisis")).click();
    await pausa(driver);

    let textoTabla = await driver.findElement(By.id("tbody-analisis")).getText();
    assert.ok(textoTabla.includes("Prueba de Tiroides"), "El análisis debe figurar en la tabla");

    // Editar el precio del análisis recién registrado
    const botonesEditar = await driver.findElements(By.css("#tbody-analisis .btn-editar-analisis"));
    await botonesEditar[botonesEditar.length - 1].click();
    await pausa(driver);

    await escribirEnInput(driver, "analisis-precio", "1100");
    await driver.findElement(By.id("btn-guardar-analisis")).click();
    await pausa(driver);

    textoTabla = await driver.findElement(By.id("tbody-analisis")).getText();
    assert.ok(textoTabla.includes("RD$ 1,100.00"), "El nuevo precio debe reflejarse en la tabla");

    await driver.findElement(By.id("tab-btn-facturacion")).click();
    await pausa(driver);
    const selCat = await driver.findElement(By.id("factura-categoria"));
    await selCat.findElement(By.css('option[value="analisis"]')).click();
    await pausa(driver);

    const opcionesTexto = await driver.findElement(By.id("factura-item")).getText();
    assert.ok(
      opcionesTexto.includes("Prueba de Tiroides") && opcionesTexto.includes("RD$ 1,100.00"),
      "El análisis editado debe reflejar su nuevo precio en el selector de facturación"
    );
    // Seleccionar Prueba de Tiroides para que se vea en la captura
    const opciones = await driver.findElements(By.css("#factura-item option"));
    for (const opt of opciones) {
      if ((await opt.getText()).includes("Prueba de Tiroides")) {
        await opt.click();
        break;
      }
    }
    await guardarCaptura(driver, "HU-02_analisis.png");
  });

  it("CP-04 (HU-04): Filtrar catálogo en tiempo real sin distinguir mayúsculas y restaurar", async () => {
    await reiniciarApp(driver, url);
    await driver.findElement(By.id("tab-btn-consultas")).click();
    await pausa(driver);

    await escribirEnInput(driver, "buscar-consulta", "pediat");
    await pausa(driver);
    let filas = await driver.findElements(By.css("#tbody-consultas tr"));
    assert.strictEqual(filas.length, 1, "El filtro debe mostrar solo 1 resultado");
    assert.ok((await filas[0].getText()).includes("Pediatría"));
    await guardarCaptura(driver, "HU-04_busqueda.png");

    // Limpiar búsqueda para restaurar todo el listado
    const buscador = await driver.findElement(By.id("buscar-consulta"));
    await driver.executeScript(
      "arguments[0].value = ''; arguments[0].dispatchEvent(new Event('input'));",
      buscador
    );
    await pausa(driver);

    filas = await driver.findElements(By.css("#tbody-consultas tr"));
    assert.strictEqual(filas.length, 3, "Al limpiar la búsqueda deben volver las 3 consultas");
  });
});
