Write-Host "Starting ngrok with permissive settings..." -ForegroundColor Green

# Start ngrok with flags to prevent forbidden errors
& ngrok http 5173 `
    --allow-host-header `
    --inspect=false `
    --log=stdout `
    --log-level=debug `
    --allow-origin="*" `
    --allow-headers="*" `
    --allow-methods="*"

Write-Host "ngrok stopped. Press any key to continue..." -ForegroundColor Yellow
Read-Host 