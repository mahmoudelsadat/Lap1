if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Must point to the root sw.js
        navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
            console.log('SW registered with scope:', registration.scope);
        })
        .catch((err) => {
            console.log('SW registration failed:', err);
        });
    });
}

let deferredPrompt;
const installAppBtn = document.getElementById('installAppBtn');

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); 
    deferredPrompt = e; 
    if(installAppBtn) installAppBtn.classList.remove('hidden'); 
});

if(installAppBtn) {
    installAppBtn.addEventListener('click', async () => {
        if (deferredPrompt !== null) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            console.log(`User install response: ${outcome}`);
            deferredPrompt = null;
            installAppBtn.classList.add('hidden');
        }
    });
}