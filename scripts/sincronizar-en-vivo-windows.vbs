Option Explicit

Dim sistemaArchivos, shell, raizProyecto, comando

Set sistemaArchivos = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")

raizProyecto = sistemaArchivos.GetParentFolderName( _
  sistemaArchivos.GetParentFolderName(WScript.ScriptFullName) _
)

comando = """C:\Program Files\nodejs\node.exe"" --env-file=.env.local " & _
  """scripts\sincronizar-en-vivo.mjs"" --ciclos=4 --intervalo=15"

shell.CurrentDirectory = raizProyecto

' El segundo argumento en 0 oculta completamente la consola. El tercero en
' False permite que el Programador de tareas termine sin esperar al proceso.
shell.Run comando, 0, False
