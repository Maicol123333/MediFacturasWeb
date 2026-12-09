const fs = require("fs");
const path = require("path");
const { Builder, By, until } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");

const EVIDENCIAS_DIR = path.resolve(__dirname, "..", "..", "evidencias");
const PAUSA_MS = 600;

async function pausa(driver, ms = PAUSA_MS) {
  await driver.sleep(ms);
}

// Crea una instancia de Chrome con tamaño estándar para las pruebas
async function crearDriver() {
  const options = new chrome.Options();
  options.addArguments("--window-size=1280,900");

  return new Builder()
    .forBrowser("chrome")
    .setChromeOptions(options)
    .build();
}

// Guarda una captura PNG en la carpeta evidencias/
async function guardarCaptura(driver, nombreArchivo) {
  await pausa(driver, 700);
  fs.mkdirSync(EVIDENCIAS_DIR, { recursive: true });
  const img = await driver.takeScreenshot();
  fs.writeFileSync(path.join(EVIDENCIAS_DIR, nombreArchivo), img, "base64");
}

// Reinicia localStorage y recarga la app para que cada prueba empiece limpia
async function reiniciarApp(driver, url) {
  await driver.get(url);
  await driver.executeScript("localStorage.clear();");
  await driver.navigate().refresh();
  await driver.wait(until.elementLocated(By.id("factura-paciente")), 5000);
  await pausa(driver, 400);
}

async function escribirEnInput(driver, id, texto) {
  const input = await driver.findElement(By.id(id));
  await input.clear();
  await input.sendKeys(String(texto));
  await pausa(driver, 350);
  return input;
}

async function seleccionarCategoriaYItem(driver, categoria, valorItem) {
  const selCat = await driver.findElement(By.id("factura-categoria"));
  await selCat.findElement(By.css(`option[value="${categoria}"]`)).click();
  await pausa(driver, 350);
  const selItem = await driver.findElement(By.id("factura-item"));
  await selItem.findElement(By.css(`option[value="${valorItem}"]`)).click();
  await pausa(driver, 350);
}

module.exports = {
  PAUSA_MS,
  pausa,
  crearDriver,
  guardarCaptura,
  reiniciarApp,
  escribirEnInput,
  seleccionarCategoriaYItem
};
