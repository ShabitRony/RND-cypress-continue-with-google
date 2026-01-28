import { GoogleLoginPage } from '../pages/GoogleLoginPage.js';
import { LoginPage } from '../pages/LoginPage.js';

// Ignore known benign ResizeObserver error from third-party login pages
Cypress.on('uncaught:exception', (err) => {
  if (err.message && err.message.includes('ResizeObserver loop')) {
    return false
  }
})

describe('Login with Google (OAuth)', () => {
  const googleLogin = new GoogleLoginPage()

  it('should login using Continue with Google', () => {

    cy.visit('https://id.atlassian.com/login')
    googleLogin.clickContinueWithGoogle()
    googleLogin.login(
      '<YOUR_EMAIL_ADDRESS>',
      '<YOUR_EMAIL_PASSWORD>'
    )
    cy.wait(10000);

  })
})

