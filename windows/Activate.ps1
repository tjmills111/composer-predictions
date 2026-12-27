function Invoke-CodexPackageActivation([string]$AppId,[string]$Arguments){
  if(-not ('CodexPackageActivation' -as [type])){
    Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
[ComImport, Guid("2e941141-7f97-4756-ba1d-9decde894a3d"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface ICodexApplicationActivationManager {
  [PreserveSig] int ActivateApplication([MarshalAs(UnmanagedType.LPWStr)] string appId, [MarshalAs(UnmanagedType.LPWStr)] string arguments, uint options, out uint processId);
}
public static class CodexPackageActivation {
  public static uint Launch(string appId, string arguments) {
    object manager=Activator.CreateInstance(Type.GetTypeFromCLSID(new Guid("45ba127d-10a8-46ea-8ab7-56ea9078943c")));
    try {
      uint pid;
      int result=((ICodexApplicationActivationManager)manager).ActivateApplication(appId, arguments, 0, out pid);
      Marshal.ThrowExceptionForHR(result);
      return pid;
    } finally { Marshal.FinalReleaseComObject(manager); }
  }
}
"@
  }
  [CodexPackageActivation]::Launch($AppId,$Arguments)
}
