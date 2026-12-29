$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot

function Join-SourceBundle {
  param(
    [Parameter(Mandatory = $true)]
    [string]$OutputPath,

    [Parameter(Mandatory = $true)]
    [string[]]$Files,

    [Parameter(Mandatory = $true)]
    [string]$EditHint
  )

  $lines = New-Object System.Collections.Generic.List[string]
  $lines.Add("(function () {")
  $lines.Add("  // Generated from module sources by scripts/build-source-bundles.ps1.")
  $lines.Add("  // Do not edit this generated entry file directly; changes will be overwritten.")
  $lines.Add("  // $EditHint")

  foreach ($file in $Files) {
    $path = Join-Path $root $file
    if (-not (Test-Path $path)) {
      throw "Missing source chunk: $path"
    }

    if ($file -eq "src\content\layout-style.js") {
      # CSS fragments are template literals. Keep numeric order for the cascade.
      $styles = Get-ChildItem -LiteralPath (Join-Path $root "src/content/styles") -File -Filter "*.css" | Sort-Object Name
      if (-not $styles) { throw "No layout styles found" }
      $lines.Add('  function getLayoutStyles() { return `')
      foreach ($style in $styles) {
        $lines.Add("      /* $($style.Name) */")
        foreach ($line in Get-Content -LiteralPath $style.FullName -Encoding UTF8) {
          if ($line.Trim()) { $lines.Add("      $line") } else { $lines.Add("") }
        }
      }
      $lines.Add('  `; }')
    }
    $lines.Add("  // BEGIN $file")
    foreach ($line in Get-Content -LiteralPath $path -Encoding UTF8) {
      $lines.Add($line)
    }
    $lines.Add("  // END $file")
  }

  $lines.Add("})();")
  [System.IO.File]::WriteAllText($OutputPath, ($lines -join [Environment]::NewLine) + [Environment]::NewLine, [System.Text.UTF8Encoding]::new($false))
}

Join-SourceBundle `
  -OutputPath (Join-Path $root "src\content.js") `
  -EditHint "Edit module sources under src/content instead." `
  -Files @(
    "src\shared\constants.js",
    "src\shared\normalizers.js",
    "src\shared\workshop-signing.js",
    "src\content\state.js",
    "src\content\layout-style.js",
    "src\content\hot-search-sidebar.js",
    "src\content\hot-search-api.js",
    "src\content\request-context.js",
    "src\content\api-signing.js",
    "src\content\message-normalizer.js",
    "src\content\comment-renderer.js",
    "src\content\comment-cache.js",
    "src\content\image-viewer.js",
    "src\content\emoji-picker.js",
    "src\content\reply-form.js",
    "src\content\comment-preview.js",
    "src\content\feed.js",
    "src\content\ai-summary.js",
    "src\content\feed-actions.js",
    "src\content\settings-state.js",
    "src\content\settings-renderers.js",
    "src\content\settings-shell.js",
    "src\content\ai-settings-actions.js",
    "src\content\settings-mount.js",
    "src\content\favorite-browser.js",
    "src\content\browse-history.js",
    "src\content\header.js",
    "src\content\link-page.js",
    "src\content\navigation.js"
  )

Join-SourceBundle `
  -OutputPath (Join-Path $root "src\background.js") `
  -EditHint "Edit module sources under src/background instead." `
  -Files @(
    "src\shared\constants.js",
    "src\shared\normalizers.js",
    "src\shared\workshop-signing.js",
    "src\background\state.js",
    "src\background\ai-service.js",
    "src\background\dnr-rules.js",
    "src\background\runtime.js"
  )

Join-SourceBundle `
  -OutputPath (Join-Path $root "src\ai-bridge.js") `
  -EditHint "Edit module sources under src/ai-bridge and src/shared instead." `
  -Files @(
    "src\shared\constants.js",
    "src\shared\normalizers.js",
    "src\ai-bridge\bridge.js"
  )

foreach ($entry in "content.js", "background.js", "ai-bridge.js", "options/options.js") {
  & node --check (Join-Path $root "src/$entry")
  if ($LASTEXITCODE -ne 0) { throw "Syntax error in $entry" }
}

Write-Host "Generated src/content.js, src/background.js and src/ai-bridge.js"
