#define EnvLine(VarName, VarData, Condition) \
  "Root: HKLM; Subkey: """ + EnvironmentKey + """; ValueType: string; ValueName: """ + VarName + """; ValueData: """ + VarData + """; Flags: uninsdeletevalue; Check: " + Condition

#define EnvCode(VarName, Func, Condition) \
  EnvLine(VarName, "{code:" + Func + "}", Condition)

[Registry]
Root: HKLM; Subkey: "{#SettingsKey}"; Flags: uninsdeletekey
{#EnvCode("HOSTNAME", "GetHost", "IsFreshInstall")}
{#EnvCode("PORT", "GetPort", "IsFreshInstall")}
{#EnvCode("DB_URL", "GetDbUrl", "IsFreshServerInstall")}
{#EnvCode("DB_USERNAME", "GetDbUser", "IsFreshServerInstall")}
{#EnvCode("DB_PASSWORD", "GetDbPassword", "IsFreshServerInstall")}
{#EnvLine("JWT_EXP", "86400000", "IsFreshServerInstall")}
{#EnvLine("LICENSE_SERVER_URL", "http://localhost:8081", "IsFreshServerInstall")}
{#EnvLine("LICENSE_PUBLIC_KEY", LicensePublicKey, "IsFreshServerInstall")}
{#EnvCode("CORS_ALLOWED_ORIGINS", "GetCorsOrigins", "IsFreshServerInstall")}
Root: HKLM; Subkey: "{#EnvironmentKey}"; ValueType: string; ValueName: "LOG_DIR"; ValueData: "{commonappdata}\{#CompanyName}\{#AppName}\logs"; Flags: uninsdeletevalue; Check: IsFreshServerInstall