// Resolve resource name safely (GetParentResourceName may not exist in iframes)
const RESOURCE = (() => {
    try { return GetParentResourceName() } catch { return 'phone-ping-app' }
})()

async function nuiFetch(endpoint, data = {}) {
    const res = await fetch(`https://${RESOURCE}/${endpoint}`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(data),
    })
    return res.json()
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function timestamp() {
    const d = new Date()
    return [d.getHours(), d.getMinutes(), d.getSeconds()]
        .map(n => String(n).padStart(2, '0')).join(':')
}

function addLog(msg, type = 'info') {
    const log = document.getElementById('ping-log')
    const empty = log.querySelector('.log-empty')
    if (empty) empty.remove()

    const el = document.createElement('div')
    el.className = 'log-entry'
    el.innerHTML =
        `<span class="dot ${type}"></span>` +
        `<span class="log-msg">${msg}</span>` +
        `<span class="log-time">${timestamp()}</span>`
    log.appendChild(el)
    log.scrollTop = log.scrollHeight
}

// ── Incoming ping UI ──────────────────────────────────────────────────────────

function showIncoming(name, id) {
    const initials = String(name || '?')
        .split(' ').map(w => w[0] || '').join('').substring(0, 2).toUpperCase() || '?'

    document.getElementById('incoming-avatar').textContent = initials
    document.getElementById('incoming-name').textContent   = name || 'Player'
    document.getElementById('incoming-sub').textContent    = `ID ${id} · requesting your location`
    document.getElementById('incoming-overlay').classList.add('active')
}

function hideIncoming() {
    document.getElementById('incoming-overlay').classList.remove('active')
}

// ── Pull: check for pending ping from client.lua ──────────────────────────────

let lastPendingSender = null

async function checkPendingPing() {
    try {
        const data = await nuiFetch('GetPendingPing')
        if (data && !data.none) {
            // Only log once per new incoming ping
            if (lastPendingSender !== data.sender) {
                lastPendingSender = data.sender
                addLog(`Incoming ping from ${data.sender || 'Unknown'}`, 'warn')
            }
            showIncoming(data.sender, data.id)
        } else {
            if (lastPendingSender !== null) {
                lastPendingSender = null
                hideIncoming()
            }
        }
    } catch (_) { /* silent — bridge may not be ready yet */ }
}

// ── Button handlers ───────────────────────────────────────────────────────────

document.getElementById('btn-send').addEventListener('click', async () => {
    const input = document.getElementById('ping-input')
    const id    = input.value.trim()
    if (!id) { addLog('Enter a player ID', 'err'); return }

    addLog(`Ping sent to player #${id}`, 'info')
    input.value = ''

    try {
        await nuiFetch('SendPingPlayer', { id: parseInt(id, 10) })
    } catch (_) {
        addLog('Send error — check connection', 'err')
    }
})

document.getElementById('btn-accept').addEventListener('click', async () => {
    hideIncoming()
    lastPendingSender = null
    addLog('Location shared · map blip active (5 min)', 'ok')
    try { await nuiFetch('AcceptPingPlayer') } catch (_) { /* silent */ }
})

document.getElementById('btn-reject').addEventListener('click', async () => {
    hideIncoming()
    lastPendingSender = null
    addLog('Ping declined', 'err')
    try { await nuiFetch('rejectPingPlayer') } catch (_) { /* silent */ }
})

document.getElementById('btn-clear').addEventListener('click', () => {
    document.getElementById('ping-log').innerHTML =
        '<div class="log-empty">No recent activity</div>'
})

// Enter key in input triggers send
document.getElementById('ping-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('btn-send').click()
})

// ── Init & bridge ─────────────────────────────────────────────────────────────

window.addEventListener('load', () => {
    // Initial check after a short delay to let NUI settle
    setTimeout(checkPendingPing, 600)

    // Poll every 6 seconds while the app is open
    setInterval(checkPendingPing, 6000)

    // Set up QSPhoneBridge for theme + app:opened event
    ;(async () => {
        try {
            await (window.__qsBridgeReady || Promise.resolve())
            if (!window.QSPhoneBridge?.create) return

            const runtime = window.QSPhoneBridge.create({
                appId:          'phone_ping_app',
                targetWindow:   window.parent,
                targetOrigin:   '*',
                requestTimeoutMs: 7000,
            })
            window.phoneBridgeApi     = runtime.api
            window.phoneBridgeRuntime = runtime

            // Apply theme on open
            const applyTheme = async () => {
                try {
                    const t = await runtime.api.getThemeMode()
                    document.documentElement.setAttribute(
                        'data-theme', t?.mode === 'dark' ? 'dark' : 'light'
                    )
                } catch (_) { /* silent */ }
            }

            runtime.bridge.onReady(applyTheme)
            runtime.bridge.onEvent((ev) => {
                if (ev === 'app:opened')            { applyTheme(); checkPendingPing() }
                if (ev === 'phone.theme.changed')   { applyTheme() }
            })
        } catch (_) { /* bridge unavailable outside phone */ }
    })()
})
