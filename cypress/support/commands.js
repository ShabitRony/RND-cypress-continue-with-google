
Cypress.Commands.add('googleLogin', (email, password) => {
  // Click "Continue with Google" button
  cy.get('button').contains('Continue with Google').click();

  // Handle cross-origin Google login flow
  cy.origin('https://accounts.google.com', { args: { email, password } }, ({ email, password }) => {
    // Ensure the email input is visible and type the email
    cy.get('input[type="email"]', { timeout: 15000 }) 
      .should('be.visible')
      .clear()
      .type(email);

    cy.contains('button', 'Next').click();

    cy.get('input[type="password"]', { timeout: 15000 }) 
      .should('be.visible')
      .clear()
      .type(password, { log: false }); 
    cy.contains('button', 'Next').click();


    cy.contains('button', 'Continue', { timeout: 5000 }).then(($btn) => {
      if ($btn.length) {
        cy.wrap($btn).click();
        cy.log('Continue button clicked');
      } else {
        cy.log('Continue button not present, skipping');
      }
    });

    cy.wait(5000); 
    cy.url().should('not.include', 'accounts.google.com');

  });
});


Cypress.on('uncaught:exception', (err, runnable) => {
  if (err.message.includes('ResizeObserver loop')) {
    return false; 
  }
  return true; 
});
