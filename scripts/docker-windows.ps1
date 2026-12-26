# Ejecutar en una consola de Windows PowerShell dedicada. Salir de ella revierte el entorno.
#Requires -Version 5.1
param([switch]$InstallClient)

$ErrorActionPreference = 'Stop'
if ($PSVersionTable.PSEdition -ne 'Desktop' -or $env:PROCESSOR_ARCHITECTURE -ne 'AMD64') {
    throw 'Usa Windows PowerShell 5.1 x64.'
}
$root = Split-Path $PSScriptRoot -Parent
$install = Join-Path $env:LOCALAPPDATA 'Programs\IteraDocker'
$docker = Join-Path $install 'docker.exe'
$settings = Join-Path $install 'config'
$plugins = Join-Path $settings 'cli-plugins'
$compose = Join-Path $plugins 'docker-compose.exe'
$buildx = Join-Path $plugins 'docker-buildx.exe'
# Docker 29.10.2 x64 y los assets de docker/compose v5.8.1 y docker/buildx v0.39.1.
$cliHash = 'd58d66ec686881d41e15250569eb7054b108477d0be4fe9dbe7db6b3d17d1eaa'
$composeHash = '7a0e8c884521adfb5dbf7c6250f89172cd7f5cb68ce284c401cc3fe1a116f988'
$buildxHash = '4a665d2c71f6f87a42313cb8847b8e834e2dfb1626a1b57fcdbaacf41a6c8387'

function Confirm-File($path, $sha256) {
    if (!(Test-Path -LiteralPath $path -PathType Leaf) -or (Get-FileHash -Algorithm SHA256 -LiteralPath $path).Hash -ne $sha256) {
        throw "Falta el archivo esperado o no coincide su SHA-256: $path. Consulta 'Cliente de Windows para WSL2' en docs/docker.md."
    }
}
function Get-VerifiedFile($url, $path, $sha256) {
    & "$([Environment]::SystemDirectory)\curl.exe" -q -fsSL --proto '=https' -o "$path.download" $url
    if ($LASTEXITCODE) { throw "No se pudo descargar $url." }
    Confirm-File "$path.download" $sha256
    Move-Item -LiteralPath "$path.download" -Destination $path
}

# Una instalacion existente solo se comprueba. No sobrescribirla ni configurar el motor.
if ($InstallClient -and !(Test-Path -LiteralPath $install)) {
    New-Item -ItemType Directory -Path $install | Out-Null
    New-Item -ItemType Directory -Path $plugins | Out-Null
    $zip = Join-Path $install 'docker-29.10.2.zip'
    Get-VerifiedFile 'https://download.docker.com/win/static/stable/x86_64/docker-29.10.2.zip' $zip '3438bfa948dbdc580c02d2f8679589a3ff18876192ee5ec999275b27a67b54bf'
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $archive = [IO.Compression.ZipFile]::OpenRead($zip)
    try { [IO.Compression.ZipFileExtensions]::ExtractToFile($archive.GetEntry('docker/docker.exe'), $docker) }
    finally { $archive.Dispose() }
    Remove-Item -LiteralPath $zip
    Get-VerifiedFile 'https://github.com/docker/compose/releases/download/v5.8.1/docker-compose-windows-x86_64.exe' $compose $composeHash
    Get-VerifiedFile 'https://github.com/docker/buildx/releases/download/v0.39.1/buildx-v0.39.1.windows-amd64.exe' $buildx $buildxHash
}
Confirm-File $docker $cliHash
Confirm-File $compose $composeHash
Confirm-File $buildx $buildxHash
if ($InstallClient) {
    Write-Host "Cliente Docker verificado en $install."
    return
}

foreach ($name in 'DOCKER_CONTEXT','DOCKER_HOST','DOCKER_CONFIG','DOCKER_TLS','DOCKER_TLS_VERIFY','BUILDX_BUILDER','BUILDKIT_HOST','COMPOSE_FILE','COMPOSE_PROJECT_NAME') {
    if ([Environment]::GetEnvironmentVariable($name)) { throw "Revisa $name antes de iniciar la sesion de Itera." }
}
$distroFile = Join-Path $root '.local\docker-wsl.txt'
$distro = if (Test-Path $distroFile) { (Get-Content -Raw $distroFile).Trim() } else {
    (Get-Content -Raw (Join-Path $root 'docker\cli.json') | ConvertFrom-Json).distribution
}
if ($distro -cnotmatch '\A[a-zA-Z0-9][a-zA-Z0-9._-]*\z') { throw 'Distribucion WSL no valida.' }
$wsl = Join-Path ([Environment]::SystemDirectory) 'wsl.exe'
$expected = & $wsl -d $distro -u root --exec /usr/bin/docker --host unix:///var/run/docker.sock info --format '{{.ID}}'
if ($LASTEXITCODE -or !$expected) { throw "Comprueba el motor en $distro." }
if (!('DockerWslPipe' -as [type])) { Add-Type -Path (Join-Path $PSScriptRoot 'DockerWslPipe.cs') }
$pipe = [DockerWslPipe]::new($distro)
$oldPath = $env:Path
try {
    $env:DOCKER_CONFIG = $settings
    $env:DOCKER_HOST = $pipe.Endpoint
    $env:Path = "$install;$oldPath"
    if ((Get-Command docker).Source -ne $docker) { throw 'Otro comando oculta docker.exe.' }
    $actual = & $docker info --format '{{.ID}}'
    if ($LASTEXITCODE -or !$actual -or $actual -ne $expected) { throw 'No se pudo verificar el mismo motor de Docker.' }
    Write-Host "Docker CLI de Windows conectado al motor de $distro. Cierra esta consola para desconectar."
} catch {
    $pipe.Dispose()
    $env:Path = $oldPath
    Remove-Item Env:DOCKER_HOST, Env:DOCKER_CONFIG -ErrorAction SilentlyContinue
    throw
}
