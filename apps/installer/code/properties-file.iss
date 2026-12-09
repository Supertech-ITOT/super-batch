procedure SetPropertyValue(const FileName, Key, Value: string);
var
  Lines: TArrayOfString;
  Probe: string;
  Prefix: string;
  Index: Integer;
  IsFound: Boolean;
begin
  Prefix := Key + '=';
  IsFound := False;
  if not FileExists(FileName) or not LoadStringsFromFile(FileName, Lines) then
    SetArrayLength(Lines, 0);
  for Index := 0 to GetArrayLength(Lines) - 1 do
  begin
    Probe := Trim(Lines[Index]);
    StringChangeEx(Probe, ' ', '', True);
    if Pos(Prefix, Probe) = 1 then
    begin
      Lines[Index] := Prefix + Value;
      IsFound := True;
    end;
  end;
  if not IsFound then
  begin
    Index := GetArrayLength(Lines);
    SetArrayLength(Lines, Index + 1);
    Lines[Index] := Prefix + Value;
  end;
  SaveStringsToFile(FileName, Lines, False);
end;
