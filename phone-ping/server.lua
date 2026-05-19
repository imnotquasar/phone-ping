local Pings = {}
local Core  = nil

if Config.Framework == 'esx' then
    Core = exports['es_extended']:getSharedObject()
elseif Config.Framework == 'qb' then
    local res = GetResourceState('qbx_core'):find('started') and 'qbx_core' or 'qb-core'
    Core = exports[res]:GetCoreObject()
end

local function GetPlayer(src)
    if not Core then return nil end
    if Config.Framework == 'esx' then
        return Core.GetPlayerFromId(src)
    elseif Config.Framework == 'qb' then
        return Core.Functions.GetPlayer(src)
    end
end

local function GetName(player, src)
    if Config.Framework == 'esx' then
        if player.getCharInfo then
            local ok, info = pcall(function() return player.getCharInfo() end)
            if ok and info and info.firstname then
                return info.firstname .. ' ' .. (info.lastname or '')
            end
        end
        if player.get then
            local first = player.get('firstName') or player.get('firstname')
            if first and first ~= '' then
                return first .. ' ' .. (player.get('lastName') or player.get('lastname') or '')
            end
        end
    elseif Config.Framework == 'qb' then
        local ci = player.PlayerData and player.PlayerData.charinfo
        if ci and ci.firstname then
            return ci.firstname .. ' ' .. (ci.lastname or '')
        end
    end
    return GetPlayerName(src)
end

local function CheckPhone(player)
    if Config.Framework == 'esx' then
        local item = player.getInventoryItem('phone')
        return item and item.count > 0
    elseif Config.Framework == 'qb' then
        return player.Functions.GetItemByName('phone') ~= nil
    end
    return true
end

local function Notify(target, text, ntype)
    TriggerClientEvent('phone:notification', target, text, ntype or 'info')
end

-- ─── Net Events ──────────────────────────────────────────────────────────────

RegisterNetEvent('qs-smartphone:server:SendPing', function(id)
    local src = source
    id = tonumber(id)

    if not id or src == id then return end

    local Player = GetPlayer(src)
    local Target = GetPlayer(id)

    if not Target then
        Notify(src, Config.Locale.playerOffline, 'error')
        return
    end

    if not CheckPhone(Target) then
        Notify(src, Config.Locale.playerNoPhone, 'warn')
        return
    end

    local coords = GetEntityCoords(GetPlayerPed(id))
    local sName  = GetName(Player, src)
    local tName  = GetName(Target, id)

    Notify(src, Config.Locale.requestSentTo .. tName, 'info')
    Notify(id,  Config.Locale.requestFrom   .. sName, 'info')

    Pings[id] = { coords = coords, sender = src, senderName = sName }

    TriggerClientEvent('qs-smartphone:ping:client:UiUppers', id, true, sName, src)
end)

RegisterNetEvent('qs-smartphone:server:acceptping', function()
    local src = source

    if not Pings[src] then
        Notify(src, Config.Locale.noPendingPing, 'warn')
        return
    end

    local pName = GetName(GetPlayer(src), src)
    local ping  = Pings[src]

    Notify(ping.sender, pName .. Config.Locale.pingAccepted, 'info')
    TriggerClientEvent('qs-smartphone:client:AcceptPing', src, ping)
    Pings[src] = nil
end)

RegisterNetEvent('qs-smartphone:server:denyping', function()
    local src = source

    if not Pings[src] then
        Notify(src, Config.Locale.noPendingPing, 'warn')
        return
    end

    local pName = GetName(GetPlayer(src), src)

    Notify(Pings[src].sender, pName .. Config.Locale.pingDeclined, 'error')
    Notify(src, Config.Locale.pingDenied, 'warn')
    Pings[src] = nil
end)

RegisterNetEvent('qs-smartphone:server:SendLocation', function(PingData)
    TriggerClientEvent('qs-smartphone:client:SendLocation', PingData.sender, PingData)
end)
