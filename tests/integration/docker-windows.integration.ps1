# Ejecutar en un proceso nuevo con la instalacion habitual ya preparada.
# No inicia contenedores ni cambia la configuracion del motor.
#Requires -Version 5.1
$ErrorActionPreference = 'Stop'
$activate = "$PSScriptRoot\..\..\scripts\docker-windows.ps1"
# Un segundo destino no debe acabar oculto por la activacion.
if ($env:DOCKER_CONTEXT) { throw 'Abre una consola sin DOCKER_CONTEXT.' }
$originalPath = $env:Path
try {
    $env:DOCKER_CONTEXT = 'itera-prueba'
    try {
        & $activate
        throw 'Se acepto un contexto distinto.'
    } catch {
        if ($_.Exception.Message -notlike 'Revisa DOCKER_CONTEXT *') { throw }
    }
    if ($env:Path -cne $originalPath -or $env:DOCKER_CONTEXT -ne 'itera-prueba') {
        throw 'Se modifico el entorno al rechazar el contexto.'
    }
} finally { Remove-Item Env:DOCKER_CONTEXT }

& $activate
if ((Get-Command docker).Name -ne 'docker.exe' -or $env:DOCKER_HOST -notmatch '^npipe:////\./pipe/(itera-[a-f0-9]{32})$') {
    throw 'La sesion no usa docker.exe con una tuberia privada.'
}
$client = [IO.Pipes.NamedPipeClientStream]::new('.', $Matches[1], [IO.Pipes.PipeDirection]::InOut)
try {
    $client.Connect(3000)
    $acl = $client.GetAccessControl()
    $rules = $acl.GetAccessRules($true, $true, [Security.Principal.SecurityIdentifier])
    if (!$acl.AreAccessRulesProtected -or $rules.Count -ne 1 -or $rules[0].AccessControlType -ne 'Allow' -or
        $rules[0].IdentityReference -ne [Security.Principal.WindowsIdentity]::GetCurrent().User) {
        throw 'La tuberia debe limitarse al usuario actual.'
    }
} finally { $client.Dispose() }

$platforms = docker version --format '{{.Client.Os}}/{{.Server.Os}}'
if ($LASTEXITCODE -or $platforms -ne 'windows/linux') { throw 'Se esperaba un cliente Windows y un motor Linux.' }
$volumes = docker volume ls --format '{{.Name}}'
if ($LASTEXITCODE) { throw 'No se pudieron consultar los volumenes.' }
foreach ($file in 'compose.yaml', 'compose.dev.yaml') {
    # No mostrar config: contiene credenciales de la instalacion.
    $config = docker compose -f $file config --format json | ConvertFrom-Json
    if ($LASTEXITCODE -or $config.name -ne 'itera' -or $config.services.app.build.context -ne (Get-Location).Path) {
        throw "Proyecto o contexto incorrecto en $file."
    }
    $expected = @('database-data', 'local-mail', 'piston-packages')
    if ($file -eq 'compose.dev.yaml') { $expected += 'dev-profiles' }
    if (Compare-Object $expected $config.volumes.PSObject.Properties.Name) { throw "Volumenes inesperados en $file." }
    foreach ($key in $expected) {
        $name = 'itera_' + $key
        # El primer arranque de desarrollo crea el volumen de perfiles.
        if ($config.volumes.$key.name -ne $name -or ($key -ne 'dev-profiles' -and $volumes -notcontains $name)) {
            throw "Revisa el volumen $name."
        }
    }
    $app = $config.services.app
    if ($app.volumes.type -contains 'bind' -or $app.ports.Count -ne 1 -or $app.ports[0].host_ip -ne '127.0.0.1' -or
        $app.ports[0].published -ne '3000' -or $config.services.database.ports) {
        throw 'Revisa los montajes o los puertos de app y database.'
    }
    if ($file -eq 'compose.dev.yaml') {
        foreach ($folder in 'src','public') {
            $rule = @($app.develop.watch | Where-Object { $_.path -eq (Join-Path $PWD $folder) })
            if ($rule.Count -ne 1 -or $rule[0].action -ne 'sync' -or $rule[0].target -ne "/app/$folder") {
                throw "No se conserva la ruta Windows -> Linux de $folder."
            }
        }
    } elseif ($app.develop) { throw 'El uso diario no debe activar Watch.' }
}
Write-Host 'Cliente, tuberia, motor, proyecto, volumenes y rutas de Watch correctos.'
