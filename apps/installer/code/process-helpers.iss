function RunProgram(const FileName, Parameters: string): Integer;
var
  ExitCode: Integer;
begin
  if Exec(FileName, Parameters, '', SW_HIDE, ewWaitUntilTerminated, ExitCode) then
    Result := ExitCode
  else
    Result := -1;
end;

function RunPowerShell(const Script: string): Integer;
begin
  Result := RunProgram(ExpandConstant('{sys}\WindowsPowerShell\v1.0\powershell.exe'), '-NoProfile -ExecutionPolicy Bypass -Command "' + Script + '"');
end;

function RunCommandShell(const CommandLine: string): Integer;
begin
  Result := RunProgram(ExpandConstant('{cmd}'), '/S /C "' + CommandLine + '"');
end;

function ReadTextFile(const FileName: string): string;
var
  Content: AnsiString;
begin
  Result := '';
  if LoadStringFromFile(FileName, Content) then
    Result := Trim(String(Content));
end;
