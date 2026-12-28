param(
    [string]$Root = (Resolve-Path (Join-Path $PSScriptRoot "..\..\..\..")).Path,
    [string]$CommitMessage = ""
)

$ErrorActionPreference = "Stop"
$failures = New-Object System.Collections.Generic.List[string]

$forbiddenExtensions = @(".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".ico", ".bmp", ".mp4", ".webm", ".woff", ".woff2", ".ttf", ".otf")
$allFiles = Get-ChildItem -Path $Root -Recurse -File -Force | Where-Object {
    $_.FullName -notmatch '[\\/]\.git([\\/]|$)' -and
    $_.FullName -notmatch '[\\/]\.agents([\\/]|$)'
}

foreach ($file in $allFiles) {
    $ext = $file.Extension.ToLowerInvariant()
    if ($forbiddenExtensions -contains $ext) {
        $failures.Add("Forbidden non-ASCII binary/vector asset detected: $($file.FullName)")
    }
    if ($file.Name -in @("package.json", "package-lock.json", "pnpm-lock.yaml", "yarn.lock", "tsconfig.json")) {
        $failures.Add("Forbidden package/bundler config detected: $($file.FullName)")
    }
}

$codeFiles = $allFiles | Where-Object { $_.Extension.ToLowerInvariant() -in @(".html", ".css", ".js", ".mjs") }

foreach ($file in $codeFiles) {
    $content = [System.IO.File]::ReadAllText($file.FullName)
    $ext = $file.Extension.ToLowerInvariant()

    if ($ext -eq ".html") {
        if ($content -match '<!--') {
            $failures.Add("HTML comment detected in $($file.FullName)")
        }
        if ($content -match '<svg\b|<img\b') {
            $failures.Add("Forbidden <svg> or <img> element detected in $($file.FullName)")
        }
        if ($content -match 'https?://') {
            $failures.Add("External URL detected in $($file.FullName) (pure local HTML/CSS/JS required)")
        }
    }

    if ($ext -eq ".css") {
        if ($content -match '/\*') {
            $failures.Add("CSS comment detected in $($file.FullName)")
        }
        if ($content -match 'https?://') {
            $failures.Add("External URL detected in $($file.FullName)")
        }
        if ($content -imatch '\b(purple|violet|magenta|indigo|blueviolet|darkviolet|mediumpurple|rebeccapurple)\b|#(a855f7|9333ea|7c3aed|8b5cf6|c084fc|ff2e93|d946ef|ec4899)\b') {
            $failures.Add("Forbidden purple/violet/magenta color detected in $($file.FullName)")
        }
    }

    if ($ext -in @(".js", ".mjs")) {
        $stripped = [regex]::Replace($content, '("(?:\\.|[^"\\])*"|''(?:\\.|[^''\\])*''|`(?:\\.|[^`\\])*`)', '""')
        if ($stripped -match '//' -or $stripped -match '/\*') {
            $failures.Add("JS comment detected in $($file.FullName)")
        }
        if ($content -imatch '#(a855f7|9333ea|7c3aed|8b5cf6|c084fc|ff2e93|d946ef|ec4899)\b') {
            $failures.Add("Forbidden purple/violet/magenta color token detected in $($file.FullName)")
        }
    }
}

$commitRegex = '^[a-z]+\([a-z0-9-]+\): [a-z0-9][a-z0-9 ,/-]*[a-z0-9]$'

if ($CommitMessage -ne "") {
    if ($CommitMessage -cmatch '[A-Z]') {
        $failures.Add("CommitMessage contains uppercase characters: '$CommitMessage'")
    }
    if ($CommitMessage -cnotmatch $commitRegex) {
        $failures.Add("CommitMessage does not match lowercase conventional commit with scope '<type>(<scope>): <summary>': '$CommitMessage'")
    }
}

$gitDir = Join-Path $Root ".git"
if (Test-Path $gitDir) {
    $prevEap = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    $null = git -C $Root rev-parse --verify HEAD 2>$null
    $hasHead = ($LASTEXITCODE -eq 0)
    if ($hasHead) {
        $logOutput = git -C $Root log --format=%B 2>$null
        $rawSubjects = git -C $Root log --format=%s 2>$null
        if ($LASTEXITCODE -eq 0 -and $rawSubjects) {
            foreach ($subject in ($rawSubjects -split "`r?`n")) {
                if ([string]::IsNullOrWhiteSpace($subject)) { continue }
                if ($subject -cmatch '[A-Z]' -or $subject -cnotmatch $commitRegex) {
                    $failures.Add("Existing git commit subject violates lowercase conventional format: '$subject'")
                }
            }
        }
        if ($logOutput -and ($logOutput -cmatch '[A-Z]')) {
            $failures.Add("Existing git commit body contains uppercase characters")
        }
    }
    $ErrorActionPreference = $prevEap
}

if ($failures.Count -gt 0) {
    Write-Host "VERIFICATION FAILED:" -ForegroundColor Red
    foreach ($msg in $failures) {
        Write-Host " - $msg" -ForegroundColor Red
    }
    exit 1
}

Write-Host "VERIFICATION PASSED: zero code comments, pure HTML/CSS/JS compliance, and commit conventions verified." -ForegroundColor Green
exit 0
