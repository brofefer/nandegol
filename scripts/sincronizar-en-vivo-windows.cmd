@echo off
cd /d "%~dp0.."
"C:\Program Files\nodejs\node.exe" --env-file=.env.local scripts\sincronizar-en-vivo.mjs --ciclos=4 --intervalo=15
