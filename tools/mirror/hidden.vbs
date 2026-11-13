' Runs "mirror.cmd pull" with no window, so the hourly task never flashes a console.
Dim fso, here
Set fso = CreateObject("Scripting.FileSystemObject")
here = fso.GetParentFolderName(WScript.ScriptFullName)
CreateObject("WScript.Shell").Run "cmd /c """"" & here & "\mirror.cmd"" pull""", 0, False
