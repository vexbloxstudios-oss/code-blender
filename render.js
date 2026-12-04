const puppeteer = require('puppeteer');
const fs = require('fs');

(async () => {
    console.log("Starting Headless Render...");
    
    const browser = await puppeteer.launch({
        headless: "new",
        args: ['--no-sandbox', '--use-gl=egl'] // Forces the server to use virtual WebGL
    });
    
    const page = await browser.newPage();
    // Set TikTok vertical resolution
    await page.setViewport({ width: 1080, height: 1920 });
    
    // Load the clean viewer file
    await page.goto('file://' + __dirname + '/viewer.html', { waitUntil: 'networkidle0' });
    await page.waitForFunction('window.isEngineReady === true');
    
    const fps = 60;
    const duration = 7; // 7 seconds video
    const totalFrames = fps * duration;

    for (let i = 0; i < totalFrames; i++) {
        const time = i / fps;
        
        // Tell the browser to render this specific frame
        const isFinished = await page.evaluate((t) => window.renderFrame(t), time);
        
        // Take a screenshot of the canvas
        await page.screenshot({ path: `frames/frame_${String(i).padStart(4, '0')}.jpg` });
        
        if (isFinished) break;
        if (i % 60 === 0) console.log(`Rendered ${i} frames...`);
    }
    
    await browser.close();
    console.log("All frames captured!");
})();