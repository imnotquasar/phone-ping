const SDK_DEMO_TRANSLATE_KEY = 'custom.apps.radio.title'

$(function () {
    const $log = $('#sdk-log')

    function appendLog(title, data) {
        const body = typeof data === 'string' ? data : JSON.stringify(data, null, 2)
        const block = `${title}\n${body}`
        const prev = $log.text()
        $log.text(prev ? `${prev}\n\n---\n\n${block}` : block)
    }

    function getApi() {
        if (!window.phoneBridgeApi) {
            throw new Error('phoneBridgeApi not ready yet; wait for bridge boot or open inside the phone.')
        }
        return window.phoneBridgeApi
    }

    $(document).on('click', '[data-sdk]', async function () {
        const action = $(this).data('sdk')
        try {
            const api = getApi()
            switch (action) {
                case 'getPhoneState':
                    appendLog('getPhoneState', await api.getPhoneState())
                    break
                case 'getThemeMode':
                    appendLog('getThemeMode', await api.getThemeMode())
                    break
                case 'openPhoneApp':
                    appendLog('openPhoneApp("settings")', await api.openPhoneApp('settings'))
                    break
                case 'closeCurrentPhoneApp':
                    appendLog('closeCurrentPhoneApp', await api.closeCurrentPhoneApp())
                    break
                case 'showToast':
                    appendLog(
                        'showToastNotification',
                        await api.showToastNotification({
                            title: 'SDK',
                            text: 'Toast from jQuery template playground',
                            closeTimeout: 2800,
                        }),
                    )
                    break
                case 'translateText':
                    appendLog(`translateText("${SDK_DEMO_TRANSLATE_KEY}")`, await api.translateText(SDK_DEMO_TRANSLATE_KEY))
                    break
                case 'openTextPrompt':
                    appendLog(
                        'openTextPrompt',
                        await api.openTextPrompt({
                            title: 'SDK',
                            message: 'Enter any text (result below).',
                            placeholder: 'Type here',
                            defaultValue: '',
                        }),
                    )
                    break
                case 'openOptionPicker':
                    appendLog(
                        'openOptionPicker',
                        await api.openOptionPicker({
                            title: 'Pick one',
                            options: [
                                { key: 'a', label: 'Option A' },
                                { key: 'b', label: 'Option B' },
                            ],
                        }),
                    )
                    break
                case 'pickGalleryAll':
                    appendLog('pickGalleryMedia()', await api.pickGalleryMedia())
                    break
                case 'pickGalleryPhotos':
                    appendLog('pickGalleryMedia({ mediaFilter: "photos" })', await api.pickGalleryMedia({ mediaFilter: 'photos' }))
                    break
                case 'pickGif':
                    appendLog('pickGif()', await api.pickGif())
                    break
                case 'startRecorder':
                    appendLog('startRecorder', await api.startRecorder())
                    break
                case 'stopRecorder':
                    appendLog('stopRecorder', await api.stopRecorder())
                    break
                case 'emit': {
                    const rt = window.phoneBridgeRuntime
                    if (!rt || !rt.bridge || typeof rt.bridge.emit !== 'function') {
                        throw new Error('phoneBridgeRuntime missing (bridge.emit unavailable)')
                    }
                    rt.bridge.emit('template:test', { t: Date.now() })
                    appendLog('bridge.emit("template:test")', {
                        ok: true,
                        note: 'Posted to host; no UI unless the phone listens for this event.',
                    })
                    break
                }
                default:
                    appendLog(String(action), { error: 'unknown_sdk_action' })
            }
        } catch (e) {
            appendLog(`${action} (error)`, e && e.message ? e.message : String(e))
        }
    })
})
