# Continue With Google (R&D) - Cypress

R&D project exploring automated login via Atlassian "Continue with Google" using Cypress.

## Project Highlights
- Focused on cross-origin OAuth automation (id.atlassian.com -> accounts.google.com -> id.atlassian.com).
- Implemented URL capture and redirect handling to stabilize Google OAuth navigation.
- Added FedCM/One Tap mitigations and targeted exception guards for Google GSI.
- Documented observed risk/anti-bot behaviors and limitations in Cypress.

## Project Structure
- `cypress/tests/` - test specs
- `cypress/pages/` - page objects
- `cypress/support/` - Cypress support and global hooks
- `cypress.config.js` - Cypress configuration

## Project Setup
### Requirements
- Node.js 18+ (recommended)
- npm 9+

### Install
```bash
npm install
```

### Environment
In googleLogin.cy.js file enter you email and password
googleLogin.login(
      '<YOUR_EMAIL_ADDRESS>',
      '<YOUR_EMAIL_PASSWORD>'
    )
```
GOOGLE_EMAIL=your_email@example.com
GOOGLE_PASSWORD=your_password
```

## Run Cypress
Open interactive runner:
```bash
npx cypress open
```

Run headless:
```bash
npx cypress run
```

## Final Report
Attach the final report URL here:
- Report: https://vivasoftltdbd-my.sharepoint.com/:w:/g/personal/shabit_alahi_vivasoftltd_com/IQAH2EEIN_qYRqCE97WDRo-3AfIa2P3gdfFciZRNy5Bwo10?e=IRzAje

## Notes
- The Google OAuth flow is cross-origin and can be impacted by risk/anti-bot checks.
- If Atlassian shows `login.form.problem.encountered`, it is typically a server-side risk response.
- UI OAuth remains unstable under automation; consider session seeding for reliable tests.
- This goal can be achived with playwright. Repo link: https://github.com/ShabitRony/playwright-continue-with-google
