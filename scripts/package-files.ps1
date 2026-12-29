# Shared release allowlist for Chrome and Firefox.
function Copy-ExtensionPackage {
    param([string]$Destination, [string]$Manifest)
    $root = Split-Path -Parent $PSScriptRoot
    $target = [System.IO.Path]::GetFullPath($Destination)
    $allowed = @((Join-Path $root "build\chrome-package"), (Join-Path $root "build\firefox-package"))
    if ($target -notin $allowed) { throw "Unexpected package directory: $target" }
    if (Test-Path -LiteralPath $target) {
        foreach ($dir in $target, (Split-Path -Parent $target)) {
            if ((Get-Item -LiteralPath $dir).Attributes -band [IO.FileAttributes]::ReparsePoint) {
                throw "Package directory cannot be a symlink or junction: $dir"
            }
        }
        Remove-Item -LiteralPath $target -Recurse -Force
    }
    New-Item -ItemType Directory -Path (Join-Path $target "src\shared") -Force | Out-Null
    foreach ($item in "assets", "_locales", "src\options", "src\content.js", "src\background.js",
                       "src\ai-bridge.js", "src\global.css", "src\shared\constants.js", "src\shared\normalizers.js") {
        Copy-Item -LiteralPath (Join-Path $root $item) -Destination (Join-Path $target $item) -Recurse
    }
    Copy-Item -LiteralPath (Join-Path $root $Manifest) -Destination (Join-Path $target "manifest.json")
}

function New-ExtensionZip {
    param(
        [string]$SourceDir,
        [string]$DestinationPath
    )

    Add-Type -AssemblyName System.IO.Compression
    Add-Type -AssemblyName System.IO.Compression.FileSystem

    $archive = [System.IO.Compression.ZipFile]::Open($DestinationPath, [System.IO.Compression.ZipArchiveMode]::Create)
    try {
        Get-ChildItem -LiteralPath $SourceDir -Recurse -File | ForEach-Object {
            $relativePath = $_.FullName.Substring($SourceDir.Length).TrimStart([System.IO.Path]::DirectorySeparatorChar, [System.IO.Path]::AltDirectorySeparatorChar)
            $entryName = $relativePath.Replace([System.IO.Path]::DirectorySeparatorChar, "/").Replace([System.IO.Path]::AltDirectorySeparatorChar, "/")
            [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
                $archive,
                $_.FullName,
                $entryName,
                [System.IO.Compression.CompressionLevel]::Optimal
            ) | Out-Null
        }
    } finally {
        $archive.Dispose()
    }
}
