$ErrorActionPreference = 'Stop'
$projectDirectory = Split-Path -Parent $PSScriptRoot
$state = Get-Content -Raw -LiteralPath (Join-Path $projectDirectory 'tmp/advent-review-process.json') | ConvertFrom-Json
$previewProcess = Get-Process -Id $state.processId -ErrorAction SilentlyContinue
if (!$previewProcess) { Write-Output 'Local Advent review is already stopped.'; return }
$command = Get-CimInstance Win32_Process -Filter "ProcessId = $($state.processId)"
if ($previewProcess.StartTime.ToUniversalTime().Ticks -ne ([datetime]$state.started).ToUniversalTime().Ticks -or $command.CommandLine -notmatch 'vite[/\\]bin[/\\]vite.js.*preview.*dist-team-review.*3011') { throw 'Process identity changed. No process was stopped.' }
Stop-Process -Id $previewProcess.Id
Write-Output 'Local Advent review stopped.'
