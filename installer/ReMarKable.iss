#define MyAppName "ReMarKable"
#define MyAppVersion "1.0.0"
#define MyAppPublisher "Harshvardhan R"
#define MyAppURL "https://remarkable-4-rmk.web.app/"
#define MyAppExeName "ReMarKable.url"

[Setup]
AppId={{7F2E4C0B-7E0C-4F1C-A8C5-REMARKABLE001}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppPublisher={#MyAppPublisher}
AppPublisherURL={#MyAppURL}
AppSupportURL={#MyAppURL}
AppUpdatesURL={#MyAppURL}
DefaultDirName={autopf}\{#MyAppName}
DefaultGroupName={#MyAppName}
OutputDir=output
OutputBaseFilename=ReMarKable-Setup
Compression=lzma
SolidCompression=yes
WizardStyle=modern
Uninstallable=yes

[Files]
Source: "ReMarKable.url"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{group}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"
Name: "{autodesktop}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"

[Run]
Filename: "{app}\{#MyAppExeName}"; Description: "Launch {#MyAppName}"; Flags: postinstall shellexec skipifsilent
