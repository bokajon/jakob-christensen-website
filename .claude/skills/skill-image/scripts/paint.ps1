<#
Paint one round of one skill image through the kiln runner, inside a hard budget. The only way step 4 of the skill-image
skill starts Codex. Never call codex_run.ps1 directly.

  powershell -NoProfile -ExecutionPolicy Bypass -File paint.ps1 -Name <skill> [-Image A|B|main] -Round <1-3> [-Variants <n>]
      [-Correction <file>] [-Check]
  paint.ps1 -Name <skill> [-Image A] -Status            show the ledger and what is left, paint nothing
  paint.ps1 -Name <skill> [-Image A] -Close [-Winner <file name>]   mark the image done (committed winner or stopped)
  paint.ps1 -Name <skill> [-Image A] -Reopen -Reason "<text>"      reopen a closed image (its winner was wrong): the reason goes into
                                                                    budget.json, rounds and runs used stay counted, the next round is painted
  paint.ps1 -Name <skill> [-Image A] -Round 4 -ExtraRound -Reason "<Jakob's words and date>" -Correction <file>
                                                                    one extra round of exactly 1 variant after round 3, only with Jakob's
                                                                    explicit yes in chat; allowed once per image, the reason goes into budget.json

Files under W = <worktree>\temp\skill-image\<name> (image main has no prefix, A and B have "A_" or "B_"):
  plan.md | plan_A.md          the plan (sections Canvas, Composition, Nodes, Arrows, Decisions, Return paths, Labels go into the prompt)
  layout.png | layout_A.png    the layout template (from layout.py), when present it is the FIRST input image
                               (a fixed template is layout_v2.png, layout_A_v2.png ...: the highest N wins)
  prompt_rR_vM.md              written by this script from style-prompt.md, the plan and -Correction
  rR_vM\rR_vM.png              what Codex paints (A_rR_vM when the image is A)
  budget.json                  the ledger of this skill, one entry per image

Limits (refused with exit 10, nothing started):
  - at most 3 rounds per image, rounds in order
  - round 1 at most 3 variants, rounds 2 and 3 at most 2 each, at most 7 runs per image in total;
    default without -Variants: 1 when a layout template exists (variants of a template are identical in content), else 3 in round 1 and 2 later
  - an image closed with a winner is never painted again
  - one slot per painter (Codex and Antigravity have separate quotas): lock files D:\Temp\skill-image-paint-codex.lock
    and D:\Temp\skill-image-paint-antigravity.lock (PIDs and start time), so one Codex call and one Antigravity call
    paint at the same time; a lock whose processes are all gone is taken over, a live one refuses (exit 11). The old
    single lock D:\Temp\skill-image-paint.lock of older copies of this script still blocks the slot of the painter
    its live processes belong to.
A run that ended without a PNG because the painter refused for quota (usage limit) is marked "quota" and does not count.
Painter (-Painter auto|codex|antigravity, default auto): auto takes the first painter, Codex before Antigravity, that
is not out of quota and whose slot is free. A painter is out for 5 hours after one of its runs was marked "quota"
(markers D:\Temp\skill-image-codex-quota.json and D:\Temp\skill-image-agy-quota.json) or after -CodexOut / -AgyOut.
A quota run is repainted with the same call: its variant number is free again and auto picks the other painter.
-Status names both slots and the painter auto would pick. queue.ps1 paints a list of skills through both slots.
A PNG whose size is not the plan's Canvas (at most 1 % off) is marked "badsize": not counted, never copied, the file
stays and the next run gets a new variant number. Antigravity is never used for a canvas outside its aspect ratios
(1:1, 2:3, 3:2, 3:4, 4:3, 9:16, 16:9), so a 3:1 image always goes to Codex. No painted image is ever scaled or cropped.
Exit: 0 started, 10 budget refusal, 11 slot held, 12 input missing, 13 runner failed to start, 14 both painters out
(for this canvas), 15 the painter cannot paint this canvas.
#>
param(
  [Parameter(Mandatory)][string]$Name,
  [string]$Image = 'main',
  [int]$Round = 0,
  [int]$Variants = 0,
  [string]$Correction = '',
  [switch]$Check,
  [switch]$Status,
  [switch]$Close,
  [switch]$Reopen,
  [string]$Reason = '',
  [switch]$ExtraRound,
  [string]$Winner = '',
  [string]$LockDir = 'D:\Temp',
  [string]$LegacyLock = 'D:\Temp\skill-image-paint.lock',
  [ValidateSet('auto', 'codex', 'antigravity')][string]$Painter = 'auto',
  [switch]$CodexOut,
  [switch]$AgyOut,
  [string]$QuotaPath = 'D:\Temp\skill-image-codex-quota.json',
  [string]$AgyQuotaPath = 'D:\Temp\skill-image-agy-quota.json',
  [int]$QuotaHours = 5
)
$ErrorActionPreference = 'Stop'
$Root = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..\..')).Path
$W = Join-Path $Root "temp\skill-image\$Name"
function Find-Template {
  # newest template: layout[_A]_vN.png with the highest N, else layout[_A].png (a fixed template gets a new name, never overwrites)
  $base = if ($Image -eq 'main') { 'layout' } else { "layout_$Image" }
  $best = Join-Path $W "$base.png"; $bestN = 0
  foreach ($f in (Get-ChildItem -LiteralPath $W -Filter "${base}_v*.png" -ErrorAction SilentlyContinue)) {
    if ($f.Name -match ('^' + [regex]::Escape($base) + '_v(\d+)\.png$') -and [int]$Matches[1] -gt $bestN) { $bestN = [int]$Matches[1]; $best = $f.FullName }
  }
  return $best
}
$CodexRunner = 'C:\Users\fhs30332\.claude\skills\kiln\scripts\codex_run.ps1'
$AgyRunner = Join-Path $PSScriptRoot 'agy_run.ps1'
$Ledger = Join-Path $W 'budget.json'
$MaxRounds = 3; $MaxRuns = 7
$pre = if ($Image -eq 'main') { '' } else { "${Image}_" }

function Refuse($code, $msg) { Write-Output "REFUSED: $msg"; exit $code }

function Test-Alive($e) {
  $p = Get-Process -Id $e.pid -ErrorAction SilentlyContinue
  if (-not $p) { return $false }
  try { return ([math]::Abs($p.StartTime.ToFileTimeUtc() - [int64]$e.start) -lt 30000000) } catch { return $true }
}
function Slot-Path($painter) { return (Join-Path $LockDir "skill-image-paint-$painter.lock") }
function Read-Lock($path) {
  if (-not (Test-Path -LiteralPath $path)) { return $null }
  try { return (Get-Content -LiteralPath $path -Raw | ConvertFrom-Json) } catch { return $null }
}
function Lock-Alive($l) { foreach ($e in @($l.procs)) { if (Test-Alive $e) { return $true } } return $false }
function Proc-Painter($e) {
  # a live process of the old single lock: agy is Antigravity, everything else Codex
  $p = Get-Process -Id $e.pid -ErrorAction SilentlyContinue
  if ($p -and $p.ProcessName -match '^agy') { return 'antigravity' } else { return 'codex' }
}
function Slot-Holder($painter) {
  # the live lock that blocks this painter's slot, or $null when the slot is free
  $l = Read-Lock (Slot-Path $painter)
  if ($l -and $l.procs -and (Lock-Alive $l)) { return $l }
  $old = Read-Lock $LegacyLock
  if ($old -and $old.procs) {
    foreach ($e in @($old.procs)) { if ((Test-Alive $e) -and (Proc-Painter $e) -eq $painter) { return $old } }
  }
  return $null
}
function Holder-Text($l) { return "skill $($l.name), image $($l.image), round $($l.round), since $($l.started)" }
function Write-Lock($path, $painter, $procs) {
  $obj = [ordered]@{ name = $Name; image = $Image; round = $Round; painter = $painter; started = (Get-Date).ToString('o'); procs = @($procs) }
  ($obj | ConvertTo-Json -Depth 5) | Set-Content -LiteralPath $path -Encoding UTF8
}
function Self-Proc { $p = Get-Process -Id $PID; return @{ pid = $PID; start = $p.StartTime.ToFileTimeUtc() } }

function Load-Ledger {
  if (Test-Path -LiteralPath $Ledger) { return (Get-Content -LiteralPath $Ledger -Raw | ConvertFrom-Json) }
  return ([pscustomobject]@{ name = $Name; images = ([pscustomobject]@{}) })
}
function Get-Img($led) {
  if (-not ($led.images.PSObject.Properties.Name -contains $Image)) {
    $led.images | Add-Member -NotePropertyName $Image -NotePropertyValue ([pscustomobject]@{ closed = $false; winner = ''; runs = @() })
  }
  return $led.images.$Image
}
function Save-Ledger($led) { ($led | ConvertTo-Json -Depth 8) | Set-Content -LiteralPath $Ledger -Encoding UTF8 }

function Get-Canvas {
  # the canvas of this image from its plan ("2172 x 724" in section Canvas), default 2172 x 724
  $pf = Join-Path $W $(if ($Image -eq 'main') { 'plan.md' } else { "plan_$Image.md" })
  if (Test-Path -LiteralPath $pf) {
    $t = Get-Content -LiteralPath $pf -Raw
    if ($t -match '(?ms)^##\s+Canvas\s*$(.*?)(^##\s|\z)' -and $Matches[1] -match '(\d{3,5})\s*x\s*(\d{3,5})') { return @([int]$Matches[1], [int]$Matches[2]) }
  }
  return @(2172, 724)
}
function Png-Size($path) {
  # width and height from the PNG header (bytes 16-23, big endian), $null when unreadable
  try {
    $fs = [System.IO.File]::Open($path, 'Open', 'Read', 'ReadWrite'); $b = New-Object byte[] 24
    $n = $fs.Read($b, 0, 24); $fs.Close()
    if ($n -lt 24 -or $b[1] -ne 0x50 -or $b[2] -ne 0x4E -or $b[3] -ne 0x47) { return $null }
    $wd = ([int]$b[16] -shl 24) -bor ([int]$b[17] -shl 16) -bor ([int]$b[18] -shl 8) -bor [int]$b[19]
    $ht = ([int]$b[20] -shl 24) -bor ([int]$b[21] -shl 16) -bor ([int]$b[22] -shl 8) -bor [int]$b[23]
    return @($wd, $ht)
  } catch { return $null }
}
function Size-Ok($size, $canvas) {
  # the painted size must be the planned canvas: at most 1 % off in width and height (Codex paints 2172 x 724, once 2171)
  if (-not $size) { return $false }
  return ([math]::Abs($size[0] - $canvas[0]) -le [math]::Ceiling($canvas[0] * 0.01) -and [math]::Abs($size[1] - $canvas[1]) -le [math]::Ceiling($canvas[1] * 0.01))
}
# aspect ratios the Antigravity image tool can paint (its AspectRatio enum, asked 2026-12-11), no width or height parameter
$AgyRatios = @(1.0, (2 / 3), (3 / 2), (3 / 4), (4 / 3), (9 / 16), (16 / 9))
function Agy-Can($canvas) { $q = $canvas[0] / $canvas[1]; foreach ($x in $AgyRatios) { if ([math]::Abs($q - $x) / $x -lt 0.01) { return $true } } return $false }
$Canvas = Get-Canvas

function Sync-Runs($img) {
  foreach ($r in @($img.runs)) {
    if ($r.state -ne 'started') { continue }
    $alive = $false
    if ($r.pid) { $p = Get-Process -Id $r.pid -ErrorAction SilentlyContinue; if ($p) { $alive = $true } }
    if (Test-Path -LiteralPath $r.png) {
      $sz = Png-Size $r.png
      if (-not $sz -and $alive) { continue }
      if (Size-Ok $sz $Canvas) { $r.state = 'done'; continue }
      # wrong size: marked badsize, not counted, never copied to a page; the file stays where it is
      $r.state = 'badsize'
      $got = if ($sz) { "$($sz[0]) x $($sz[1])" } else { 'unreadable' }
      $r | Add-Member -NotePropertyName size -NotePropertyValue "$got, planned $($Canvas[0]) x $($Canvas[1])" -Force
      continue
    }
    if ($alive) { continue }
    $dir = Split-Path -Parent $r.png
    $txt = ''
    $isAgy = ($r.PSObject.Properties.Name -contains 'painter') -and $r.painter -eq 'antigravity'
    $filter = if ($isAgy) { 'agy-run-*' } else { 'codex-run-*' }
    foreach ($f in (Get-ChildItem -LiteralPath $dir -Filter $filter -ErrorAction SilentlyContinue)) { $txt += (Get-Content -LiteralPath $f.FullName -Raw -ErrorAction SilentlyContinue) }
    if ($txt -match '(?i)usage limit|hit your .*limit|quota|rate.?limit|try again at|resource.?exhausted') {
      $r.state = 'quota'
      if ($isAgy) { Set-Out $AgyQuotaPath "run $($r.png)" } else { Set-Out $QuotaPath "run $($r.png)" }
    } else { $r.state = 'nopng' }
  }
}
function Set-Out($path, $why) {
  $o = [ordered]@{ at = (Get-Date).ToString('o'); why = $why }
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $path) | Out-Null
  ($o | ConvertTo-Json) | Set-Content -LiteralPath $path -Encoding UTF8
}
function Is-Out($path) {
  if (-not (Test-Path -LiteralPath $path)) { return $false }
  try { $q = Get-Content -LiteralPath $path -Raw | ConvertFrom-Json; return (((Get-Date) - [datetime]$q.at).TotalHours -lt $QuotaHours) } catch { return $false }
}
function Painter-Out($p) { if ($p -eq 'codex') { return (Is-Out $QuotaPath) } else { return (Is-Out $AgyQuotaPath) } }
function Pick-Painter {
  # explicit painter wins; auto: first painter not out of quota with a free slot, else the first not out (its slot refuses later)
  if ($Painter -ne 'auto') { return $Painter }
  $ok = @('codex', 'antigravity' | Where-Object { -not (Painter-Out $_) -and ($_ -ne 'antigravity' -or (Agy-Can $Canvas)) })
  if ($ok.Count -eq 0) { return '' }
  foreach ($p in $ok) { if (-not (Slot-Holder $p)) { return $p } }
  return $ok[0]
}
function Counted($img) { return @(@($img.runs) | Where-Object { $_.state -ne 'quota' -and $_.state -ne 'badsize' }) }
function Cap($round) { if ($round -eq 1) { return 3 } else { return 2 } }
function Remaining-Text($img) {
  $used = (Counted $img).Count
  $maxR = 0; foreach ($r in (Counted $img)) { if ($r.round -gt $maxR) { $maxR = $r.round } }
  return "image $Image of ${Name}: rounds started $maxR of $MaxRounds, runs used $used of $MaxRuns, runs left $($MaxRuns - $used), rounds left $($MaxRounds - $maxR)"
}

if (-not (Test-Path -LiteralPath $W)) { New-Item -ItemType Directory -Force -Path $W | Out-Null }
$led = Load-Ledger
$img = Get-Img $led
Sync-Runs $img

if ($CodexOut) { Set-Out $QuotaPath 'set by hand (-CodexOut)'; Write-Output "Codex marked out of quota for $QuotaHours h, auto paints with Antigravity."; exit 0 }
if ($AgyOut) { Set-Out $AgyQuotaPath 'set by hand (-AgyOut)'; Write-Output "Antigravity marked out of quota for $QuotaHours h, auto paints with Codex."; exit 0 }
if ($Status) {
  Write-Output (Remaining-Text $img)
  $pp = Pick-Painter
  Write-Output "  painter auto would pick: $(if ($pp) { $pp } else { 'none (out of quota, or Antigravity cannot paint this canvas)' })"
  foreach ($p in 'codex', 'antigravity') {
    $h = Slot-Holder $p
    $st = if ($h) { "HELD by $(Holder-Text $h)" } else { 'free' }
    $q = if (Painter-Out $p) { ', OUT of quota' } else { '' }
    if ($p -eq 'antigravity' -and -not (Agy-Can $Canvas)) { $q += ", cannot paint the $($Canvas[0]) x $($Canvas[1]) canvas" }
    Write-Output "  slot ${p}: $st$q"
  }
  foreach ($r in @($img.runs)) { Write-Output ("  round {0} v{1} {2} {3}" -f $r.round, $r.variant, $r.state, $r.png) }
  if ($img.closed) { Write-Output "  CLOSED, winner: $($img.winner)" }
  if ($img.PSObject.Properties.Name -contains 'reopened') { foreach ($x in @($img.reopened)) { Write-Output "  reopened $($x.at): $($x.reason)" } }
  Save-Ledger $led; exit 0
}
if ($Reopen) {
  if (-not $Reason.Trim()) { Refuse 12 'reopen needs -Reason "<text>": why the closed image has to be painted again' }
  if (-not $img.closed) { Refuse 10 "image $Image of $Name is not closed, nothing to reopen." }
  $entry = [pscustomobject]@{ at = (Get-Date).ToString('o'); reason = $Reason.Trim(); previousWinner = [string]$img.winner }
  if (-not ($img.PSObject.Properties.Name -contains 'reopened')) { $img | Add-Member -NotePropertyName reopened -NotePropertyValue @() }
  $img.reopened = @($img.reopened) + $entry
  $img.closed = $false; $img.winner = ''
  Save-Ledger $led
  Write-Output "REOPENED image $Image of $Name, reason '$($Reason.Trim())'. Rounds and runs stay counted. $(Remaining-Text $img)"; exit 0
}
if ($Close) {
  $img.closed = $true; $img.winner = $Winner
  Save-Ledger $led
  Write-Output "CLOSED image $Image of $Name, winner '$Winner'. No further paint run is accepted for it."; exit 0
}

# ---- budget checks
if ($Round -lt 1) { Refuse 10 'give -Round 1, 2 or 3' }
$extraOk = $false
if ($ExtraRound) {
  if (-not $Reason.Trim()) { Refuse 12 '-ExtraRound needs -Reason "<Jakob''s words and date>": an extra round needs his explicit yes in chat' }
  if ($Round -ne $MaxRounds + 1) { Refuse 10 "-ExtraRound paints only round $($MaxRounds + 1)." }
  if ($img.PSObject.Properties.Name -contains 'extra' -and @($img.extra).Count -gt 0) { Refuse 10 "image $Image of $Name already had its extra round ($(@($img.extra)[0].reason)). Never a second one." }
  $mr = 0; foreach ($r in (Counted $img)) { if ($r.round -gt $mr) { $mr = $r.round } }
  if ($mr -ne $MaxRounds) { Refuse 10 "-ExtraRound only after round $MaxRounds is painted (rounds started: $mr)." }
  if ($Variants -gt 1) { Refuse 10 '-ExtraRound paints exactly 1 variant.' }
  $Variants = 1; $extraOk = $true
}
if ($Round -gt $MaxRounds -and -not $extraOk) { Refuse 10 "round $Round refused: at most $MaxRounds rounds per image. Stop and show Jakob the best variant with its fault list. $(Remaining-Text $img)" }
if ($img.closed) { Refuse 10 "image $Image of $Name is closed (winner '$($img.winner)'). It is never painted again." }
$counted = Counted $img
$maxR = 0; foreach ($r in $counted) { if ($r.round -gt $maxR) { $maxR = $r.round } }
if ($Round -gt $maxR + 1) { Refuse 10 "round $Round refused: rounds go in order, the next one is $($maxR + 1)." }
if ($Round -lt $maxR) { Refuse 10 "round $Round refused: round $maxR is already painted for this image." }
$cap = if ($extraOk) { 1 } else { Cap $Round }
$usedRound = @($counted | Where-Object { $_.round -eq $Round }).Count
if ($Variants -le 0) {
  $tplEarly = Find-Template
  $Variants = if (Test-Path -LiteralPath $tplEarly) { 1 } elseif ($Round -eq 1) { 3 } else { 2 }
}
if ($Variants -gt $cap) { Refuse 10 "round $Round allows at most $cap variants, you asked for $Variants." }
if ($usedRound + $Variants -gt $cap) { Refuse 10 "round $Round already has $usedRound runs, cap is $cap. $(Remaining-Text $img)" }
if (-not $extraOk -and $counted.Count + $Variants -gt $MaxRuns) { Refuse 10 "$($counted.Count) runs used, $Variants more would pass the cap of $MaxRuns. $(Remaining-Text $img)" }
if ($Round -gt 1 -and -not $Correction) { Refuse 12 'rounds 2 and 3 need -Correction <file> with at most 2 changes' }

# ---- inputs
$planFile = Join-Path $W $(if ($Image -eq 'main') { 'plan.md' } else { "plan_$Image.md" })
$tplFile = Find-Template
$styleFile = Join-Path $Root '.claude\skills\skill-image\style-prompt.md'
$refDir = Join-Path $Root 'docs\agents\skill-image-refs'
$use = Pick-Painter
if ($use -eq 'antigravity' -and -not (Agy-Can $Canvas)) { Refuse 15 "Antigravity cannot paint a $($Canvas[0]) x $($Canvas[1]) canvas: its image tool knows only the aspect ratios 1:1, 2:3, 3:2, 3:4, 4:3, 9:16 and 16:9 and no width or height. Paint with Codex." }
if (-not $use) { Refuse 14 "no painter left for this image: Codex is out of quota and Antigravity is out of quota or cannot paint this canvas (markers $QuotaPath and $AgyQuotaPath). Stop painting and report the state and the command to resume." }
$Runner = if ($use -eq 'antigravity') { $AgyRunner } else { $CodexRunner }
foreach ($f in @($planFile, $styleFile, $Runner)) { if (-not (Test-Path -LiteralPath $f)) { Refuse 12 "missing input: $f" } }
if ($Correction -and -not (Test-Path -LiteralPath $Correction)) { Refuse 12 "missing correction file: $Correction" }
$refs = @(Get-Content -LiteralPath (Join-Path $refDir 'approved.txt') | Where-Object { $_.Trim() } | Select-Object -Last 3 | ForEach-Object { Join-Path $refDir $_.Trim() })
$inputs = @()
$useTpl = Test-Path -LiteralPath $tplFile
if ($useTpl) { $inputs += $tplFile }
$inputs += $refs

# variant numbers: lowest numbers of this round that are not consumed
# a badsize run keeps its number (its PNG stays), a quota run without PNG frees it
$taken = @(@($counted) + @(@($img.runs) | Where-Object { $_.state -eq 'badsize' }) | Where-Object { $_.round -eq $Round } | ForEach-Object { [int]$_.variant })
$nums = @(); $n = 1
while ($nums.Count -lt $Variants) { if ($taken -notcontains $n) { $nums += $n }; $n++ }

$holder = Slot-Holder $use
if ($Check) {
  $slot = if ($holder) { "slot $use HELD by $(Holder-Text $holder), a real call would be refused (exit 11)" } else { "slot $use free" }
  Write-Output "CHECK ok: would paint image $Image round $Round variants $($nums -join ',') with $use, $($inputs.Count) input images (template first: $useTpl), $slot."
  Write-Output (Remaining-Text $img); exit 0
}

# ---- lock: one slot per painter
$LockPath = Slot-Path $use
New-Item -ItemType Directory -Force -Path $LockDir | Out-Null
$busy = "the $use slot is painting right now ({0}). One $use call paints at a time because of its quota. Try again when its runs are finished, or paint with the other painter. Do not start a painter any other way."
if ($holder) { Refuse 11 ($busy -f (Holder-Text $holder)) }
$got = $false
for ($try = 0; $try -lt 2 -and -not $got; $try++) {
  try {
    $fs = [System.IO.File]::Open($LockPath, [System.IO.FileMode]::CreateNew, [System.IO.FileAccess]::Write, [System.IO.FileShare]::None)
    $fs.Close(); $got = $true
  } catch {
    $l = Read-Lock $LockPath
    if ($l -and $l.procs -and (Lock-Alive $l)) { Refuse 11 ($busy -f (Holder-Text $l)) }
    Remove-Item -LiteralPath $LockPath -Force -ErrorAction SilentlyContinue
  }
}
if (-not $got) { Refuse 11 "could not take the $use slot (another call took it at the same moment)." }
Write-Lock $LockPath $use @((Self-Proc))

# ---- prompts and runs
$style = Get-Content -LiteralPath $styleFile -Raw
$plan = Get-Content -LiteralPath $planFile -Raw
$want = 'Canvas', 'Composition', 'Nodes', 'Arrows', 'Decisions', 'Return paths', 'Labels'
$planPart = ''
$take = $false
foreach ($line in ($plan -split "`r?`n")) {
  if ($line -match '^##\s+(.*?)\s*$') { $take = ($want -contains $Matches[1].Trim()) }
  if ($take) { $planPart += $line + "`n" }
}
$tplLine = if ($useTpl) { "The first image is the exact diagram: keep every shape, position, arrow, arrowhead and word exactly as in it. Only change the look to match the style of the other reference images.`n`n" } else { '' }
$corr = ''
if ($Correction) { $corr = "`nCorrection:`n" + (Get-Content -LiteralPath $Correction -Raw) + "`n" }
$procs = @()
$started = @()
foreach ($m in $nums) {
  $tag = "${pre}r${Round}_v${m}"
  $out = Join-Path $W $tag
  $png = Join-Path $out "$tag.png"
  $pf = Join-Path $W "prompt_$tag.md"
  if (Test-Path -LiteralPath $png) { Write-Output "skip $tag : PNG exists"; continue }
  $body = $style.TrimEnd() + "`n`n" + $tplLine + "Save the PNG at: $png`n`n" + $planPart + $corr
  [System.IO.File]::WriteAllText($pf, $body, (New-Object System.Text.UTF8Encoding($false)))
  $a = @{ Prompt = $pf; OutDir = $out; Expect = $png; NoWait = $true }
  if ($inputs.Count -gt 0) { $a.Style = [string[]]$inputs }
  $res = & $Runner @a 2>&1 | Out-String
  if ($res -notmatch 'PID (\d+)') { Write-Output "runner failed for ${tag}: $res"; continue }
  $cpid = [int]$Matches[1]
  $cp = Get-Process -Id $cpid -ErrorAction SilentlyContinue
  $procs += @{ pid = $cpid; start = $(if ($cp) { $cp.StartTime.ToFileTimeUtc() } else { 0 }) }
  $img.runs = @($img.runs) + [pscustomobject]@{ round = $Round; variant = $m; pid = $cpid; started = (Get-Date).ToString('o'); png = $png; state = 'started'; painter = $use }
  $started += $tag
  Write-Output "started $tag with $use PID $cpid"
}
if ($extraOk -and $procs.Count -gt 0) {
  if (-not ($img.PSObject.Properties.Name -contains 'extra')) { $img | Add-Member -NotePropertyName extra -NotePropertyValue @() }
  $img.extra = @($img.extra) + [pscustomobject]@{ at = (Get-Date).ToString('o'); round = $Round; reason = $Reason.Trim() }
}
Save-Ledger $led
if ($procs.Count -eq 0) { Remove-Item -LiteralPath $LockPath -Force -ErrorAction SilentlyContinue; Write-Output 'REFUSED: no run could be started (see messages above).'; exit 13 }
Write-Lock $LockPath $use $procs
Write-Output "painting image $Image round ${Round} with ${use}: $($started -join ', ')"
Write-Output (Remaining-Text $img)
Write-Output "wait with ONE background loop until the PNGs exist or the painter processes are gone; the $use slot frees itself when they end."
exit 0
