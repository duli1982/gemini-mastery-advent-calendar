$ErrorActionPreference = 'Stop'
$projectDirectory = Split-Path -Parent $PSScriptRoot
$state = Get-Content -Raw -LiteralPath (Join-Path $projectDirectory 'tmp/phase1-preview-process.json') | ConvertFrom-Json
$previewProcess = Get-Process -Id $state.processId -ErrorAction SilentlyContinue
if (!$previewProcess) { Write-Output 'Preview is already stopped.'; return }
$command = Get-CimInstance Win32_Process -Filter "ProcessId = $($state.processId)"
if ($previewProcess.StartTime.ToUniversalTime().Ticks -ne ([datetime]$state.started).ToUniversalTime().Ticks -or $command.CommandLine -notmatch 'vite[/\\]bin[/\\]vite.js.*preview.*3010') { throw 'Process identity changed. No process was stopped.' }
Stop-Process -Id $previewProcess.Id
Write-Output 'Phase 1 preview stopped.'
