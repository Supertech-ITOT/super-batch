[Registry]
Root: HKLM; Subkey: "{#SettingsKey}"; Flags: uninsdeletekey
Root: HKLM; Subkey: "{#EnvironmentKey}"; ValueType: string; ValueName: "HOSTNAME"; ValueData: "{code:GetHost}"; Flags: uninsdeletevalue; Check: IsFreshInstall
Root: HKLM; Subkey: "{#EnvironmentKey}"; ValueType: string; ValueName: "PORT"; ValueData: "{code:GetPort}"; Flags: uninsdeletevalue; Check: IsFreshInstall
Root: HKLM; Subkey: "{#EnvironmentKey}"; ValueType: string; ValueName: "DB_URL"; ValueData: "{code:GetDbUrl}"; Flags: uninsdeletevalue; Check: IsFreshServerInstall
Root: HKLM; Subkey: "{#EnvironmentKey}"; ValueType: string; ValueName: "DB_USERNAME"; ValueData: "{code:GetDbUser}"; Flags: uninsdeletevalue; Check: IsFreshServerInstall
Root: HKLM; Subkey: "{#EnvironmentKey}"; ValueType: string; ValueName: "DB_PASSWORD"; ValueData: "{code:GetDbPassword}"; Flags: uninsdeletevalue; Check: IsFreshServerInstall
Root: HKLM; Subkey: "{#EnvironmentKey}"; ValueType: string; ValueName: "JWT_EXP"; ValueData: "86400000"; Flags: uninsdeletevalue; Check: IsFreshServerInstall
Root: HKLM; Subkey: "{#EnvironmentKey}"; ValueType: string; ValueName: "LICENSE_SERVER_URL"; ValueData: "http://localhost:8081"; Flags: uninsdeletevalue; Check: IsFreshServerInstall
Root: HKLM; Subkey: "{#EnvironmentKey}"; ValueType: string; ValueName: "LICENSE_PUBLIC_KEY"; ValueData: "{#LicensePublicKey}"; Flags: uninsdeletevalue; Check: IsFreshServerInstall
