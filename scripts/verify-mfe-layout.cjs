const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1365, height: 768 } });

  await page.goto('http://localhost:4300/', { waitUntil: 'networkidle' });

  for (const app of [
    { id: 'associate-communications', url: 'https://storage.googleapis.com/onexpoc-associate-communications-dev/v1/1.0.0/associate-communications.js' },
    { id: 'transaction-history', url: 'https://storage.googleapis.com/onexpoc-transaction-history-dev/v1/1.0.0/transaction-history.js' }
  ]) {
    const result = await page.evaluate(async (app) => {
      document.body.innerHTML = '';

      const shell = document.createElement('div');
      shell.className = 'mfe-shell';
      shell.innerHTML = '<header class="topbar"><strong>One Experience Hub</strong></header><div id="single-spa-mounts"></div>';
      document.body.appendChild(shell);

      const mounts = document.getElementById('single-spa-mounts');
      const mount = document.createElement('div');
      mount.id = app.id;
      mounts.appendChild(mount);

      const moduleUrl = app.url + '?layout=' + Date.now();
      const module = await import(moduleUrl);
      await module.bootstrap();
      await module.mount();
      await new Promise((resolve) => setTimeout(resolve, 300));

      const topbarRect = shell.querySelector('.topbar').getBoundingClientRect();
      const mountRect = mount.getBoundingClientRect();
      const mfeRect = mount.firstElementChild?.getBoundingClientRect();

      return {
        mountId: app.id,
        topbar: { top: topbarRect.top, height: topbarRect.height },
        mount: { top: mountRect.top, height: mountRect.height },
        mfe: { top: mfeRect?.top, height: mfeRect?.height },
        text: mount.innerText.slice(0, 80)
      };
    }, app);

    console.log(JSON.stringify(result));
  }

  await browser.close();
})();
