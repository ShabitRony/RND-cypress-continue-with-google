// This file runs before every test

// Import custom commands
import './commands'

// Ignore known benign ResizeObserver error from third-party login pages
Cypress.on('uncaught:exception', (err) => {
  const message = err && err.message ? err.message : ''
  const stack = err && err.stack ? err.stack : ''

  if (message.includes('ResizeObserver loop')) {
    return false
  }

  // Ignore known Google GSI / FedCM client errors thrown on the OAuth pages.
  if (stack.includes('accounts.google.com/gsi/client')) {
    return false
  }
})

// Reduce basic automation fingerprints during OAuth flows
Cypress.on('window:before:load', (win) => {
  Object.defineProperty(win.navigator, 'webdriver', {
    get: () => undefined,
  })
  Object.defineProperty(win.navigator, 'languages', {
    get: () => ['en-US', 'en'],
  })
  Object.defineProperty(win.navigator, 'plugins', {
    get: () => [1, 2, 3, 4, 5],
  })
  if (!win.chrome) {
    win.chrome = { runtime: {} }
  }
})


// You can add global hooks here if needed
// Example:
// beforeEach(() => {
//   cy.log('Test started')
// })
