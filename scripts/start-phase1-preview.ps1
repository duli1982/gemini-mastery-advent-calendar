$ErrorActionPreference = 'Stop'
$projectDirectory = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $projectDirectory
if (Get-NetTCPConnection -LocalPort 3010 -State Listen -ErrorAction SilentlyContinue) { throw 'Port 3010 is already in use. The existing process has been left running.' }
New-Item -ItemType Directory -Force -Path (Join-Path $projectDirectory 'tmp') | Out-Null
$previewProcess = Start-Process -FilePath (Get-Command node.exe).Source -ArgumentList 'node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','3010','--strictPort' -WorkingDirectory $projectDirectory -WindowStyle Hidden -RedirectStandardOutput (Join-Path $projectDirectory 'tmp/phase1-preview.log') -RedirectStandardError (Join-Path $projectDirectory 'tmp/phase1-preview-error.log') -PassThru
@{ processId=$previewProcess.Id; started=$previewProcess.StartTime.ToUniversalTime().ToString('o') } | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $projectDirectory 'tmp/phase1-preview-process.json')
Write-Output "Preview process $($previewProcess.Id) started at http://127.0.0.1:3010/"
