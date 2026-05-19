local PHONE_RESOURCE = 'qs-smartphone'
local ui             = 'https://cfx-nui-' .. GetCurrentResourceName() .. '/html/'
local CurrentPings   = {}
local PendingPing    = nil

local function registerApp()
    local added, reason = exports[PHONE_RESOURCE]:addCustomApp({
        id           = Config.App.id,
        label        = Config.App.label,
        icon         = ui .. 'icon.webp',
        category     = Config.App.category,
        creator      = Config.App.creator,
        description  = Config.App.description,
        age          = Config.App.age,
        appStoreOnly = Config.App.appStoreOnly,
        sizeMb       = Config.App.sizeMb,
        iframe       = { url = ui .. 'index.html' },
        custom = {
            bridge = {
                allowedOrigins = { 'https://cfx-nui-' .. GetCurrentResourceName() },
            },
        },
        extraDescription = Config.App.extraDescription,
    })
    if not added then
        print(('[phone-ping-app] addCustomApp failed: %s'):format(reason or 'unknown'))
    end
end

-- ─── NUI Callbacks ───────────────────────────────────────────────────────────

RegisterNUICallback('SendPingPlayer', function(data, cb)
    TriggerServerEvent('qs-smartphone:server:SendPing', tonumber(data.id))
    cb({ ok = true })
end)

RegisterNUICallback('AcceptPingPlayer', function(_, cb)
    TriggerServerEvent('qs-smartphone:server:acceptping')
    PendingPing = nil
    cb({ ok = true })
end)

RegisterNUICallback('rejectPingPlayer', function(_, cb)
    TriggerServerEvent('qs-smartphone:server:denyping')
    PendingPing = nil
    cb({ ok = true })
end)

RegisterNUICallback('GetPendingPing', function(_, cb)
    cb(PendingPing or { none = true })
end)

-- ─── Net Events ──────────────────────────────────────────────────────────────

RegisterNetEvent('qs-smartphone:client:AcceptPing', function(PingData)
    TriggerServerEvent('qs-smartphone:server:SendLocation', PingData)
end)

RegisterNetEvent('qs-smartphone:client:SendLocation', function(PingData)
    TriggerServerEvent('qs-smartphone:server:AddNotifies', {
        head = Config.Locale.locationHead,
        msg  = Config.Locale.locationMsg,
        app  = 'ping',
    })

    if CurrentPings[PingData.sender] then
        RemoveBlip(CurrentPings[PingData.sender])
    end

    local blip = AddBlipForCoord(PingData.coords.x, PingData.coords.y, PingData.coords.z)
    SetBlipSprite(blip, 280)
    SetBlipDisplay(blip, 4)
    SetBlipScale(blip, 1.1)
    SetBlipAsShortRange(blip, false)
    SetBlipColour(blip, 3)
    BeginTextCommandSetBlipName('STRING')
    AddTextComponentSubstringPlayerName(Config.Locale.blipLabel)
    EndTextCommandSetBlipName(blip)
    CurrentPings[PingData.sender] = blip

    SetTimeout(5 * 60 * 1000, function()
        if CurrentPings[PingData.sender] then
            RemoveBlip(CurrentPings[PingData.sender])
            CurrentPings[PingData.sender] = nil
        end
    end)
end)

RegisterNetEvent('qs-smartphone:ping:client:UiUppers', function(toggle, senderName, senderId)
    if toggle then
        PendingPing = { sender = senderName, id = senderId }
    else
        PendingPing = nil
    end
end)

-- ─── Register on start ───────────────────────────────────────────────────────

CreateThread(function()
    while GetResourceState(PHONE_RESOURCE) ~= 'started' do
        Wait(500)
    end
    registerApp()
end)

AddEventHandler('onResourceStart', function(resourceName)
    if resourceName == PHONE_RESOURCE then
        registerApp()
    end
end)
