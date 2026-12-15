$ErrorActionPreference = 'Stop'
Set-Location "$PSScriptRoot/.."
New-Item -ItemType Directory -Force .tools | Out-Null
$compiler = "${env:ProgramFiles(x86)}\Inno Setup 6\ISCC.exe"
dotnet publish windows -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -o dist/app -warnaserror
if ($LASTEXITCODE) {throw 'publish failed'}
& $compiler /Qp windows/installer.iss
if ($LASTEXITCODE) {throw 'installer build failed'}
& $compiler /Qp /DIsolatedTest /Ftest-setup /O"$pwd\.tools" windows/installer.iss
if ($LASTEXITCODE) {throw 'test build failed'}
$dest = Join-Path "$pwd\.tools" ([guid]::NewGuid().ToString())
$setup = Start-Process .tools/test-setup.exe -ArgumentList "/VERYSILENT /SUPPRESSMSGBOXES /NORESTART /DIR=`"$dest`"" -PassThru -WindowStyle Hidden -Wait
if ($setup.ExitCode) {throw 'test install failed'}
foreach ($file in Get-ChildItem web -File) {
    if ((Get-FileHash "$dest/web/$($file.Name)").Hash -ne (Get-FileHash $file.FullName).Hash) {throw $file.Name}
}
$app = Start-Process "$dest/Calendar.exe" -ArgumentList '--smoke' -WindowStyle Hidden -PassThru
if (!$app.WaitForExit(30000) -or $app.ExitCode) {throw 'app smoke test failed'}
Get-Item dist/installer.exe | Select-Object FullName, Length
