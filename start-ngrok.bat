@echo off
echo Starting ngrok with permissive settings...
ngrok http 5173 --allow-host-header --inspect=false --log=stdout --log-level=debug --allow-origin="*" --allow-headers="*" --allow-methods="*"
pause 