# FuelPass Playwright Flow (Microsoft Edge)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy env template and add your mobile number:
   ```bash
   cp .env.example .env
   ```
3. Edit `.env`:
   ```env
   MOBILE_NUMBER=07XXXXXXXX
   ```

## Run (Microsoft Edge project)

Use headed mode so you can manually complete OTP and CAPTCHA if prompted.

```bash
npm run test:edge:headed
```

## Selector notes that may require manual adjustment

The FuelPass site can change markup, so these selectors are intentionally flexible but may still need updates:

- `vehicleLoginLink` in `pages/fuelPassPage.ts`
  - Current strategy: role-based link/button name match for `Vehicle Login`.
  - Adjust if site renames navigation labels or uses a non-accessible custom component.
- `mobileInput` in `pages/fuelPassPage.ts`
  - Current strategy: first match from `input[type="tel"]`, or fields with `mobile` in id/name.
  - Adjust if the form uses a masked component without a standard `<input>`.
- `sendOtpButton` in `pages/fuelPassPage.ts`
  - Current strategy: button text `Send OTP` or `Get OTP`.
  - Adjust if button wording changes.
- login success indicators in `waitForManualOtpAndLogin`
  - Current strategy: wait for visible QR/welcome/logout/dashboard cues.
  - Adjust if post-login landing page text is different.
- QR download trigger in `downloadQrIfAvailable`
  - Current strategy: click visible Download link/button or `href` containing `qr`.
  - Adjust if QR is rendered behind a menu or uses a different action label.

## Compliance

- OTP remains manual.
- Script does not bypass OTP, CAPTCHA, rate limits, or anti-bot protections.
