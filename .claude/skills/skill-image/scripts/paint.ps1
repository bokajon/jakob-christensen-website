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
  - one painting session at a time: lock file D:\Temp\skill-image-paint.lock (PIDs and start time); a lock whose
    processes are all gone is taken over, a live one refuses (exit 11)
A run that ended without a PNG because Codex refused for quota (usage limit) is marked "quota" and does not count.
Painter (-Painter auto|codex|antigravity, default auto): auto paints with Codex unless Codex hit its usage limit within
the last 5 hours (marker D:\Temp\skill-image-codex-quota.json, written when a Codex run is marked "quota" or with
-CodexOut), then with Antigravity (agy_run.ps1, own quota). A quota run is repainted with the same call: its variant
number is free again and auto now picks Antigravity. -Status names the painter auto would pick.
Exit: 0 started, 10 budget refusal, 11 lock held, 12 input missing, 13 runner failed to start.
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
  [string]$LockPath = 'D:\Temp\skill-image-paint.lock',
  [ValidateSet('auto', 'codex', 'antigravity')][string]$Painter = 'auto',
  [switch]$CodexOut,
  [string]$QuotaPath = 'D:\Temp\skill-image-codex-quota.json',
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
function Get-LockOwners {
  if (-not (Test-Path -LiteralPath $LockPath)) { return $null }
  try { $l = Get-Content -LiteralPath $LockPath -Raw | ConvertFrom-Json } catch { return @() }
  return @($l)
}
function Lock-Alive($l) { foreach ($e in @($l.procs)) { if (Test-Alive $e) { return $true } } return $false }
function Write-Lock($procs) {
  $obj = [ordered]@{ name = $Name; image = $Image; round = $Round; started = (Get-Date).ToString('o'); procs = @($procs) }
  ($obj | ConvertTo-Json -Depth 5) | Set-Content -LiteralPath $LockPath -Encoding UTF8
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

function Sync-Runs($img) {
  foreach ($r in @($img.runs)) {
    if ($r.state -ne 'started') { continue }
    if (Test-Path -LiteralPath $r.png) { $r.state = 'done'; continue }
    $alive = $false
    if ($r.pid) { $p = Get-Process -Id $r.pid -ErrorAction SilentlyContinue; if ($p) { $alive = $true } }
    if ($alive) { continue }
    $dir = Split-Path -Parent $r.png
    $txt = ''
    foreach ($f in (Get-ChildItem -LiteralPath $dir -Filter 'codex-run-*' -ErrorAction SilentlyContinue)) { $txt += (Get-Content -LiteralPath $f.FullName -Raw -ErrorAction SilentlyContinue) }
    if ($txt -match '(?i)usage limit|hit your .*limit|quota|rate.?limit|try again at|resource.?exhausted') {
      $r.state = 'quota'
      if (-not ($r.PSObject.Properties.Name -contains 'painter') -or $r.painter -eq 'codex') { Set-CodexOut "run $($r.png)" }
    } else { $r.state = 'nopng' }
  }
}
function Set-CodexOut($why) {
  $o = [ordered]@{ at = (Get-Date).ToString('o'); why = $why }
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $QuotaPath) | Out-Null
  ($o | ConvertTo-Json) | Set-Content -LiteralPath $QuotaPath -Encoding UTF8
}
function Codex-Out {
  if (-not (Test-Path -LiteralPath $QuotaPath)) { return $false }
  try { $q = Get-Content -LiteralPath $QuotaPath -Raw | ConvertFrom-Json; return (((Get-Date) - [datetime]$q.at).TotalHours -lt $QuotaHours) } catch { return $false }
}
function Pick-Painter { if ($Painter -ne 'auto') { return $Painter } if (Codex-Out) { return 'antigravity' } return 'codex' }
function Counted($img) { return @(@($img.runs) | Where-Object { $_.state -ne 'quota' }) }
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

if ($CodexOut) { Set-CodexOut 'set by hand (-CodexOut)'; Write-Output "Codex marked out of quota for $QuotaHours h, auto paints with Antigravity."; exit 0 }
if ($Status) {
  Write-Output (Remaining-Text $img)
  Write-Output "  painter auto would pick: $(Pick-Painter)"
  foreach ($r in @($img.runs)) { Write-Output ("  round {0} v{1} {2} {3}" -f $r.round, $r.variant, $r.state, $r.png) }
  if ($img.closed) { Write-Output "  CLOSED, winner: $($img.winner)" }
  if ($img.PSObject.Properties.Name -contains 'reopened') { foreach ($x in @($img.reopened)) { Write-Output "  reopened $($x.at): $($x.reason)" } }
  $o = @(Get-LockOwners)
  if ($o.Count -gt 0 -and $o[0].procs -and (Lock-Alive $o[0])) { Write-Output "  LOCK HELD: $($o[0].name) image $($o[0].image) round $($o[0].round) since $($o[0].started)" } else { Write-Output '  lock free' }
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
$Runner = if ($use -eq 'antigravity') { $AgyRunner } else { $CodexRunner }
foreach ($f in @($planFile, $styleFile, $Runner)) { if (-not (Test-Path -LiteralPath $f)) { Refuse 12 "missing input: $f" } }
if ($Correction -and -not (Test-Path -LiteralPath $Correction)) { Refuse 12 "missing correction file: $Correction" }
$refs = @(Get-Content -LiteralPath (Join-Path $refDir 'approved.txt') | Where-Object { $_.Trim() } | Select-Object -Last 3 | ForEach-Object { Join-Path $refDir $_.Trim() })
$inputs = @()
$useTpl = Test-Path -LiteralPath $tplFile
if ($useTpl) { $inputs += $tplFile }
$inputs += $refs

# variant numbers: lowest numbers of this round that are not consumed
$taken = @($counted | Where-Object { $_.round -eq $Round } | ForEach-Object { [int]$_.variant })
$nums = @(); $n = 1
while ($nums.Count -lt $Variants) { if ($taken -notcontains $n) { $nums += $n }; $n++ }

if ($Check) {
  Write-Output "CHECK ok: would paint image $Image round $Round variants $($nums -join ',') with $use, $($inputs.Count) input images (template first: $useTpl)."
  Write-Output (Remaining-Text $img); exit 0
}

# ---- lock
New-Item -ItemType Directory -Force -Path (Split-Path -Parent $LockPath) | Out-Null
$got = $false
for ($try = 0; $try -lt 2 -and -not $got; $try++) {
  try {
    $fs = [System.IO.File]::Open($LockPath, [System.IO.FileMode]::CreateNew, [System.IO.FileAccess]::Write, [System.IO.FileShare]::None)
    $fs.Close(); $got = $true
  } catch {
    $o = @(Get-LockOwners)
    if ($o -and $o.Count -gt 0 -and $o[0].procs -and (Lock-Alive $o[0])) {
      Refuse 11 "another session is painting right now (skill $($o[0].name), image $($o[0].image), round $($o[0].round), since $($o[0].started)). Only one session paints at a time because of the shared Codex quota. Try again when its runs are finished, do not start Codex any other way."
    }
    Remove-Item -LiteralPath $LockPath -Force -ErrorAction SilentlyContinue
  }
}
if (-not $got) { Refuse 11 'could not take the paint lock (another session took it at the same moment).' }
Write-Lock @((Self-Proc))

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
Write-Lock $procs
Write-Output "painting image $Image round ${Round}: $($started -join ', ')"
Write-Output (Remaining-Text $img)
Write-Output "wait with ONE background loop until the PNGs exist or the codex processes are gone; the lock frees itself when they end."
exit 0
