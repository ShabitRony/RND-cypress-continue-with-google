

require('dotenv').config()
const { defineConfig } = require('cypress')

module.exports = defineConfig({
  e2e: {
    chromeWebSecurity: false,
    supportFile: 'cypress/support/e2e.js', // This is the correct path for your custom commands

    experimentalSessionAndOrigin: true,
    experimentalModifyObstructiveThirdPartyCode: true,

    defaultCommandTimeout: 20000,
    pageLoadTimeout: 120000,
    specPattern: 'cypress/tests/**/*.cy.js',

    setupNodeEvents(on, config) {
      on('before:browser:launch', (browser = {}, launchOptions) => {
        if (browser.name === 'chrome') {
          launchOptions.args.push('--start-maximized')
          launchOptions.args.push('--disable-blink-features=AutomationControlled')
          launchOptions.args.push('--disable-infobars')
          launchOptions.args.push('--disable-dev-shm-usage')
          launchOptions.args.push('--no-sandbox') // To prevent issues with some systems

          // Additional flags to reduce automation detection
          launchOptions.args.push('--disable-extensions')
          launchOptions.args.push('--disable-notifications')
          launchOptions.args.push('--disable-features=FedCm')
        }
        return launchOptions
      })
      return config
    },
  },
  env: {
    GOOGLE_EMAIL: process.env.GOOGLE_EMAIL || '',
    GOOGLE_PASSWORD: process.env.GOOGLE_PASSWORD || '',
  },
})
