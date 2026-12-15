[Setup]
AppId=jp.co.aon.opencalendar
AppName=壁カレ（オープン・ソース版）
AppVersion=0.1.0
AppPublisher=aon-co-jp
DefaultDirName={localappdata}\Programs\OpenCalendar
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
DisableWelcomePage=yes
DisableDirPage=yes
DisableProgramGroupPage=yes
DisableReadyPage=no
DisableFinishedPage=yes
ShowLanguageDialog=no
WizardStyle=modern
UninstallDisplayIcon={app}\Calendar.exe
OutputDir=..\dist
OutputBaseFilename=installer
Compression=lzma2/fast
SolidCompression=yes
#ifdef IsolatedTest
Uninstallable=no
CreateUninstallRegKey=no
#endif

[Languages]
Name: "japanese"; MessagesFile: "compiler:Languages\Japanese.isl"

[Messages]
ReadyLabel1=壁カレ（オープン・ソース版）をインストールします。
ReadyLabel2a=「インストール」を押すと、完了後に壁カレ（オープン・ソース版）が開きます。
ButtonInstall=インストール(&I)

[Files]
Source: "..\dist\app\Calendar.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\dist\app\web\*"; DestDir: "{app}\web"; Flags: ignoreversion recursesubdirs

#ifndef IsolatedTest
[Icons]
Name: "{userprograms}\壁カレ（オープン・ソース版）"; Filename: "{app}\Calendar.exe"

[Run]
Filename: "{app}\Calendar.exe"; Flags: nowait skipifsilent

[UninstallRun]
Filename: "{sys}\reg.exe"; Parameters: "delete HKCU\Software\Microsoft\Windows\CurrentVersion\Run /v OpenCalendar /f"; Flags: runhidden; Check: OwnStartup
#endif

[Code]
function OwnStartup(): Boolean;
var
  Command: String;
begin
  Result := RegQueryStringValue(HKCU, 'Software\Microsoft\Windows\CurrentVersion\Run', 'OpenCalendar', Command)
    and (Command = '"' + ExpandConstant('{app}\Calendar.exe') + '"');
end;

function UpdateReadyMemo(Space, NewLine, UserInfo, DirectoryInfo, TypeInfo, ComponentsInfo, GroupInfo, TasksInfo: String): String;
begin
  Result := 'スタートメニューに「壁カレ（オープン・ソース版）」を追加します。' + NewLine + '自動起動は、インストール後に設定できます。';
end;
