fx_version 'cerulean'
games { 'gta5' }
lua54 'yes'
shared_script 'config.lua'
client_script 'client.lua'
server_script 'server.lua'
files({ 'html/**' })
dependencies { 'qs-smartphone', 'es_extended' }
escrow_ignore { 'client.lua', 'server.lua' }