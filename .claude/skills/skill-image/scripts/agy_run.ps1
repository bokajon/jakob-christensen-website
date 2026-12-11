<#
Run Antigravity CLI (agy) once to paint one image from a prompt file. The fallback painter of paint.ps1 when Codex is out of quota.
  powershell -NoProfile -ExecutionPolicy Bypass -File agy_run.ps1 -Prompt <prompt.md> -OutDir <folder> -Expect <png path> `
     [-Style a.png,b.png] [-Model gemini-4-neon-medium] [-TimeoutSec 900] [-NoWait]
Same contract as kiln's codex_run.ps1: exit 0 = PNG exists (or started with -NoWait, prints "PID <n> LOG <log> ERR <err>"),
2 = ended without PNG, 3 = PNG already exists, 4 = timeout, 5 = no agy found.
No --dangerously-skip-permissions: a per-run settings file allows reading the input images and the out folder,
writing inside the out folder, the image subagent and shell commands (agy needs them to wait for the subagent,
allowed by Jakob 2026-12-11). agy has no image flag, so the input images are named by path in the
prompt and their folders are added with --add-dir.
#>
param(
  [Parameter(Mandatory)][string]$Prompt,
  [Parameter(Mandatory)][string]$OutDir,
  [Parameter(Mandatory)][string]$Expect,
  [string[]]$Style = @(),
  [string]$Model = 'gemini-4-neon-medium',
  [int]$TimeoutSec = 900,
  [switch]$NoWait
)
$ErrorActionPreference = 'Stop'
if (Test-Path -LiteralPath $Expect) { Write-Output "EXISTS $Expect"; exit 3 }
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

$exe = (Get-Command agy.exe -ErrorAction SilentlyContinue).Source
if (-not $exe) { $c = Join-Path $env:LOCALAPPDATA 'agy\bin\agy.exe'; if (Test-Path $c) { $exe = $c } }
if (-not $exe) { Write-Output 'NO-AGY'; exit 5 }

function Fwd($p) { return ([System.IO.Path]::GetFullPath($p)) -replace '\\', '/' }
$out = Fwd $OutDir
$dirs = @($Style | ForEach-Object { Fwd (Split-Path -Parent $_) } | Select-Object -Unique)
$allow = @("read_file($out/**)", "view_file($out/**)", "write_file($out/**)", 'generate_image', 'command(*)', 'invoke_subagent')
foreach ($d in $dirs) { $allow += "read_file($d/**)"; $allow += "view_file($d/**)" }
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$settings = Join-Path $OutDir "agy-settings-$stamp.json"
(@{ permissions = @{ allow = $allow } } | ConvertTo-Json -Depth 4) | Set-Content -LiteralPath $settings -Encoding UTF8

$imgLines = ''
if ($Style.Count -gt 0) {
  $imgLines = "Input images, open each one before you paint, in this order (the text below calls them the first image, the other reference images):`n"
  $i = 1; foreach ($s in $Style) { $imgLines += "$i. $([System.IO.Path]::GetFullPath($s))`n"; $i++ }
  $imgLines += "`n"
}
$text = "Invoke the image-generator subagent with the task below and WAIT for it: this is a non-interactive run that ends with your answer, so do not answer before the subagent reported back and the PNG exists at the path named below. Write no code and no SVG, draw nothing with a script: the PNG must come from the image generator.`n`n" + $imgLines + (Get-Content -LiteralPath $Prompt -Raw)
$full = Join-Path $OutDir "agy-prompt-$stamp.md"
[System.IO.File]::WriteAllText($full, $text, (New-Object System.Text.UTF8Encoding($false)))

$a = @('--mode', 'accept-edits', '--settings', $settings, '--model', $Model, '--print-timeout', "$($TimeoutSec)s")
foreach ($d in $dirs) { $a += @('--add-dir', $d) }
$a += @('-p', "Follow the task in the file $full exactly. Read that file first.")
$log = Join-Path $OutDir "agy-run-$stamp.log"; $err = Join-Path $OutDir "agy-run-$stamp.err"
$t0 = Get-Date
$p = Start-Process -FilePath $exe -ArgumentList ($a | ForEach-Object { if ($_ -match '\s') { '"' + $_ + '"' } else { $_ } }) -WorkingDirectory $OutDir -RedirectStandardOutput $log -RedirectStandardError $err -WindowStyle Hidden -PassThru
Write-Output "PID $($p.Id) LOG $log ERR $err"
if ($NoWait) { exit 0 }
while (-not $p.HasExited) {
  if (((Get-Date) - $t0).TotalSeconds -gt $TimeoutSec) { Write-Output "TIMEOUT after $TimeoutSec s (process left running, PID $($p.Id))"; exit 4 }
  Start-Sleep -Seconds 3
}
$sec = [math]::Round(((Get-Date) - $t0).TotalSeconds, 1)
if (Test-Path -LiteralPath $Expect) { Write-Output "OK $Expect in $sec s (agy exit $($p.ExitCode))"; exit 0 }
Write-Output "NO-PNG after $sec s (agy exit $($p.ExitCode)), see $log and $err"; exit 2
