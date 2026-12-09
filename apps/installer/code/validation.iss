function IsSafeText(const Value, AllowedCharacters: string): Boolean;
var
  Index: Integer;
begin
  Result := Value <> '';
  for Index := 1 to Length(Value) do
    if Pos(Copy(Value, Index, 1), AllowedCharacters) = 0 then
    begin
      Result := False;
      Exit;
    end;
end;

function IsValidHost(const Host: string): Boolean;
begin
  Result := IsSafeText(Host, LowerLetters + UpperLetters + DigitCharacters + '.-');
end;

function IsValidPort(const Port: string): Boolean;
var
  PortNumber: Integer;
begin
  PortNumber := StrToIntDef(Port, 0);
  Result := IsSafeText(Port, DigitCharacters) and (PortNumber >= 1) and (PortNumber <= 65535);
end;

function IsValidIdentifier(const Name: string): Boolean;
begin
  Result := IsSafeText(Name, LowerLetters + DigitCharacters + '_') and (Pos(Copy(Name, 1, 1), DigitCharacters) = 0);
end;

function IsValidUserName(const Name: string): Boolean;
begin
  Result := IsSafeText(Name, LowerLetters + UpperLetters + DigitCharacters + '_.-');
end;

function IsPortFree(const Port: string): Boolean;
begin
  Result := RunPowerShell('if (Get-NetTCPConnection -State Listen -LocalPort ' + Port + ' -ErrorAction SilentlyContinue) { exit 1 } else { exit 0 }') = 0;
end;

function IsHttpReachable(const Host, Port: string): Boolean;
begin
  Result := RunPowerShell('try { Invoke-WebRequest -Uri ''http://' + Host + ':' + Port + ''' -UseBasicParsing -TimeoutSec 5 | Out-Null; exit 0 } catch { if ($_.Exception.Response) { exit 0 } else { exit 1 } }') = 0;
end;
