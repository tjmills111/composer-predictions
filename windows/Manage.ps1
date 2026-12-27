[CmdletBinding()]
param([ValidateSet('Check','Install','Launch','Status','Remove')][string]$Action='Check')
$ErrorActionPreference='Stop'
$programs=[Environment]::GetFolderPath('Programs')
$link=Join-Path $programs 'ChatGPT with ComposerPredictions.com.lnk'
$priorLink=Join-Path $programs 'ChatGPT with Prompt Predictor v42.lnk'
$owner='ComposerPredictions.com - local Windows launcher'
$exe=Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
$arguments='-NoProfile -NonInteractive -WindowStyle Hidden -File "'+$PSCommandPath+'" -Action Launch'
function Get-VerifiedShortcut {
  if(!(Test-Path -LiteralPath $link)){return}
  $item=(New-Object -ComObject WScript.Shell).CreateShortcut($link)
  if($item.Description -cne $owner -or $item.TargetPath -ne $exe -or $item.Arguments -cne $arguments){
    throw 'Shortcut belongs to a different folder. Use its original Manage.ps1 first.'
  }
  return $item
}
function Test-LocalListener {
  $ports=@(Get-NetTCPConnection -State Listen -LocalPort 19227 -ErrorAction SilentlyContinue)
  if(!$ports.Count){return $false}
  if($ports.Count -ne 1 -or $ports[0].LocalAddress -ne '127.0.0.1'){throw 'Unexpected listener. Quit ChatGPT.'}
  $process=Get-Process -Id $ports[0].OwningProcess
  if($process.Path -ne (Join-Path $app.InstallLocation 'app\ChatGPT.exe')){throw 'Another application owns port 19227.'}
  return $true
}
try {
  $shortcut=Get-VerifiedShortcut
  if($Action -eq 'Remove'){
    if(Get-Process ChatGPT -ErrorAction SilentlyContinue){throw 'Fully quit ChatGPT first.'}
    if($shortcut){Remove-Item -LiteralPath $link}
    'Shortcut removed. Local preferences, account binding and release folder retained.'
    return
  }
  if($Action -in 'Check','Install' -and (Test-Path -LiteralPath $priorLink)){
    throw 'Existing v42 shortcut found. Keep using it or follow the update steps in windows/README.md.'
  }
  if([Environment]::OSVersion.Version.Build -lt 22000){throw 'Windows 11 required.'}
  $app=Get-AppxPackage -Name OpenAI.Codex | Sort-Object Version -Descending | Select-Object -First 1
  if(!$app){throw 'ChatGPT desktop not found. Open Codex in the Windows app to use inline drafts.'}
  if($app.PackageFamilyName -cne 'OpenAI.Codex_2p2nqsd0c76g0' -or $app.Architecture -ne 'X64' -or
      $app.SignatureKind -ne 'Store' -or $app.IsDevelopmentMode){
    throw 'Unrecognized package or architecture. Use normal ChatGPT and check ComposerPredictions.com for supported builds.'
  }
  if([string]$app.Version -ne '26.1218.6710.0'){
    throw "This release covers ChatGPT 26.1218.6710.0 (x64). Found $($app.Version). Open ChatGPT normally and check ComposerPredictions.com for updates. Do not downgrade."
  }
  $res=Join-Path $app.InstallLocation 'app\resources'
  $node=Join-Path $res 'cua_node\bin\node.exe'
  $hash=(Get-FileHash -LiteralPath (Join-Path $res 'webview.asar') -Algorithm SHA256).Hash
  if($hash -ne '8E54ADC3B708EADDA820E26873107B793E1C56575CD3CF5752722A67459699F0' -or
     (Get-FileHash -LiteralPath $node -Algorithm SHA256).Hash -ne '27B8025DB4993EECA2E1733D6A269EAC14AFC62F8153366F45BF0E28EDD1C4DA' -or
     (Get-FileHash -LiteralPath (Join-Path $app.InstallLocation 'app\ChatGPT.exe') -Algorithm SHA256).Hash -ne '213E9F9D4ED7AEF6BE06B202E2744950180B738FC3E5D5F1F0E463C344FBC008'){
    throw 'App files differ from the reviewed build. Open ChatGPT normally and check ComposerPredictions.com for updates.'
  }
  $entry=Join-Path $PSScriptRoot 'session.mjs'
  & $node $entry Check
  if($LASTEXITCODE -ne 0){throw 'Package or preferences check failed.'}
  if((Test-Path -LiteralPath (Join-Path $env:LOCALAPPDATA 'GreyPredictionComposer')) -or
     (Test-Path -LiteralPath (Join-Path $env:LOCALAPPDATA 'PromptPredictorPrototype'))){
    throw 'An older or custom installation exists. Leave it intact and use its own instructions.'
  }
  if($Action -in 'Install','Check'){
    if(!$shortcut -and [Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners().Port -contains 19227){throw 'Port 19227 in use.'}
    if($Action -eq 'Install' -and !$shortcut){
      $new=(New-Object -ComObject WScript.Shell).CreateShortcut($link)
      $new.Description=$owner
      $new.TargetPath=$exe
      $new.WorkingDirectory=$PSScriptRoot
      $new.Arguments=$arguments
      $new.IconLocation=(Join-Path $app.InstallLocation 'app\ChatGPT.exe')+',0'
      $new.Save()
      $shortcut=Get-VerifiedShortcut
      if(!$shortcut){throw 'Shortcut not found after installation.'}
    }
    if($shortcut){"Installed at $link"}else{'Compatible build. No shortcut installed.'}
    return
  }
  if(!$shortcut){throw 'Run Install from the extracted folder first.'}
  if($Action -eq 'Launch'){
    if(Get-Process ChatGPT -ErrorAction SilentlyContinue){throw 'Fully quit ChatGPT from the tray first, then open this shortcut again.'}
    if([Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners().Port -contains 19227){throw 'Port 19227 in use.'}
    . (Join-Path $PSScriptRoot 'Activate.ps1')
    [void](Invoke-CodexPackageActivation ($app.PackageFamilyName+'!App') '--remote-debugging-address=127.0.0.1 --remote-debugging-port=19227')
    $deadline=(Get-Date).AddSeconds(30)
    while(!(Test-LocalListener)){
      if((Get-Date) -ge $deadline){throw 'No local app connection.'}
      Start-Sleep -Milliseconds 400
    }
  }
  if(!(Test-LocalListener)){throw 'Open ChatGPT with the dedicated shortcut.'}
  & $node $entry $Action
  if($LASTEXITCODE -ne 0){throw 'Check sign-in, one open window and Show predictions.'}
} catch {
  if($Action -ne 'Launch'){throw}
  [void](New-Object -ComObject WScript.Shell).Popup(($_.Exception.Message+" Fully quit ChatGPT to close local debugging."),30,'ComposerPredictions.com',48)
  exit 1
}
