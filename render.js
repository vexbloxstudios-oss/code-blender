const puppeteer = require('puppeteer');
const fs = require('fs');

fs.mkdirSync('frames', { recursive: true });

(async () => {
    console.log("Starting Headless Render...");
    
    const browser = await puppeteer.launch({
        headless: "new",
        args: [
            '--no-sandbox', 
            '--disable-setuid-sandbox',
            '--use-gl=angle',             // Force ANGLE graphics
            '--use-angle=swiftshader',    // Use SwiftShader (Virtual CPU Graphics)
            '--enable-unsafe-swiftshader' // Allow virtual graphics in headless
        ] 
    });
    
    const page = await browser.newPage();
    
    // Log browser errors to the console so we can see if it fails
    page.on('console', msg => console.log('PAGE LOG:', msg.text()));
    page.on('pageerror', error => console.log('PAGE ERROR:', error.message));

    await page.setViewport({ width: 1080, height: 1920 });
    
    // Load the clean viewer file
    await page.goto('file://' + __dirname + '/viewer.html', { waitUntil: 'networkidle0', timeout: 60000 });
    
    console.log("Page loaded. Waiting for engine...");
    
    // Give it more time to boot up the 3D engine
    await page.waitForFunction('window.isEngineReady === true', { timeout: 60000 });
    
    const fps = 60;
    const duration = 7; 
    const totalFrames = fps * duration;

    for (let i = 0; i < totalFrames; i++) {
        const time = i / fps;
        const isFinished = await page.evaluate((t) => window.renderFrame(t), time);
        await page.screenshot({ path: `frames/frame_${String(i).padStart(4, '0')}.jpg` });
        if (isFinished) break;
        if (i % 60 === 0) console.log(`Rendered ${i} frames...`);
    }
    
    await browser.close();
    console.log("All frames captured!");
})();