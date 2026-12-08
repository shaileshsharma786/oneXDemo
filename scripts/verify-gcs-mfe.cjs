const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  page.on('console', (message) => console.log('CONSOLE', message.type(), message.text()));
  page.on('pageerror', (error) => console.log('PAGEERROR', error.message));

  await page.goto('http://localhost:4300/', { waitUntil: 'networkidle' });

  const result = await page.evaluate(async () => {
    const mount = document.createElement('div');
    mount.id = 'associate-communications';
    document.body.appendChild(mount);

    const moduleUrl = 'https://storage.googleapis.com/onexpoc-associate-communications-dev/v1/1.0.0/associate-communications.js?test=' + Date.now();
    const module = await import(moduleUrl);
    await module.bootstrap();
    await module.mount();
    await new Promise((resolve) => setTimeout(resolve, 500));

    return {
      exports: Object.keys(module),
      childCount: mount.childElementCount,
      text: mount.innerText.slice(0, 300)
    };
  });

  console.log(JSON.stringify(result));

  const transactionResult = await page.evaluate(async () => {
    const mount = document.createElement('div');
    mount.id = 'transaction-history';
    document.body.appendChild(mount);

    const moduleUrl = 'https://storage.googleapis.com/onexpoc-transaction-history-dev/v1/1.0.0/transaction-history.js?test=' + Date.now();
    const module = await import(moduleUrl);
    await module.bootstrap();
    await module.mount();
    await new Promise((resolve) => setTimeout(resolve, 500));

    return {
      exports: Object.keys(module),
      childCount: mount.childElementCount,
      text: mount.innerText.slice(0, 300)
    };
  });

  console.log(JSON.stringify(transactionResult));

  await browser.close();
})();
