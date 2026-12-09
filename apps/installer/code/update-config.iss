var
  IsUpdate: Boolean;
  InstalledVersion: string;

procedure DetectInstallation;
begin
  IsUpdate := RegKeyExists(HKLM, UninstallRegistryKey);
  InstalledVersion := '';
  if IsUpdate then
    RegQueryStringValue(HKLM, UninstallRegistryKey, 'DisplayVersion', InstalledVersion);
end;

function IsFreshInstall: Boolean;
begin
  Result := not IsUpdate;
end;
