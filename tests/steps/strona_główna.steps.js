const { Given, When, Then, Before, After } = require('@cucumber/cucumber')
const { createDriver, By, until } = require('./helpers')

let driver
const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:5173'

Before(async () => { driver = await createDriver() })
After(async () => { if (driver) await driver.quit() })

Given('użytkownik znajduje się na stronie głównej', async function () {
  await driver.get(BASE_URL)
})

Then('powinien zobaczyć tytuł strony głównej', async function () {
  const titleEls = await driver.findElements(By.xpath("//h1[contains(., 'Strona główna') or contains(., 'Witaj na platformie') or contains(., 'Platforma kursów')]"))
  if (titleEls.length === 0) throw new Error('Brak tytułu strony głównej')
})

Then('powinien zobaczyć przycisk przeglądania kursów', async function () {
  const btnEls = await driver.findElements(By.xpath("//a[contains(., 'Kursy') or contains(., 'Przeglądaj kursy')] | //button[contains(., 'Kursy') or contains(., 'Przeglądaj kursy')]"))
  if (btnEls.length === 0) throw new Error('Brak przycisku przeglądania kursów')
})

When('kliknie link do kursów', async function () {
  const link = await driver.findElement(By.xpath("//a[contains(., 'Kursy')]"))
  await link.click()
})

Then('powinien przejść na stronę listy kursów', async function () {
  await driver.wait(until.urlContains('/courses'), 5000)
})
