var
  DatabasePage: TWizardPage;
  DatabaseHostEdit: TNewEdit;
  DatabasePortEdit: TNewEdit;
  DatabaseNameEdit: TNewEdit;
  DatabaseUserEdit: TNewEdit;
  DatabasePasswordEdit: TNewEdit;
  DatabaseStatusLabel: TNewStaticText;
  DatabaseReady: Boolean;

function DatabaseHost: string;
begin
  Result := Trim(DatabaseHostEdit.Text);
end;

function DatabasePort: string;
begin
  Result := Trim(DatabasePortEdit.Text);
end;

function DatabaseName: string;
begin
  Result := Lowercase(Trim(DatabaseNameEdit.Text));
end;

function DatabaseUser: string;
begin
  Result := Trim(DatabaseUserEdit.Text);
end;

function GetDbUrl(Param: string): string;
begin
  Result := 'jdbc:postgresql://' + DatabaseHost + ':' + DatabasePort + '/' + DatabaseName;
end;

function GetDbUser(Param: string): string;
begin
  Result := DatabaseUser;
end;

function GetDbPassword(Param: string): string;
begin
  Result := DatabasePasswordEdit.Text;
end;

function PasswordFilePath: string;
begin
  Result := ExpandConstant('{tmp}\pgpass.conf');
end;

procedure WritePasswordFile;
var
  Password: string;
begin
  Password := DatabasePasswordEdit.Text;
  StringChangeEx(Password, '\', '\\', True);
  StringChangeEx(Password, ':', '\:', True);
  SaveStringToFile(PasswordFilePath, '*:*:*:' + DatabaseUser + ':' + Password + #13#10, False);
end;

function FindPsqlInFolder(const RootFolder: string): string;
var
  SearchRecord: TFindRec;
  BestVersion: Integer;
  FolderVersion: Integer;
  Candidate: string;
begin
  Result := '';
  BestVersion := -1;
  if FindFirst(RootFolder + '\*', SearchRecord) then
  try
    repeat
      FolderVersion := StrToIntDef(SearchRecord.Name, 0);
      Candidate := RootFolder + '\' + SearchRecord.Name + '\bin\psql.exe';
      if (FolderVersion > BestVersion) and FileExists(Candidate) then
      begin
        BestVersion := FolderVersion;
        Result := Candidate;
      end;
    until not FindNext(SearchRecord);
  finally
    FindClose(SearchRecord);
  end;
end;

function FindPsql: string;
begin
  Result := FileSearch('psql.exe', GetEnv('PATH'));
  if Result = '' then
    Result := FindPsqlInFolder(ExpandConstant('{commonpf64}\PostgreSQL'));
  if Result = '' then
    Result := FindPsqlInFolder(ExpandConstant('{commonpf32}\PostgreSQL'));
end;

function RunPsql(const PsqlPath, Arguments: string; var Output: string): Boolean;
var
  OutputPath: string;
begin
  OutputPath := ExpandConstant('{tmp}\psql-output.txt');
  DeleteFile(OutputPath);
  Result := RunCommandShell('set "PGCONNECT_TIMEOUT=5" && set "PGPASSFILE=' + PasswordFilePath + '" && "' + PsqlPath + '" -w -h ' + DatabaseHost + ' -p ' + DatabasePort + ' -U ' + DatabaseUser + ' ' + Arguments + ' > "' + OutputPath + '" 2>&1') = 0;
  Output := ReadTextFile(OutputPath);
end;

function ValidateDatabaseInputs(var StatusText: string): Boolean;
begin
  Result := False;
  if not IsValidHost(DatabaseHost) then
    StatusText := 'Enter a valid database host.'
  else if not IsValidPort(DatabasePort) then
    StatusText := 'Database port must be a number between 1 and 65535.'
  else if not IsValidIdentifier(DatabaseName) then
    StatusText := 'Database name may contain only letters, digits and underscores and cannot start with a digit.'
  else if not IsValidUserName(DatabaseUser) then
    StatusText := 'Enter a valid database user name.'
  else
    Result := True;
end;

function EnsureDatabase(var StatusText: string): Boolean;
var
  PsqlPath: string;
  Output: string;
begin
  Result := False;
  if not ValidateDatabaseInputs(StatusText) then
    Exit;
  PsqlPath := FindPsql;
  if PsqlPath = '' then
  begin
    StatusText := 'psql.exe was not found. Install the PostgreSQL client tools or add the PostgreSQL bin folder to PATH.';
    Exit;
  end;
  WritePasswordFile;
  try
    if not RunPsql(PsqlPath, '-d postgres -tAc "SELECT 1"', Output) then
      StatusText := 'Unable to connect to PostgreSQL. ' + Copy(Output, 1, 200)
    else
    begin
      RunPsql(PsqlPath, '-d postgres -tAc "SELECT 1 FROM pg_database WHERE datname=''' + DatabaseName + '''"', Output);
      if Output = '1' then
      begin
        StatusText := 'Connected. Database "' + DatabaseName + '" already exists.';
        Result := True;
      end
      else if RunPsql(PsqlPath, '-d postgres -c "CREATE DATABASE ' + DatabaseName + '"', Output) then
      begin
        StatusText := 'Connected. Database "' + DatabaseName + '" was created.';
        Result := True;
      end
      else
        StatusText := 'Could not create database "' + DatabaseName + '". ' + Copy(Output, 1, 200);
    end;
  finally
    DeleteFile(PasswordFilePath);
  end;
end;

procedure ResetDatabaseReady(Sender: TObject);
begin
  DatabaseReady := False;
end;

procedure PrepareDatabase(Sender: TObject);
var
  StatusText: string;
begin
  DatabaseReady := EnsureDatabase(StatusText);
  ShowStatus(DatabaseStatusLabel, StatusText, DatabaseReady);
end;

function ValidateDatabasePage: Boolean;
begin
  if not DatabaseReady then
    PrepareDatabase(nil);
  Result := DatabaseReady;
end;

procedure InitializeDatabasePage(AfterPageID: Integer);
var
  ConnectButton: TNewButton;
begin
  DatabaseReady := False;
  DatabasePage := CreateCustomPage(AfterPageID, 'Database', 'Connect to PostgreSQL. The {#AppName} database is created if it does not exist.');
  DatabaseHostEdit := AddField(DatabasePage, 0, 2, 0, 'Database host', DefaultHost);
  DatabasePortEdit := AddField(DatabasePage, 1, 2, 0, 'Database port', DefaultDatabasePort);
  DatabaseNameEdit := AddField(DatabasePage, 0, 2, 1, 'Database name', DefaultDatabaseName);
  DatabaseUserEdit := AddField(DatabasePage, 1, 2, 1, 'User name', DefaultDatabaseUser);
  DatabasePasswordEdit := AddField(DatabasePage, 0, 2, 2, 'Password', '');
  DatabasePasswordEdit.PasswordChar := '*';
  ConnectButton := AddButton(DatabasePage, 1, 2, 2, 'Connect and prepare');
  ConnectButton.OnClick := @PrepareDatabase;
  DatabaseStatusLabel := AddStatus(DatabasePage, 3);
  DatabaseHostEdit.OnChange := @ResetDatabaseReady;
  DatabasePortEdit.OnChange := @ResetDatabaseReady;
  DatabaseNameEdit.OnChange := @ResetDatabaseReady;
  DatabaseUserEdit.OnChange := @ResetDatabaseReady;
  DatabasePasswordEdit.OnChange := @ResetDatabaseReady;
end;
