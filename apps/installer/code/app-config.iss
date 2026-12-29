function GetHost(Param: string): string;
begin
  if IsServerInstallation then
    Result := Trim(ServerIPEdit.Text)
  else
    Result := Trim(ClientHostEdit.Text);
end;

function GetPort(Param: string): string;
begin
  if IsServerInstallation then
    Result := Trim(FrontendPortEdit.Text)
  else
    Result := Trim(ClientPortEdit.Text);
end;

function GetBackendPort: string;
begin
  Result := Trim(BackendPortEdit.Text);
end;

procedure LoadInstallationSettings;
begin
  ServerIPEdit.Text := LoadSetting('Host', DefaultHost);
  ClientHostEdit.Text := ServerIPEdit.Text;
  BackendPortEdit.Text := LoadSetting('BackendPort', DefaultBackendPort);
  FrontendPortEdit.Text := LoadSetting('FrontendPort', DefaultFrontendPort);
  ClientPortEdit.Text := FrontendPortEdit.Text;
end;

procedure SaveInstallationSettings;
begin
  if IsServerInstallation then
  begin
    SaveSetting('InstallType', InstallTypeServer);
    SaveSetting('BackendPort', GetBackendPort);
  end
  else
    SaveSetting('InstallType', InstallTypeClient);
  SaveSetting('Host', GetHost(''));
  SaveSetting('FrontendPort', GetPort(''));
end;

procedure CreateMachineSecrets;
begin
  RunPowerShell('foreach ($name in ''' + SecretNames + '''.Split('','')) { if ([string]::IsNullOrWhiteSpace([Environment]::GetEnvironmentVariable($name, ''Machine''))) { $bytes = New-Object byte[] 32; $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create(); $rng.GetBytes($bytes); [Environment]::SetEnvironmentVariable($name, [Convert]::ToBase64String($bytes), ''Machine''); $rng.Dispose() } }');
end;

procedure RemoveMachineSecrets;
var
  Remaining: string;
  Separator: Integer;
begin
  Remaining := SecretNames + ',';
  while Remaining <> '' do
  begin
    Separator := Pos(',', Remaining);
    RegDeleteValue(HKLM, EnvironmentRegistryKey, Copy(Remaining, 1, Separator - 1));
    Delete(Remaining, 1, Separator);
  end;
end;

procedure ConfigureGateway;
var
  PropertiesPath: string;
begin
  PropertiesPath := ExpandConstant('{app}\gateway\application.properties');
  SetPropertyValue(PropertiesPath, 'server.address', GetHost(''));
  SetPropertyValue(PropertiesPath, 'server.port', GetBackendPort);
end;


procedure ConfigureFrontend;
var
  ConfigPath: string;
  ConfigContent: string;
begin
  ConfigPath := ExpandConstant('{app}\frontend\public\config.js');

  ConfigContent :=
    'window.__SUPERBATCH_CONFIG__ = {' + #13#10 +
    '    API_URL: "http://' + GetHost('') + ':' + GetBackendPort + '/api",' + #13#10 +
    '};' + #13#10;

  if not SaveStringToFile(ConfigPath, ConfigContent, False) then
    RaiseException('Unable to write frontend configuration: ' + ConfigPath);
end;


function GetCorsOrigins(Param: string): string;
begin
  Result := 'http://' + GetHost('') + ':' + GetPort('') + ',http://localhost:' + GetPort('');
end;