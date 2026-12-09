procedure SaveSetting(const Name, Value: string);
begin
  RegWriteStringValue(HKLM, SettingsRegistryKey, Name, Value);
end;

function LoadSetting(const Name, DefaultValue: string): string;
begin
  if not RegQueryStringValue(HKLM, SettingsRegistryKey, Name, Result) then
    Result := DefaultValue;
end;
