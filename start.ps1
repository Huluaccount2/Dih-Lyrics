$Host.UI.RawUI.WindowTitle = "dihlyrics"
Set-Location -LiteralPath $PSScriptRoot
Import-Module (Join-Path $PSHOME "Modules/Microsoft.PowerShell.Utility/Microsoft.PowerShell.Utility.psd1") -Force

$minimumNodeMajor = 24
$script:NodeCommand = $null
$script:NpmCommand = $null
$script:NpxCommand = $null

function Open-DihLyricsPanel {
    Start-Process "http://127.0.0.1:8999/"
}

function Get-NodeMajor([string]$NodePath) {
    try {
        return [int]((& $NodePath -p "Number(process.versions.node.split('.')[0])").Trim())
    } catch {
        return 0
    }
}

function Install-DihLyricsNode {
    $runtimeRoot = [System.IO.Path]::GetFullPath((Join-Path $env:LOCALAPPDATA "dihlyrics\runtime"))
    $nodeHome = [System.IO.Path]::GetFullPath((Join-Path $runtimeRoot "node"))
    $runtimePrefix = $runtimeRoot.TrimEnd([System.IO.Path]::DirectorySeparatorChar) + [System.IO.Path]::DirectorySeparatorChar

    if (-not $nodeHome.StartsWith($runtimePrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
        throw "Refusing to install Node outside the dihlyrics runtime folder."
    }

    $architecture = [System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture.ToString().ToLowerInvariant()
    $nodeArchitecture = switch ($architecture) {
        "arm64" { "arm64" }
        "x86" { "x86" }
        default { "x64" }
    }

    Write-Host "Node.js $minimumNodeMajor or newer was not found."
    Write-Host "Downloading the latest official Node.js LTS runtime for Windows $nodeArchitecture..."

    New-Item -ItemType Directory -Force -Path $runtimeRoot | Out-Null
    [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor [System.Net.SecurityProtocolType]::Tls12

    try {
        $releases = Invoke-RestMethod -Uri "https://nodejs.org/dist/index.json" -UseBasicParsing
        $release = $releases |
            Where-Object { $_.lts -and $_.files -contains "win-$nodeArchitecture-zip" -and [int](($_.version -replace "^v", "").Split(".")[0]) -ge $minimumNodeMajor } |
            Select-Object -First 1

        if (-not $release) {
            throw "Node.js does not list a compatible Windows LTS download for $nodeArchitecture."
        }

        $version = [string]$release.version
        $archiveName = "node-$version-win-$nodeArchitecture.zip"
        $downloadBase = "https://nodejs.org/dist/$version"
        $archivePath = Join-Path $runtimeRoot $archiveName
        $extractPath = Join-Path $runtimeRoot "node-install-$PID"

        Invoke-WebRequest -Uri "$downloadBase/$archiveName" -OutFile $archivePath -UseBasicParsing
        $checksums = Invoke-RestMethod -Uri "$downloadBase/SHASUMS256.txt" -UseBasicParsing
        $archivePattern = "\s+" + [regex]::Escape($archiveName) + "$"
        $checksumLine = ($checksums -split "`r?`n" | Where-Object { $_ -match $archivePattern } | Select-Object -First 1)

        if (-not $checksumLine) {
            throw "The official Node.js checksum list did not contain $archiveName."
        }

        $expectedHash = ($checksumLine -split "\s+")[0].ToUpperInvariant()
        $actualHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $archivePath).Hash

        if ($actualHash -ne $expectedHash) {
            throw "The downloaded Node.js archive failed checksum verification."
        }

        if (Test-Path -LiteralPath $extractPath) {
            Remove-Item -LiteralPath $extractPath -Recurse -Force
        }
        New-Item -ItemType Directory -Force -Path $extractPath | Out-Null
        Expand-Archive -LiteralPath $archivePath -DestinationPath $extractPath -Force

        $expandedNodeHome = Join-Path $extractPath "node-$version-win-$nodeArchitecture"
        if (-not (Test-Path -LiteralPath (Join-Path $expandedNodeHome "node.exe"))) {
            throw "The downloaded Node.js archive did not contain node.exe."
        }

        if (Test-Path -LiteralPath $nodeHome) {
            Remove-Item -LiteralPath $nodeHome -Recurse -Force
        }
        Move-Item -LiteralPath $expandedNodeHome -Destination $nodeHome
        Write-Host "Node.js $version installed for dihlyrics."
    } finally {
        if ($archivePath -and (Test-Path -LiteralPath $archivePath)) {
            Remove-Item -LiteralPath $archivePath -Force
        }
        if ($extractPath -and (Test-Path -LiteralPath $extractPath)) {
            Remove-Item -LiteralPath $extractPath -Recurse -Force
        }
    }

    return $nodeHome
}

function Resolve-DihLyricsNode {
    $node = Get-Command node.exe -ErrorAction SilentlyContinue
    $npm = Get-Command npm.cmd -ErrorAction SilentlyContinue
    $npx = Get-Command npx.cmd -ErrorAction SilentlyContinue

    if ($node -and $npm -and $npx -and (Get-NodeMajor $node.Source) -ge $minimumNodeMajor) {
        $script:NodeCommand = $node.Source
        $script:NpmCommand = $npm.Source
        $script:NpxCommand = $npx.Source
        return
    }

    $nodeHome = Join-Path $env:LOCALAPPDATA "dihlyrics\runtime\node"
    $localNode = Join-Path $nodeHome "node.exe"

    if (-not (Test-Path -LiteralPath $localNode) -or (Get-NodeMajor $localNode) -lt $minimumNodeMajor) {
        $nodeHome = Install-DihLyricsNode
        $localNode = Join-Path $nodeHome "node.exe"
    }

    $env:Path = "$nodeHome;$env:Path"
    $script:NodeCommand = $localNode
    $script:NpmCommand = Join-Path $nodeHome "npm.cmd"
    $script:NpxCommand = Join-Path $nodeHome "npx.cmd"

    if (-not (Test-Path -LiteralPath $script:NpmCommand) -or -not (Test-Path -LiteralPath $script:NpxCommand)) {
        throw "The dihlyrics Node.js runtime is incomplete. Delete '$nodeHome' and launch again."
    }
}

function Install-DihLyricsDependencies {
    $stampPath = "node_modules\.dihlyrics-package-lock.sha256"
    $lockHash = Get-DihLyricsPackageHash
    $savedHash = if (Test-Path -LiteralPath $stampPath) {
        (Get-Content -LiteralPath $stampPath -Raw).Trim()
    } else {
        ""
    }

    if ((Test-Path -LiteralPath "node_modules") -and $savedHash -eq $lockHash) {
        return
    }

    Write-Host "Installing or updating dihlyrics dependencies. This can take a minute..."
    & $script:NpmCommand install --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) {
        throw "npm install failed. Review the error above."
    }

    $lockHash = Get-DihLyricsPackageHash
    Set-Content -LiteralPath $stampPath -Value $lockHash -Encoding Ascii
}

function Get-DihLyricsPackageHash {
    $hashes = @((Get-FileHash -Algorithm SHA256 -LiteralPath "package.json").Hash)
    if (Test-Path -LiteralPath "package-lock.json") {
        $hashes += (Get-FileHash -Algorithm SHA256 -LiteralPath "package-lock.json").Hash
    }
    return $hashes -join ":"
}

function Build-DihLyricsIfMissing {
    if (-not (Test-Path -LiteralPath "dist\index.js")) {
        Write-Host "No build found - compiling..."
        & $script:NpxCommand tsc
        if ($LASTEXITCODE -ne 0) {
            throw "TypeScript build failed. Check the error above."
        }
        Clear-Host
    }
}

$launcherMutex = [System.Threading.Mutex]::new($false, "Local\dihlyrics-launcher")
$ownsLauncherMutex = $false

try {
    try {
        $ownsLauncherMutex = $launcherMutex.WaitOne(0, $false)
    } catch [System.Threading.AbandonedMutexException] {
        $ownsLauncherMutex = $true
    }

    if (-not $ownsLauncherMutex) {
        Write-Host "dihlyrics is already starting or running. Opening the panel..."
        Open-DihLyricsPanel
        Start-Sleep -Seconds 1
        exit 0
    }

    try {
        Resolve-DihLyricsNode
    } catch {
        Write-Host ""
        Write-Host "dihlyrics setup failed: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host "Check your internet connection and run start.bat again."
        Read-Host "Press Enter to close"
        exit 1
    }

    $openPanelThisRun = $true

    while ($true) {
        try {
            Install-DihLyricsDependencies
            Build-DihLyricsIfMissing
        } catch {
            Write-Host "dihlyrics setup failed: $($_.Exception.Message)" -ForegroundColor Red
            Read-Host "Press Enter to close"
            exit 1
        }
        $env:DIHLYRICS_OPEN_PANEL_THIS_RUN = if ($openPanelThisRun) { "1" } else { "0" }
        & $script:NodeCommand "dist\index.js"
        $exitCode = $LASTEXITCODE
        $openPanelThisRun = $false

        Write-Host ""
        Write-Host "----------------------------------------"
        Write-Host "dihlyrics stopped (exit code $exitCode)."
        Write-Host "Restarting automatically in 1 second. Close this terminal to stop."
        Write-Host "----------------------------------------"
        Write-Host ""
        Start-Sleep -Seconds 1
        Clear-Host
    }
} finally {
    if ($ownsLauncherMutex) {
        $launcherMutex.ReleaseMutex()
    }
    $launcherMutex.Dispose()
}
