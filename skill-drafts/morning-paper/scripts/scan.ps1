# Read-only scan for the morning-paper skill: open-point lists and local git state.
# Writes nothing, never fetches. Reads its settings from .morning-paper.json in the home folder;
# parameters override the file. -Max caps the entries printed per list.
param(
    [string[]]$Roots,
    [string[]]$Exclude,
    [string[]]$Lists,
    [string]$Marker,
    [string]$Settings = (Join-Path $HOME '.morning-paper.json'),
    [int]$Max = 6
)
$ErrorActionPreference = 'Continue'
$env:GIT_OPTIONAL_LOCKS = '0'
[Console]::OutputEncoding = [Text.Encoding]::UTF8

if (Test-Path -LiteralPath $Settings -PathType Leaf) {
    try { $config = Get-Content -LiteralPath $Settings -Raw -Encoding utf8 | ConvertFrom-Json -ErrorAction Stop }
    catch { "SETTINGS UNREADABLE: $Settings - $($_.Exception.Message)"; exit 2 }
    if (-not $Roots) { $Roots = @($config.roots) }
    if (-not $Exclude) { $Exclude = @($config.exclude) }
    if (-not $Lists) { $Lists = @($config.lists) }
    if (-not $Marker) { $Marker = [string]$config.marker }
}
$Roots = @($Roots | Where-Object { $_ })
$Lists = @($Lists | Where-Object { $_ })
if (-not $Roots.Count) { "NO SETTINGS: no project folders in $Settings and no -Roots given"; exit 2 }
if (-not $Lists.Count) { $Lists = @('TODO*.md') }
# GetFullPath turns forward slashes into the form FullName uses.
$excluded = @($Exclude | Where-Object { $_ } | ForEach-Object { [IO.Path]::GetFullPath($_).TrimEnd('\', '/') })

function Test-GitFolder($path) { Test-Path -LiteralPath (Join-Path $path '.git') -PathType Container }

$notes = @()
$folders = @(foreach ($root in $Roots) {
    $item = Get-Item -LiteralPath $root -ErrorAction SilentlyContinue
    if (-not $item) { $notes += "- $root : folder not found, not checked"; continue }
    if (Test-GitFolder $item.FullName) { $item; continue }
    Get-ChildItem -LiteralPath $item.FullName -Directory -ErrorAction SilentlyContinue |
        # A .git file marks a worktree or submodule: worktrees are checked through their repo.
        Where-Object { -not (Test-Path -LiteralPath (Join-Path $_.FullName '.git') -PathType Leaf) }
})
$folders = @($folders |
    Where-Object { $excluded -notcontains $_.FullName.TrimEnd('\', '/') } |
    Sort-Object FullName -Unique)

# Skip leftover copies: a folder without .git that is named "<repo>-<something>".
$repoNames = @($folders | Where-Object { Test-GitFolder $_.FullName } | ForEach-Object Name)
$listFolders = @(foreach ($f in $folders) {
    $copy = -not (Test-GitFolder $f.FullName) -and
        @($repoNames | Where-Object { $f.Name.StartsWith("$_-", [StringComparison]::OrdinalIgnoreCase) }).Count
    if ($copy) { $notes += "- $($f.FullName) : lists skipped, looks like a leftover copy of a repo" }
    else { $f }
})

'## Open-point lists'
$found = 0
foreach ($f in $listFolders) {
    $files = foreach ($dir in @($f.FullName, (Join-Path $f.FullName 'docs'), (Join-Path $f.FullName '.scratch'))) {
        foreach ($pattern in $Lists) {
            Get-ChildItem -LiteralPath $dir -File -Filter $pattern -ErrorAction SilentlyContinue
        }
    }
    foreach ($list in @($files | Sort-Object FullName -Unique)) {
        $found++
        try { $lines = @(Get-Content -LiteralPath $list.FullName -Encoding utf8 -ErrorAction Stop) }
        catch { $notes += "- $($list.FullName) : unreadable, not checked"; continue }
        if (@($lines -match '^\s*([-*]|\d+\.)\s+\[[ xX]\]').Count) {
            $kind = 'open checkboxes'
            $entries = @($lines -match '^\s*([-*]|\d+\.)\s+\[ \]')
        } else {
            $kind = 'list lines'
            $entries = @($lines -match '^\s*([-*]|\d+\.)\s+\S')
        }
        $flagged = @()
        if ($Marker) { $flagged = @($entries | Where-Object { $_.Contains($Marker) }) }
        $count = "$($entries.Count) $kind"
        if ($Marker) { $count += ", $($flagged.Count) marked" }
        "### $($list.FullName) - $count, changed $($list.LastWriteTime.ToString('yyyy-MM-dd'))"
        # Marked entries first. Checkboxes then go by the latest date in the line; plain list
        # lines keep the file order, since their dates often belong to finished notes.
        if ($kind -eq 'list lines') {
            $plain = @($entries | Where-Object { -not ($Marker -and $_.Contains($Marker)) })
            $shown = @($flagged) + $plain | Select-Object -First $Max
        } else { $shown = $entries | Sort-Object -Descending -Property @(
            { [int]($Marker -and $_.Contains($Marker)) },
            {
                $m = [regex]::Matches($_, '20\d\d-\d\d-\d\d')
                if ($m.Count) { @($m | ForEach-Object Value | Sort-Object)[-1] } else { '' }
            }
        ) | Select-Object -First $Max }
        foreach ($e in $shown) {
            $t = $e.Trim()
            if ($t.Length -gt 200) { $t = $t.Substring(0, 200) + ' ...' }
            "  $t"
        }
    }
}
"Lists found: $found (patterns: $($Lists -join ', '))"

''
'## Git (only what exists on this machine alone; against the last known remote state, no fetch)'
$checked = 0
foreach ($f in $folders) {
    if (-not (Test-GitFolder $f.FullName)) { continue }
    $checked++
    $path = $f.FullName
    $dirty = @(git -C $path status --porcelain 2>$null)
    if ($LASTEXITCODE -ne 0) { "- $path : git status FAILED, not checked"; continue }

    # Linked worktrees: their branch commits are counted below, their uncommitted files here.
    $porcelain = @(git -C $path worktree list --porcelain 2>$null)
    $trees = $porcelain -match '^worktree ' -replace '^worktree ', ''
    foreach ($tree in @($trees | Select-Object -Skip 1)) {
        $tree = [IO.Path]::GetFullPath($tree)
        if (-not (Test-Path -LiteralPath $tree)) {
            $notes += "- $tree : worktree of $path is missing on disk, not checked"
            continue
        }
        $treeDirty = @(git -C $tree status --porcelain 2>$null)
        if ($LASTEXITCODE -ne 0) { "- $tree : git status FAILED, not checked" }
        elseif ($treeDirty.Count) { "- $tree : worktree of $path, $($treeDirty.Count) uncommitted paths" }
    }

    # Stashes and detached HEADs are on no branch, so the branch count misses them.
    $extra = ''
    $stashes = @(git -C $path stash list 2>$null).Count
    if ($stashes) { $extra += ", $stashes stashes" }
    $head = $null
    $detached = @(foreach ($line in $porcelain) {
        if ($line -match '^HEAD ([0-9a-f]+)') { $head = $Matches[1] }
        elseif ($line -eq 'detached') { $head }
    })
    if ($detached.Count) {
        $loose = git -C $path rev-list --count @detached --not --branches --remotes 2>$null
        if ($LASTEXITCODE -ne 0) { $extra += ', detached HEAD commits not checked' }
        elseif ([int]$loose -gt 0) { $extra += ", $loose commits only on a detached HEAD" }
    }

    $remotes = @(git -C $path remote 2>$null)
    if ($remotes.Count -eq 0) {
        "- $path : no remote, $($dirty.Count) uncommitted paths$extra"
        continue
    }
    $unpushed = git -C $path rev-list --count --branches --not --remotes 2>$null
    if ($LASTEXITCODE -ne 0) { "- $path : commit count FAILED, not checked"; continue }
    if ([int]$unpushed -gt 0 -or $dirty.Count -or $extra) {
        "- $path : $unpushed unpushed commits, $($dirty.Count) uncommitted paths$extra"
    }
}
if ($notes.Count) {
    ''
    '## Not checked or skipped'
    $notes
}
"Repos checked: $checked"
