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
  RunPowerShell('foreach ($name in ''JWT_SECRET'',''OPCUA_ENCRYPTION_SECRET'',''GATEWAY_INTERNAL_SECRET'') { $bytes = New-Object byte[] 32; $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create(); $rng.GetBytes($bytes); [Environment]::SetEnvironmentVariable($name, [Convert]::ToBase64String($bytes), ''Machine''); $rng.Dispose() }');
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
begin
  SetPropertyValue(ExpandConstant('{app}\frontend\.env.production'), 'BACKEND_URL', 'http://' + GetHost('') + ':' + GetBackendPort);
end;
