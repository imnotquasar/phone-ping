const APP_ID = 'phone_ping_app'
let phoneBridgeApi

async function applyTheme() {
    if (!phoneBridgeApi || typeof phoneBridgeApi.getThemeMode !== 'function') return
    const theme = await phoneBridgeApi.getThemeMode()
    document.documentElement.setAttribute('data-theme', theme && theme.mode === 'dark' ? 'dark' : 'light')
}

window.addEventListener('load', () => {
    document.body.style.visibility = 'visible'
    if (!window.invokeNative) document.body.style.backgroundColor = '#06090f'
    ;(async () => {
        await (window.__qsBridgeReady || Promise.resolve())
        if (!window.QSPhoneBridge?.create) return
        const runtime = window.QSPhoneBridge.create({
            appId: APP_ID, targetWindow: window.parent,
            targetOrigin: '*', requestTimeoutMs: 7000,
        })
        phoneBridgeApi = runtime.api
        window.phoneBridgeApi = phoneBridgeApi
        window.phoneBridgeRuntime = runtime
        void applyTheme()
        runtime.bridge.onReady(() => applyTheme())
        runtime.bridge.onEvent((ev, payload) => {
            if (ev === 'phone.theme.changed') {
                document.documentElement.setAttribute('data-theme', payload?.mode === 'dark' ? 'dark' : 'light')
            }
            if (ev === 'app:opened') applyTheme()
        })
    })().catch(console.error)
})