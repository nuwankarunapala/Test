import { Download, expect, Locator, Page } from '@playwright/test';

export class FuelPassPage {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  private get vehicleLoginLink(): Locator {
    return this.page.getByRole('link', { name: /vehicle login/i });
  }

  private get mobileInput(): Locator {
    return this.page.locator('input[type="tel"], input[name*="mobile" i], input[id*="mobile" i]').first();
  }

  private get sendOtpButton(): Locator {
    return this.page.getByRole('button', { name: /send\s*otp|get\s*otp/i }).first();
  }

  async openHomePage(): Promise<void> {
    await this.page.goto('https://fuelpass.gov.lk/', { waitUntil: 'domcontentloaded' });
  }

  async goToVehicleLogin(): Promise<void> {
    if (await this.vehicleLoginLink.isVisible()) {
      await this.vehicleLoginLink.click();
      return;
    }

    const menuVehicleLogin = this.page.getByRole('button', { name: /vehicle login/i });
    if (await menuVehicleLogin.isVisible()) {
      await menuVehicleLogin.click();
      return;
    }

    throw new Error('Could not find Vehicle Login entry point. Please adjust selector in FuelPassPage.vehicleLoginLink.');
  }

  async enterMobileNumber(mobileNumber: string): Promise<void> {
    await expect(this.mobileInput).toBeVisible();
    await this.mobileInput.fill(mobileNumber);
  }

  async clickSendOtp(): Promise<void> {
    await expect(this.sendOtpButton).toBeVisible();
    await this.sendOtpButton.click();
  }

  async waitForManualOtpAndLogin(timeoutMs = 3 * 60 * 1000): Promise<void> {
    await this.page.bringToFront();
    await this.page.evaluate(() => {
      // eslint-disable-next-line no-alert
      alert('Enter OTP manually in the browser, then complete login and click OK to continue automation.');
    });

    const loginSuccessIndicators: Locator[] = [
      this.page.locator('text=/qr\s*code/i'),
      this.page.locator('text=/welcome|logout|dashboard/i'),
      this.page.locator('a[href*="logout" i], button:has-text("Logout")'),
    ];

    await Promise.any(loginSuccessIndicators.map((indicator) => indicator.waitFor({ state: 'visible', timeout: timeoutMs })));
  }

  async saveResultScreenshot(path: string): Promise<void> {
    await this.page.screenshot({ path, fullPage: true });
  }

  async downloadQrIfAvailable(downloadsFolder: string): Promise<string | null> {
    const qrDownloadTrigger = this.page
      .locator('a:has-text("Download"), button:has-text("Download"), a[href*="qr" i]')
      .first();

    if (await qrDownloadTrigger.isVisible({ timeout: 5000 }).catch(() => false)) {
      const downloadPromise: Promise<Download> = this.page.waitForEvent('download', { timeout: 10000 });
      await qrDownloadTrigger.click();
      const download = await downloadPromise;
      const suggestedName = download.suggestedFilename();
      const finalPath = `${downloadsFolder}/${suggestedName}`;
      await download.saveAs(finalPath);
      return finalPath;
    }

    const qrImage = this.page.locator('img[src*="qr" i], canvas').first();
    if (await qrImage.isVisible({ timeout: 5000 }).catch(() => false)) {
      const fallbackPath = `${downloadsFolder}/qr-visual-capture.png`;
      await qrImage.screenshot({ path: fallbackPath });
      return fallbackPath;
    }

    return null;
  }
}
