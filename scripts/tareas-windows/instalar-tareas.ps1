# Registra las tareas programadas de Nandegol en Windows.
#
#   powershell -ExecutionPolicy Bypass -File scripts\tareas-windows\instalar-tareas.ps1
#   powershell -ExecutionPolicy Bypass -File scripts\tareas-windows\instalar-tareas.ps1 -Quitar
#
# Se ejecuta como el usuario actual y solo cuando hay sesion iniciada, porque el
# servidor de desarrollo tambien corre asi. En la VPS se usan unidades systemd;
# ver docs/despliegue-vps.md.

param([switch]$Quitar)

$ErrorActionPreference = "Stop"

$raiz = (Resolve-Path "$PSScriptRoot\..\..").Path
$node = (Get-Command node).Source

$tareas = @(
    @{
        Nombre      = "Nandegol - respaldo diario"
        Descripcion = "Respaldo de MySQL con rotacion de los ultimos 7."
        Script      = "scripts\respaldar-mysql.mjs"
        Argumentos  = ""
        # De madrugada: el volcado usa --single-transaction y no bloquea, pero
        # conviene igual el momento de menor trafico.
        Disparador  = { New-ScheduledTaskTrigger -Daily -At 3:30am }
    },
    @{
        Nombre      = "Nandegol - verificar respaldo"
        Descripcion = "Restaura el respaldo en una base temporal y compara los conteos."
        Script      = "scripts\respaldar-mysql.mjs"
        Argumentos  = "--verificar"
        # Semanal: un respaldo que nunca se restauro no es un respaldo.
        Disparador  = { New-ScheduledTaskTrigger -Weekly -DaysOfWeek Sunday -At 4:30am }
    },
    @{
        Nombre      = "Nandegol - ciclo diario"
        Descripcion = "Refresca el fixture y abre la ventana de alineaciones."
        Script      = "scripts\procesar-ciclo-diario.mjs"
        Argumentos  = ""
        # Cada 15 minutos: es el intervalo que garantiza entrar en la ventana de
        # alineaciones, que dura 30 minutos.
        Disparador  = {
            $t = New-ScheduledTaskTrigger -Once -At (Get-Date).Date.AddMinutes(2) `
                -RepetitionInterval (New-TimeSpan -Minutes 15)
            $t
        }
    },
    @{
        Nombre      = "Nandegol - cola de sincronizacion"
        Descripcion = "Procesa los trabajos encolados."
        Script      = "scripts\procesar-cola.mjs"
        Argumentos  = "--max 3"
        Disparador  = {
            $t = New-ScheduledTaskTrigger -Once -At (Get-Date).Date.AddMinutes(7) `
                -RepetitionInterval (New-TimeSpan -Minutes 10)
            $t
        }
    },
    @{
        Nombre      = "Nandegol - limpieza de datos operativos"
        Descripcion = "Aplica retencion a bitacoras, sesiones e intentos."
        Script      = "scripts\limpiar-datos-operativos.mjs"
        Argumentos  = ""
        Disparador  = { New-ScheduledTaskTrigger -Daily -At 5:00am }
    }
)

foreach ($tarea in $tareas) {
    $existente = Get-ScheduledTask -TaskName $tarea.Nombre -ErrorAction SilentlyContinue
    if ($existente) {
        Unregister-ScheduledTask -TaskName $tarea.Nombre -Confirm:$false
        "quitada: $($tarea.Nombre)"
    }
    if ($Quitar) { continue }

    $argumentos = "--env-file=.env.local `"$($tarea.Script)`""
    if ($tarea.Argumentos) { $argumentos += " $($tarea.Argumentos)" }

    $accion = New-ScheduledTaskAction -Execute $node -Argument $argumentos -WorkingDirectory $raiz
    $disparador = & $tarea.Disparador
    # No se reintenta de inmediato: si la app esta caida, insistir cada minuto no
    # ayuda y llena la bitacora.
    $ajustes = New-ScheduledTaskSettingsSet -StartWhenAvailable `
        -MultipleInstances IgnoreNew `
        -ExecutionTimeLimit (New-TimeSpan -Hours 1)

    Register-ScheduledTask -TaskName $tarea.Nombre -Description $tarea.Descripcion `
        -Action $accion -Trigger $disparador -Settings $ajustes | Out-Null
    "registrada: $($tarea.Nombre)"
}

if (-not $Quitar) {
    ""
    "Tareas registradas. Para ver su estado:"
    "  Get-ScheduledTask -TaskName 'Nandegol*' | Get-ScheduledTaskInfo | Format-Table TaskName, LastRunTime, LastTaskResult"
    ""
    "El ciclo diario y la cola necesitan que el servidor de Nandegol este corriendo:"
    "  llaman a la aplicacion por HTTP, no importan el sincronizador."
}
