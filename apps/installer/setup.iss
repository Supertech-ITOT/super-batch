#include "code\app-info.iss"

[Code]
#include "code\update-config.iss"
#include "code\installation-type.iss"
#include "code\client-installation.iss"
#include "code\server-installation.iss"
#include "code\application-configuration.iss"
#include "code\nssm-installation.iss"

procedure InitializeWizard;
begin
  IsUpdate := IsUpdateInstallation;
  
  InitializeInstallationTypePage;
  InitializeClientInstallationPage;
  InitializeServerInstallationPage;
 
end;

function ShouldSkipPage(PageID: Integer): Boolean;
begin
  Result := False;

  { During update skip all configuration pages }
  if IsUpdate then
  begin
    if (PageID = ClientServerPage.ID) or
       (PageID = ServerConfigurationPage.ID) then
    begin
      Result := True;
      Exit;
    end;
  end;

  { Normal installation }
  if IsServerInstallation and
     (PageID = ClientServerPage.ID) then
    Result := True;
end;

function NextButtonClick(CurPageID: Integer): Boolean;
begin
  Result := True;

  { Server ports }
  if (CurPageID = ServerConfigurationPage.ID) and
     not ServerPortsTested then
  begin
    MsgBox(
      'Please test the backend and frontend ports before continuing.',
      mbError,
      MB_OK
    );
    Result := False;
    Exit;
  end;

  { Client server connection }
  if (CurPageID = ClientServerPage.ID) and
     not ClientServerTested then
  begin
    MsgBox(
      'Please test the SuperBatch server connection successfully before continuing.',
      mbError,
      MB_OK
    );
    Result := False;
    Exit;
  end;

end;

procedure CurStepChanged(CurStep: TSetupStep);
begin
  if not IsServerInstallation then
    Exit;

  if CurStep = ssPostInstall then
  begin
    { Fresh installation only }
    if not IsUpdate then
      CreateApplicationProperties;

    { Fresh installation + update }
    UpdateFrontendConfig;
    InstallSuperBatchServices;
  end;
end;

function GetHost(Param: string): string;
begin
  if IsServerInstallation then
    Result := Trim(ServerIPEdit.Text)
  else
    Result := Trim(ClientServerURLEdit.Text);
end;

function GetPort(Param: string): string;
begin
  if IsServerInstallation then
    Result := Trim(FrontendPortEdit.Text)
  else
    Result := Trim(ClientServerPortEdit.Text);
end;

[Files]
  
Source: "dist\backend\superbatch-backend.jar"; \
    DestDir: "{app}\backend"; \
    Flags: ignoreversion; \
    Check: IsServerInstallation

Source: "dist\backend\application.properties"; \
    DestDir: "{app}\backend"; \
    Flags: onlyifdoesntexist; \
    Check: IsServerInstallation

Source: "dist\frontend\*"; \
    DestDir: "{app}\frontend"; \
    Flags: recursesubdirs createallsubdirs; \
    Check: IsServerInstallation

Source: "dist\java\*"; \
    DestDir: "{app}\java"; \
    Flags: recursesubdirs createallsubdirs; \
    Check: IsServerInstallation

Source: "dist\node\*"; \
    DestDir: "{app}\node"; \
    Flags: recursesubdirs createallsubdirs; \
    Check: IsServerInstallation

Source: "dist\nssm\nssm.exe"; \
    DestDir: "{app}\nssm"; \
    Flags: ignoreversion; \
    Check: IsServerInstallation

Source: "dist\desktop\*"; \
    DestDir: "{app}\desktop"; \
    Flags: recursesubdirs createallsubdirs; \

[Run]

Filename: "{cmd}"; \
Parameters: "/C setx HOSTNAME ""{code:GetHost}"" /M"; \
Flags: runhidden waituntilterminated; \
Check: IsNotUpdate

Filename: "{cmd}"; \
Parameters: "/C setx PORT ""{code:GetPort}"" /M"; \
Flags: runhidden waituntilterminated; \
Check: IsNotUpdate

; Generate Base64 256-bit JWT Secret
Filename: "powershell.exe"; \
Parameters: "-NoProfile -ExecutionPolicy Bypass -Command ""$bytes = New-Object byte[] 32; $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create(); $rng.GetBytes($bytes); $secret = [Convert]::ToBase64String($bytes); [Environment]::SetEnvironmentVariable('JWT_SECRET', $secret, 'Machine'); $rng.Dispose()"""; \
Flags: runhidden waituntilterminated; \
Check: IsServerInstallation and IsNotUpdate

; Generate Base64 256-bit OPC UA encryption key
Filename: "powershell.exe"; \
Parameters: "-NoProfile -ExecutionPolicy Bypass -Command ""$bytes = New-Object byte[] 32; $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create(); $rng.GetBytes($bytes); $secret = [Convert]::ToBase64String($bytes); [Environment]::SetEnvironmentVariable('OPCUA_ENCRYPTION_SECRET', $secret, 'Machine'); $rng.Dispose()"""; \
Flags: runhidden waituntilterminated; \
Check: IsServerInstallation and IsNotUpdate

; Generate Base64 256-bit Gateway Internal Secret
Filename: "powershell.exe"; \
Parameters: "-NoProfile -ExecutionPolicy Bypass -Command ""$bytes = New-Object byte[] 32; $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create(); $rng.GetBytes($bytes); $secret = [Convert]::ToBase64String($bytes); [Environment]::SetEnvironmentVariable('GATEWAY_INTERNAL_SECRET', $secret, 'Machine'); $rng.Dispose()"""; \
Flags: runhidden waituntilterminated; \
Check: IsServerInstallation and IsNotUpdate

Filename: "{cmd}"; \
Parameters: "/C setx DB_URL ""jdbc:postgresql://localhost:5432/superbatch"" /M"; \
Flags: runhidden waituntilterminated; \
Check: IsServerInstallation and IsNotUpdate

Filename: "{cmd}"; \
Parameters: "/C setx DB_USERNAME ""postgres"" /M"; \
Flags: runhidden waituntilterminated; \
Check: IsServerInstallation and IsNotUpdate

Filename: "{cmd}"; \
Parameters: "/C setx DB_PASSWORD ""root"" /M"; \
Flags: runhidden waituntilterminated; \
Check: IsServerInstallation and IsNotUpdate

Filename: "{cmd}"; \
Parameters: "/C setx JWT_EXP ""86400000"" /M"; \
Flags: runhidden waituntilterminated; \
Check: IsServerInstallation and IsNotUpdate

Filename: "{cmd}"; \
Parameters: "/C setx LICENSE_SERVER_URL ""http://localhost:8081"" /M"; \
Flags: runhidden waituntilterminated; \
Check: IsServerInstallation and IsNotUpdate

Filename: "{cmd}"; \
Parameters: "/C setx LICENSE_PUBLIC_KEY ""MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAnrAnCKRTPo37G6zCXFZj86BIq//bkP3PpMqXGf16seps5wzkXGCvoYxvdhbQTVd5Etf7CSis3BIfOpXTity/24Ei9TitEThVjNxoauc9fAXGbh07zWaFBhg2bz2rgwFlL3wyYPx2LbrLyR6J5lBUuvpZEm7LVvoQysB9iYc5lVXofVdyE2zEgXO2o2vuxXqlbKj8pPJnpLgRRTcfg8L3VYHG/+vYIwA+g2WYUw/x9aLtKhSUVVeP3qoizzGwiJCfp3QxY6nT7CMzT2ssPMD6wygemadn3sKQ+dofIEyeHvEV9Y3W201TGvepvMKJeFuMdXSC3SbhLuP5Hj+edDMrlwIDAQAB"" /M"; \
Flags: runhidden waituntilterminated; \
Check: IsServerInstallation and IsNotUpdate

[Icons]

Name: "{autodesktop}\SuperBatch"; \
Filename: "{app}\desktop\SuperBatch.exe"; \
WorkingDir: "{app}\desktop"; \

