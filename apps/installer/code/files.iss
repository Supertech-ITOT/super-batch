[Dirs]
Name: "{app}"; Permissions: users-full
Name: "{commonappdata}\{#CompanyName}\{#AppName}"; Permissions: users-full; Check: IsServerInstallation
Name: "{commonappdata}\{#CompanyName}\{#AppName}\logs"; Permissions: users-full; Check: IsServerInstallation

[Files]
Source: "dist\backend\superbatch-backend.jar"; DestDir: "{app}\backend"; Flags: ignoreversion; Check: IsServerInstallation
Source: "dist\backend\application.properties"; DestDir: "{app}\backend"; Flags: onlyifdoesntexist; Check: IsServerInstallation
Source: "dist\acquisition\superbatch-acquisition.jar"; DestDir: "{app}\acquisition"; Flags: ignoreversion; Check: IsServerInstallation
Source: "dist\acquisition\application.properties"; DestDir: "{app}\acquisition"; Flags: onlyifdoesntexist; Check: IsServerInstallation
Source: "dist\gateway\superbatch-gateway.jar"; DestDir: "{app}\gateway"; Flags: ignoreversion; Check: IsServerInstallation
Source: "dist\gateway\application.properties"; DestDir: "{app}\gateway"; Flags: onlyifdoesntexist; Check: IsServerInstallation
Source: "dist\frontend\*"; DestDir: "{app}\frontend"; Flags: ignoreversion recursesubdirs createallsubdirs; Check: IsServerInstallation
Source: "runtime\java\*"; DestDir: "{app}\java"; Flags: comparetimestamp recursesubdirs createallsubdirs; Check: IsServerInstallation
Source: "runtime\node\*"; DestDir: "{app}\node"; Flags: comparetimestamp recursesubdirs createallsubdirs; Check: IsServerInstallation
Source: "runtime\nssm\nssm.exe"; DestDir: "{app}\nssm"; Flags: ignoreversion; Check: IsServerInstallation
Source: "dist\desktop\*"; DestDir: "{app}\desktop"; Flags: ignoreversion recursesubdirs createallsubdirs
