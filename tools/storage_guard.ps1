# Storage guard, runs every 2 hours as the Windows task "StorageGuard-Website".
# Why: on 2026-12-11 drive D: ran full within hours (about 70 worktrees of 2.6 GB each), and 194 python preview
# servers used up the memory. This script removes finished worktrees and warns before the drive is full.
#
# 1. Removes every worktree of this repo whose branch is merged into main, that has no uncommitted tracked
#    or untracked file and whose folder was not written for 2 hours. Unmerged or dirty worktrees are never touched.
# 2. Warns with a Windows message when drive D: has less than 50 GB free, or more than 5 python servers listen.
#    It never stops a process: it only names them.
# Log: D:\Temp\storage-guard.log. Register: tools\storage_guard.ps1 -Register
param([switch]$Register, [switch]$DryRun)

$repo = 'D:\Projects\jakob-christensen-website'
$log = 'D:\Temp\storage-guard.log'
$minFreeGB = 50
$maxServers = 5

if ($Register) {
  $cmd = 'powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "' + $repo + '\tools\storage_guard.ps1"'
  schtasks /Create /F /SC HOURLY /MO 2 /TN 'StorageGuard-Website' /TR $cmd | Out-Null
  Write-Output 'Task StorageGuard-Website registered (every 2 hours).'
  exit 0
}

function Log($text) {
  $line = (Get-Date -Format 'yyyy-MM-dd HH:mm') + '  ' + $text
  try { Add-Content -LiteralPath $log -Value $line -ErrorAction Stop } catch { }
  Write-Output $line
}

function Notify($title, $text) {
  if ($DryRun) { Log ('WOULD WARN: ' + $text); return }
  Add-Type -AssemblyName System.Windows.Forms
  $n = New-Object System.Windows.Forms.NotifyIcon
  $n.Icon = [System.Drawing.SystemIcons]::Warning
  $n.Visible = $true
  $n.ShowBalloonTip(30000, $title, $text, 'Warning')
  Start-Sleep -Seconds 30
  $n.Dispose()
}

# 1. Finished worktrees
$freedBefore = (Get-PSDrive D).Free
$cutoff = (Get-Date).AddHours(-2)
$list = git -C $repo worktree list --porcelain
$entries = @(); $cur = $null
foreach ($l in $list) {
  if ($l -like 'worktree *') { $cur = @{ Path = $l.Substring(9); Branch = $null; Head = $null }; $entries += $cur }
  elseif ($l -like 'branch *') { $cur.Branch = $l.Substring(7) }
  elseif ($l -like 'HEAD *') { $cur.Head = $l.Substring(5) }
}
$removed = 0
foreach ($e in ($entries | Select-Object -Skip 1)) {
  $p = $e.Path -replace '/', '\'
  if (-not (Test-Path -LiteralPath $p)) { continue }
  $ref = if ($e.Branch) { $e.Branch } else { $e.Head }
  git -C $repo merge-base --is-ancestor $ref main 2>$null
  if ($LASTEXITCODE -ne 0) { continue }
  if ((Get-Item -LiteralPath $p).LastWriteTime -gt $cutoff) { continue }
  $dirty = git -C $p status --porcelain 2>$null
  if ($dirty) { continue }
  if ($DryRun) { Log ('WOULD REMOVE ' + $p); continue }
  git -C $repo worktree remove $e.Path 2>$null
  if ($LASTEXITCODE -eq 0) { $removed++; Log ('removed ' + $p) } else { Log ('in use, kept ' + $p) }
}
git -C $repo worktree prune 2>$null
$freeGB = [math]::Round((Get-PSDrive D).Free / 1GB, 1)
$gotGB = [math]::Round(((Get-PSDrive D).Free - $freedBefore) / 1GB, 1)
Log ("worktrees removed: $removed, freed $gotGB GB, D: free $freeGB GB")

# 2. Warnings
$warn = @()
if ($freeGB -lt $minFreeGB) { $warn += "D: has only $freeGB GB free." }
$py = @{}; Get-Process -Name python -ErrorAction SilentlyContinue | ForEach-Object { $py[$_.Id] = 1 }
$ports = @(Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $py.ContainsKey([int]$_.OwningProcess) } |
  Select-Object -ExpandProperty LocalPort -Unique)
if ($ports.Count -gt $maxServers) { $warn += ("$($ports.Count) python servers listen (ports " + ($ports -join ' ') + '). Use the one preview server on port 8790.') }
if ($warn.Count) { Log ('WARNING ' + ($warn -join ' ')); Notify 'Storage guard' ($warn -join ' ') }
