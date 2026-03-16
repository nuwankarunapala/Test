import path from 'path';
import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { FuelPassPage } from '../pages/fuelPassPage';

dotenv.config();

test('FuelPass vehicle login flow with manual OTP', async ({ page }) => {
  const mobileNumber = process.env.MOBILE_NUMBER;
  expect(mobileNumber, 'Set MOBILE_NUMBER in .env before running this test.').toBeTruthy();

  const fuelPassPage = new FuelPassPage(page);
  const artifactsDir = path.resolve('artifacts');

  await fuelPassPage.openHomePage();
  await fuelPassPage.goToVehicleLogin();
  await fuelPassPage.enterMobileNumber(mobileNumber as string);
  await fuelPassPage.clickSendOtp();

  await fuelPassPage.waitForManualOtpAndLogin();

  const screenshotPath = path.join(artifactsDir, 'fuelpass-after-login.png');
  await fuelPassPage.saveResultScreenshot(screenshotPath);

  const downloadedQrPath = await fuelPassPage.downloadQrIfAvailable(artifactsDir);
  test.info().annotations.push({
    type: 'artifact',
    description: downloadedQrPath ?? 'QR download not available in current session.',
  });
});
