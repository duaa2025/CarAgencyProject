const { Builder, By, until } = require('selenium-webdriver');

(async function testCarAgency() {
  // شغل المتصفح
  let driver = await new Builder().forBrowser('chrome').build();

  try {
    // افتح الواجهة (React أو HTML محليًا)
    await driver.get('http://localhost:5000'); // عدّل المسار حسب حالتك

    // ✅ تسجيل الدخول
    await driver.findElement(By.id('username')).sendKeys('admin');
    await driver.findElement(By.id('password')).sendKeys('1234');
    await driver.findElement(By.xpath("//button[contains(text(), 'Login')]")).click();

    // انتظر ظهور نموذج إضافة سيارة
    await driver.wait(until.elementLocated(By.id('add-car')), 5000);

    // ✅ إدخال بيانات السيارة
    await driver.findElement(By.id('model')).sendKeys('Test Model');
    await driver.findElement(By.id('brand')).sendKeys('Test Brand');
    await driver.findElement(By.id('status')).sendKeys('available');

    await driver.findElement(By.xpath("//button[contains(text(), 'Add Car')]")).click();

    // ✅ انتظر ظهور السيارة في القائمة
    await driver.sleep(2000); // أو يمكنك استخدام wait أكثر دقة

    const cars = await driver.findElements(By.className('car'));
    let found = false;

    for (let car of cars) {
      const text = await car.getText();
      if (text.includes('Test Model')) {
        found = true;
        break;
      }
    }

    if (found) {
      console.log("✅ Car added successfully!");
    } else {
      console.log("❌ Car not found in the list.");
    }

  } catch (err) {
    console.error('Test failed:', err);
  } finally {
    await driver.quit();
  }
})();
