<#
Paint a list of skill images unattended through both painter slots of paint.ps1 (one Codex call and one Antigravity
call at the same time), then copy every new variant to public/skills/<name>/ and write one report. Plans, the
Checked section and layout templates must be ready (steps 2 to 4 of SKILL.md, template blind check included):
this script only paints. Blind checks, comparison and placement run afterwards, collected, from the report.

  powershell -NoProfile -ExecutionPolicy Bypass -File queue.ps1 -Names fresh,lanes [-Check] [-Variants K]

Per skill W = <worktree>\temp\skill-image\<name>: plan_A.md (and plan_B.md) paints images A (and B), else plan.md
paints the single image. Each image needs its layout template (layout[_A].png or the highest layout[_A]_vN.png).
Each image gets its next round: round 1 needs nothing more, round 2 or 3 needs W\correction_[A_]rR.md of the
round R before it (step 6), else the image is skipped. All budget limits stay in paint.ps1.
A variant whose painter hit its quota, or that came back in the wrong size (paint.ps1 marks it badsize, it is never
copied), is painted again with the other painter. Antigravity cannot paint a 3:1 canvas (paint.ps1 exit 15), so 3:1
images go to Codex only and the Antigravity slot stays free for canvases it can paint. A slot held by another session
is waited for. When both painters are out of quota the queue stops and the report names the command to resume.
-Check: dry run, prints what each image would get (paint.ps1 -Check) and paints nothing.
Report: W of each skill keeps its files, the summary goes to temp\skill-image\_queue\queue-<stamp>.md.
Exit: 0 done (also when single images failed, see report), 2 nothing to paint, 14 stopped with both painters out.
#>
param(
  [Parameter(Mandatory)][string[]]$Names,
  [switch]$Check,
  [int]$Variants = 0,
  [string]$CopyTo = '',
  [int]$PollSec = 20,
  [int]$JobTimeoutMin = 25
)
$ErrorActionPreference = 'Stop'
$Root = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..\..')).Path
$Paint = Join-Path $PSScriptRoot 'paint.ps1'
if (-not $CopyTo) { $CopyTo = Join-Path $Root 'public\skills' }
$Names = @($Names | ForEach-Object { $_ -split ',' } | ForEach-Object { $_.Trim() } | Where-Object { $_ })
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$QDir = Join-Path $Root 'temp\skill-image\_queue'
New-Item -ItemType Directory -Force -Path $QDir | Out-Null
$ReportFile = Join-Path $QDir "queue-$stamp.md"

function Log($m) { Write-Output ("[{0}] {1}" -f (Get-Date -Format 'HH:mm:ss'), $m) }
function Run-Paint([string[]]$a) {
  # output into files, not a pipe: the painter processes inherit the handles and a pipe would stay open until they end
  $o = Join-Path $QDir "call-$stamp.out"; $e = Join-Path $QDir "call-$stamp.err"
  $args2 = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', $Paint) + $a | ForEach-Object { if ($_ -match '\s') { '"' + $_ + '"' } else { $_ } }
  $p = Start-Process -FilePath 'powershell.exe' -ArgumentList $args2 -RedirectStandardOutput $o -RedirectStandardError $e -WindowStyle Hidden -PassThru
  $null = $p.Handle
  $p.WaitForExit()
  $out = ((Get-Content -LiteralPath $o -Raw -ErrorAction SilentlyContinue) + (Get-Content -LiteralPath $e -Raw -ErrorAction SilentlyContinue))
  return @{ code = $p.ExitCode; out = ([string]$out).Trim() }
}
function Is-Out($painter) {
  $f = if ($painter -eq 'codex') { 'D:\Temp\skill-image-codex-quota.json' } else { 'D:\Temp\skill-image-agy-quota.json' }
  if (-not (Test-Path -LiteralPath $f)) { return $false }
  try { $q = Get-Content -LiteralPath $f -Raw | ConvertFrom-Json; return (((Get-Date) - [datetime]$q.at).TotalHours -lt 5) } catch { return $false }
}
function Find-Template($w, $img) {
  $base = if ($img -eq 'main') { 'layout' } else { "layout_$img" }
  $best = Join-Path $w "$base.png"; $bestN = 0
  foreach ($f in (Get-ChildItem -LiteralPath $w -Filter "${base}_v*.png" -ErrorAction SilentlyContinue)) {
    if ($f.Name -match ('^' + [regex]::Escape($base) + '_v(\d+)\.png$') -and [int]$Matches[1] -gt $bestN) { $bestN = [int]$Matches[1]; $best = $f.FullName }
  }
  return $best
}
function Proc-Alive($p) {
  $x = Get-Process -Id $p.pid -ErrorAction SilentlyContinue
  if (-not $x) { return $false }
  try { return ([math]::Abs($x.StartTime.ToFileTimeUtc() - [int64]$p.start) -lt 30000000) } catch { return $true }
}

# ---- build the jobs: one per image
$jobs = New-Object System.Collections.ArrayList
$results = New-Object System.Collections.ArrayList
function Note($job, $result, $files) {
  [void]$results.Add([pscustomobject]@{ name = $job.name; image = $job.image; round = $job.round; painter = $job.painter; result = $result; files = $files })
}
foreach ($n in $Names) {
  $w = Join-Path $Root "temp\skill-image\$n"
  $imgs = @()
  if (Test-Path -LiteralPath (Join-Path $w 'plan_A.md')) { $imgs += 'A'; if (Test-Path -LiteralPath (Join-Path $w 'plan_B.md')) { $imgs += 'B' } }
  elseif (Test-Path -LiteralPath (Join-Path $w 'plan.md')) { $imgs += 'main' }
  if ($imgs.Count -eq 0) { Note ([pscustomobject]@{ name = $n; image = '-'; round = 0; painter = '' }) 'skipped: no plan.md or plan_A.md' @(); continue }
  foreach ($i in $imgs) {
    $pre = if ($i -eq 'main') { '' } else { "${i}_" }
    $job = [pscustomobject]@{ name = $n; image = $i; pre = $pre; w = $w; round = 0; correction = ''; painter = ''; tried = @(); cannot = @(); procs = @(); tags = @(); t0 = $null; why = '' }
    if (-not (Test-Path -LiteralPath (Find-Template $w $i))) { Note $job 'skipped: no layout template' @(); continue }
    $st = Run-Paint @('-Name', $n, '-Image', $i, '-Status')
    if ($st.out -match 'CLOSED, winner') { Note $job 'skipped: image closed' @(); continue }
    if ($st.out -notmatch 'rounds started (\d+) of') { Note $job "skipped: status unreadable: $($st.out)" @(); continue }
    $done = [int]$Matches[1]
    if ($st.out -match '(?m)^\s+round \d+ v\d+ started ') { Note $job 'skipped: a run of this image is still painting' @(); continue }
    $job.round = $done + 1
    if ($job.round -gt 3) { Note $job 'skipped: 3 rounds used, show Jakob the best variant' @(); continue }
    if ($job.round -gt 1) {
      $c = Join-Path $w "correction_${pre}r$done.md"
      if (-not (Test-Path -LiteralPath $c)) { Note $job "skipped: round $done painted, waiting for its blind check and correction_${pre}r$done.md" @(); continue }
      $job.correction = $c
    }
    [void]$jobs.Add($job)
  }
}
function Paint-Args($job, $painter) {
  $a = @('-Name', $job.name, '-Image', $job.image, '-Round', "$($job.round)", '-Painter', $painter)
  if ($Variants -gt 0) { $a += @('-Variants', "$Variants") }
  if ($job.correction) { $a += @('-Correction', $job.correction) }
  return $a
}

function Write-Report($stopNote) {
  $L = @("# skill-image queue $stamp", '', "Skills: $($Names -join ', ')", '')
  if ($stopNote) { $L += "STOPPED: $stopNote"; $L += '' }
  $L += '| Skill | Image | Round | Painter | Result | Files on the page folder |'
  $L += '|---|---|---|---|---|---|'
  foreach ($r in $results) { $L += "| $($r.name) | $($r.image) | $($r.round) | $($r.painter) | $($r.result) | $(@($r.files) -join ', ') |" }
  $L += ''
  $L += 'Next, collected for all images above: one fresh Sonnet blind checker per image (step 5), compare and correct (step 6), place the faultless ones (step 8), then checks, merge and deploy once with node tools/finish.mjs.'
  [System.IO.File]::WriteAllText($ReportFile, ($L -join "`n") + "`n", (New-Object System.Text.UTF8Encoding($false)))
  Log "report: $ReportFile"
}

if ($jobs.Count -eq 0) { Write-Report 'nothing to paint'; $results | ForEach-Object { Log "$($_.name) $($_.image): $($_.result)" }; exit 2 }

if ($Check) {
  # the first two images start at the same time, one per slot: show them that way
  $free = @('codex', 'antigravity' | Where-Object { -not (Is-Out $_) }); if ($free.Count -eq 0) { $free = @('codex') }
  $k = 0
  foreach ($j in $jobs) {
    $p = $free[$k % $free.Count]; $k++
    $a = (Paint-Args $j $p) + '-Check'
    $r = Run-Paint $a
    if ($r.code -eq 15) { Log "$($j.name) image $($j.image): $p cannot paint its canvas, shown with codex"; $r = Run-Paint ((Paint-Args $j 'codex') + '-Check') }
    Log "$($j.name) image $($j.image) round $($j.round): exit $($r.code) $($r.out -replace "`r?`n", ' / ')"
  }
  foreach ($r in $results) { Log "$($r.name) $($r.image): $($r.result)" }
  Log "dry run: $($jobs.Count) image(s) would be painted through slots codex and antigravity, nothing started."
  exit 0
}

# ---- dispatch loop
$pending = New-Object System.Collections.ArrayList; foreach ($j in $jobs) { [void]$pending.Add($j) }
$running = @{}
$stop = ''
Log "queue: $($pending.Count) image(s): $(($pending | ForEach-Object { "$($_.name)/$($_.image) r$($_.round)" }) -join ', ')"
while ($pending.Count -gt 0 -or $running.Count -gt 0) {
  # finished or timed out runs
  foreach ($p in @($running.Keys)) {
    $j = $running[$p]
    $pngs = @($j.tags | ForEach-Object { Join-Path (Join-Path $j.w $_) "$_.png" })
    $allPng = (@($pngs | Where-Object { -not (Test-Path -LiteralPath $_) }).Count -eq 0)
    $alive = @($j.procs | Where-Object { Proc-Alive $_ })
    $late = ((Get-Date) - $j.t0).TotalMinutes -gt $JobTimeoutMin
    if (-not $allPng -and $alive.Count -gt 0 -and -not $late) { continue }
    if ($late -and $alive.Count -gt 0) {
      Log "$($j.name)/$($j.image): over $JobTimeoutMin min, stopping the $p processes this queue started ($(($alive | ForEach-Object { $_.pid }) -join ','))"
      foreach ($x in $alive) { Stop-Process -Id $x.pid -Force -ErrorAction SilentlyContinue }
      Start-Sleep -Seconds 3
    }
    $running.Remove($p)
    $st = Run-Paint @('-Name', $j.name, '-Image', $j.image, '-Status')
    $copied = @(); $quota = $false; $bad = $false; $failed = @()
    foreach ($t in $j.tags) {
      $src = Join-Path (Join-Path $j.w $t) "$t.png"
      $v = if ($t -match '_v(\d+)$') { $Matches[1] } else { '0' }
      if ($st.out -match "(?m)^\s+round $($j.round) v$v badsize ") { $bad = $true; $failed += "$t (wrong size, marked badsize, not copied)" }
      elseif (Test-Path -LiteralPath $src) {
        $dstDir = Join-Path $CopyTo $j.name; New-Item -ItemType Directory -Force -Path $dstDir | Out-Null
        $dst = Join-Path $dstDir "workflow_$t.png"
        if (Test-Path -LiteralPath $dst) { $failed += "$t (target exists, not copied)" } else { Copy-Item -LiteralPath $src -Destination $dst; $copied += "workflow_$t.png" }
      } elseif ($st.out -match "(?m)^\s+round $($j.round) v$v quota ") { $quota = $true }
      else { $failed += "$t (no PNG, log in $(Join-Path $j.w $t))" }
    }
    if ($copied.Count -gt 0) { Log "$($j.name)/$($j.image) r$($j.round) by ${p}: $($copied -join ', ')" }
    if ($bad -and -not $quota) {
      Log "$($j.name)/$($j.image): $p painted the wrong size, the variant goes back into the queue for the other painter"
      $j.cannot = @($j.cannot) + $p; $quota = $true
    }
    if ($quota) {
      Log "$($j.name)/$($j.image): $p hit its quota or painted the wrong size, the variant goes back into the queue for the other painter"
      $j.tried = @($j.tried) + $p; $j.tags = @(); $j.procs = @()
      [void]$pending.Insert(0, $j)
      if ($copied.Count -gt 0) { Note $j "painted by $p (rest went back for quota)" $copied }
    } else {
      $res = if ($failed.Count -eq 0) { "painted by $p" } else { "painted by ${p}, failed: $($failed -join '; ')" }
      Note $j $res $copied
    }
  }
  # start new runs on free slots
  $outBoth = (Is-Out 'codex') -and (Is-Out 'antigravity')
  if (-not $outBoth -and $running.Count -eq 0 -and $pending.Count -gt 0 -and (Is-Out 'codex')) {
    # only Antigravity is left: stop when it cannot paint any pending image
    if (@($pending | Where-Object { @($_.cannot) -notcontains 'antigravity' }).Count -eq 0) { $outBoth = $true }
  }
  if ($outBoth -and $pending.Count -gt 0) {
    $stop = "No painter left for the pending images (out of quota, or Antigravity cannot paint their canvas). Resume later with the same command: powershell -NoProfile -ExecutionPolicy Bypass -File $PSCommandPath -Names $(($pending | ForEach-Object { $_.name } | Select-Object -Unique) -join ',')"
    foreach ($j in $pending) { Note $j 'not painted: both painters out of quota' @() }
    $pending.Clear()
  }
  foreach ($p in 'codex', 'antigravity') {
    if ($running.ContainsKey($p) -or $pending.Count -eq 0 -or (Is-Out $p)) { continue }
    $j = $null
    foreach ($c in $pending) { if (@($c.tried) -notcontains $p -and @($c.cannot) -notcontains $p) { $j = $c; break } }
    if (-not $j) { foreach ($c in $pending) { if (@($c.cannot) -notcontains $p) { $j = $c; break } } }
    if (-not $j) { continue }
    $r = Run-Paint (Paint-Args $j $p)
    if ($r.code -eq 0) {
      $j.painter = $p; $j.t0 = Get-Date; $j.tags = @(); $j.procs = @()
      foreach ($m in [regex]::Matches($r.out, 'started (\S+) with \S+ PID (\d+)')) {
        $j.tags += $m.Groups[1].Value
        $x = Get-Process -Id ([int]$m.Groups[2].Value) -ErrorAction SilentlyContinue
        $j.procs += @{ pid = [int]$m.Groups[2].Value; start = $(if ($x) { $x.StartTime.ToFileTimeUtc() } else { 0 }) }
      }
      $pending.Remove($j); $running[$p] = $j
      Log "$($j.name)/$($j.image) r$($j.round) started with ${p}: $($j.tags -join ', ')"
    } elseif ($r.code -eq 11) {
      Log "slot $p held by another session, waiting"
    } elseif ($r.code -eq 15) {
      $j.cannot = @($j.cannot) + $p
      Log "$($j.name)/$($j.image): $p cannot paint its canvas, it waits for the other painter"
      if (@('codex', 'antigravity' | Where-Object { @($j.cannot) -notcontains $_ }).Count -eq 0) {
        $pending.Remove($j); Note $j 'not painted: no painter can paint its canvas' @()
      }
    } elseif ($r.code -eq 14) {
      Log "both painters out of quota"
    } else {
      $pending.Remove($j); $j.painter = $p
      Note $j "refused by paint.ps1 (exit $($r.code)): $($r.out -replace "`r?`n", ' ')" @()
      Log "$($j.name)/$($j.image): refused (exit $($r.code)) $($r.out -replace "`r?`n", ' ')"
    }
  }
  if ($pending.Count -eq 0 -and $running.Count -eq 0) { break }
  Start-Sleep -Seconds $PollSec
}
Write-Report $stop
foreach ($r in $results) { Log "$($r.name) $($r.image) r$($r.round): $($r.result) $(@($r.files) -join ', ')" }
if ($stop) { Log "STOPPED: $stop"; exit 14 }
exit 0
