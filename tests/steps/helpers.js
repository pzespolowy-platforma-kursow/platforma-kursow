const { Builder, By, until } = require('selenium-webdriver')

async function createDriver() {
  const driver = await new Builder().forBrowser('chrome').build()
  return driver
}

async function login(driver, baseUrl, email, password) {
  await driver.get(`${baseUrl}/login`)
  await driver.findElement(By.id('email')).sendKeys(email)
  await driver.findElement(By.id('password')).sendKeys(password)
  const button = await driver.findElement(By.css('button[type="submit"]'))
  await button.click()
  await driver.wait(until.urlContains('/dashboard'), 5000)
}

async function navigateToDashboard(driver, baseUrl) {
  await driver.get(`${baseUrl}/dashboard`)
}

async function clickSidebarTab(driver, tabText) {
  const tab = await driver.findElement(By.xpath(`//a[contains(., '${tabText}')]`))
  await tab.click()
}

module.exports = { createDriver, login, navigateToDashboard, clickSidebarTab, By, until }
