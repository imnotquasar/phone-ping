Config = {}

function DependencyCheck(data)
    for k, v in pairs(data) do
        if GetResourceState(k):find('started') ~= nil then
            return v
        end
    end
    return false
end

local frameworks = {
    ['es_extended'] = 'esx',
    ['qb-core']     = 'qb',
    ['qbx_core']    = 'qb',
}

Config.Framework = DependencyCheck(frameworks) or 'none'

Config.App = {
    id           = 'phone_ping_app',
    label        = 'Ping',
    category     = 'Utilities',
    creator      = 'Quasar Store',
    description  = 'Request and share player locations on the map.',
    age          = '3+',
    appStoreOnly = true,
    sizeMb       = 125,
    extraDescription = {
        {
            header = 'Track Player Locations',
            head   = 'Send ping requests to locate other players on the map',
            image  = 'https://i.ibb.co/84zy1zxH/imagen-2026-05-16-153027052.png',
            footer = 'Get real-time location data from any connected player',
        },
        {
            header = 'Accept or Decline Requests',
            head   = 'Full control over who can see your location',
            image  = 'https://i.ibb.co/Hf94kXTz/imagen-2026-05-16-153038611.png',
            footer = 'Share your location only when you choose to',
        },
    },
}

Config.Locale = {
    playerOffline  = 'Player is not connected',
    playerNoPhone  = 'Player does not have a phone',
    requestSentTo  = 'Request sent to ',
    requestFrom    = 'Ping request from ',
    noPendingPing  = 'You have no pending ping',
    pingAccepted   = ' accepted the ping',
    pingDeclined   = ' declined the ping',
    pingDenied     = 'Ping declined',
    blipLabel      = 'Ping',
    locationHead   = 'Ping',
    locationMsg    = 'Location received on the map',
}
