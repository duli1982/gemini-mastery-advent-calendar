$ErrorActionPreference = 'Stop'
$projectDirectory = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $projectDirectory
if (Get-NetTCPConnection -LocalPort 3011 -State Listen -ErrorAction SilentlyContinue) { throw 'Port 3011 is already in use. The existing process has been left running.' }
if (!(Test-Path -LiteralPath (Join-Path $projectDirectory 'dist-team-review/index.html'))) { throw 'Run npm run build:team-review first.' }
New-Item -ItemType Directory -Force -Path (Join-Path $projectDirectory 'tmp') | Out-Null
$previewProcess = Start-Process -FilePath (Get-Command node.exe).Source -ArgumentList 'node_modules/vite/bin/vite.js','preview','--outDir','dist-team-review','--host','127.0.0.1','--port','3011','--strictPort' -WorkingDirectory $projectDirectory -WindowStyle Hidden -RedirectStandardOutput (Join-Path $projectDirectory 'tmp/advent-review.log') -RedirectStandardError (Join-Path $projectDirectory 'tmp/advent-review-error.log') -PassThru
@{ processId=$previewProcess.Id; started=$previewProcess.StartTime.ToUniversalTime().ToString('o') } | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $projectDirectory 'tmp/advent-review-process.json')
Write-Output "Local all-open review started at http://127.0.0.1:3011/?view=advent&edition=2027"
