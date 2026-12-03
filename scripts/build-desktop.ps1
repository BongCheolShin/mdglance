# MDGlance Windows Desktop Build Script
$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectDir = Resolve-Path "$scriptDir/.."
Set-Location $projectDir

# Ensure toolchains are in PATH
$env:PATH = "C:\Program Files\nodejs;$HOME\.cargo\bin;$env:PATH"

Write-Host "==> [1/3] Running Frontend Vitest..." -ForegroundColor Cyan
npm test

Write-Host "==> [2/3] Building Frontend Web Distribution..." -ForegroundColor Cyan
npm run build

Write-Host "==> [3/3] Building Tauri Windows Release Bundle (NSIS Installer)..." -ForegroundColor Cyan
npm run tauri build -- --bundles nsis

# Copy to release folder right under project root
$releaseDir = Join-Path $projectDir "release"
if (-not (Test-Path $releaseDir)) {
    New-Item -ItemType Directory -Path $releaseDir -Force | Out-Null
}
Copy-Item "$projectDir/src-tauri/target/release/bundle/nsis/*.exe" $releaseDir -Force

Write-Host "==> Installer copied to: $releaseDir" -ForegroundColor Green
Write-Host "==> Windows Build Completed Successfully!" -ForegroundColor Green
