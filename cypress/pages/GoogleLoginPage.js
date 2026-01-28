export class GoogleLoginPage {
  constructor() {
    this.lastOauthUrl = null
  }

  continueWithGoogleBtn() {
    return cy.contains('button, a', 'Google')
  }

  clickContinueWithGoogle() {
    cy.intercept('POST', '**/gateway/api/gasv3/api/v1/batch').as('gasv3Batch')

    cy.window().then((win) => {
      this.lastOauthUrl = null
      cy.stub(win, 'open')
        .callsFake((url) => {
          this.lastOauthUrl = url || null
          return win
        })
        .as('oauthPopup')

      const captureFromText = (text) => {
        if (!text || this.lastOauthUrl) {
          return
        }
        const rawText = String(text)
        const match = rawText.match(/https:\/\/accounts\.google\.com[^\s"'<>]+/i)
        if (match) {
          this.lastOauthUrl = match[0]
          return
        }

        const pathMatch = rawText.match(
          /\/(v3\/signin\/identifier|signin\/oauth\/consent)[^\s"'<>]+/i
        )
        if (pathMatch) {
          this.lastOauthUrl = `https://accounts.google.com${pathMatch[0]}`
        }
      }

      try {
        const originalFetch = win.fetch && win.fetch.bind(win)
        if (originalFetch && !win.__oauthFetchWrapped) {
          win.__oauthFetchWrapped = true
          win.fetch = (...args) =>
            originalFetch(...args).then(async (res) => {
              try {
                const clone = res.clone()
                const text = await clone.text()
                captureFromText(text)
              } catch (e) {
                // ignore parse errors
              }
              return res
            })
        }
      } catch (e) {
        // ignore fetch patch errors
      }

      try {
        const xhrProto = win.XMLHttpRequest && win.XMLHttpRequest.prototype
        if (xhrProto && !xhrProto.__oauthWrapped) {
          xhrProto.__oauthWrapped = true
          const originalSend = xhrProto.send
          xhrProto.send = function (...args) {
            this.addEventListener('load', function () {
              try {
                captureFromText(this.responseText)
              } catch (e) {
                // ignore parse errors
              }
            })
            return originalSend.apply(this, args)
          }
        }
      } catch (e) {
        // ignore xhr patch errors
      }

      try {
        const loc = win.location
        if (loc && typeof loc.assign === 'function' && !loc.__oauthAssign) {
          loc.__oauthAssign = loc.assign.bind(loc)
          loc.assign = (url) => {
            captureFromText(url)
            return loc.__oauthAssign(url)
          }
        }
        if (loc && typeof loc.replace === 'function' && !loc.__oauthReplace) {
          loc.__oauthReplace = loc.replace.bind(loc)
          loc.replace = (url) => {
            captureFromText(url)
            return loc.__oauthReplace(url)
          }
        }
      } catch (e) {
        // ignore location patch errors
      }
    })

    this.continueWithGoogleBtn()
      .should('be.visible')
      .then(($el) => {
        const href = $el.attr('href')
        if (href) {
          this.lastOauthUrl = href
        }
      })
      .invoke('removeAttr', 'target')
      .click()

    cy.wait('@gasv3Batch', { timeout: 30000 }).then((interception) => {
      const body = interception && interception.response
        ? interception.response.body
        : null
      if (body) {
        const text = typeof body === 'string' ? body : JSON.stringify(body)
        const match = text.match(
          /https:\/\/accounts\.google\.com[^\s"'<>]+/i
        )
        if (match && !this.lastOauthUrl) {
          this.lastOauthUrl = match[0]
        }
      }
    })

    // If the app used window.open (popup), drive the same-tab navigation manually.
    cy.url({ timeout: 10000 }).then((url) => {
      if (!url.includes('accounts.google.com') && this.lastOauthUrl) {
        cy.visit(this.lastOauthUrl)
      }
    })
  }

  login(email, password) {
    cy.url({ timeout: 20000 }).then((url) => {
      if (!url || !url.includes('accounts.google.com')) {
        if (this.lastOauthUrl) {
          cy.visit(this.lastOauthUrl)
        }
      }
    })

    cy.origin(
      'https://accounts.google.com',
      { args: { email, password } },
      ({ email, password }) => {
        Cypress.on('uncaught:exception', (err) => {
          const message = err && err.message ? err.message : ''
          const stack = err && err.stack ? err.stack : ''
          if (message.includes('ResizeObserver loop')) {
            return false
          }
          if (stack.includes('accounts.google.com/gsi/client')) {
            return false
          }
        })

        // Email
        cy.get('input[type="email"], input#identifierId', { timeout: 60000 })
          .filter(':visible')
          .first()
          .should('be.visible')
          .click({ force: true })
          .clear({ force: true })
          .type(email, { delay: 50 })

        cy.contains('button', 'Next').click()

        // Password
        cy.get('input[type="password"]', { timeout: 80000 })
          .filter(':visible')
          .first()
          .should('be.visible')
          .type(password, { log: false })

        cy.contains('button', 'Next').click()

        // Give Google time to process the login before redirecting back
        cy.wait(10000)
      }
    )

    // If Google shows a separate consent/continue step, handle it in a fresh origin
    // block after the initial login, since the app may already be redirecting away.
    cy.url({ timeout: 120000 }).then((url) => {
      if (url.includes('accounts.google.com')) {
        cy.origin('https://accounts.google.com', () => {
          cy.get('body').then(($body) => {
            const hasContinue = $body.find('button:contains("Continue")').length
            if (hasContinue) {
              cy.contains('button', 'Continue')
                .filter(':visible')
                .first()
                .click({ force: true })
            }
          })
        })
      }
    })
  }
}
