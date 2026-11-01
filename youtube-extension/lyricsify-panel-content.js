(() => {
    const wake = () => chrome.runtime.sendMessage({ type: "lyricsifyWake" }).catch(() => {});
    wake();
    setInterval(wake, 5000);
})();
