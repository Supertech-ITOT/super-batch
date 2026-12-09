var
  ServerConfigurationPage: TWizardPage;
  ServerIPEdit: TNewEdit;
  BackendPortEdit: TNewEdit;
  FrontendPortEdit: TNewEdit;
  ServerStatusLabel: TNewStaticText;
  ServerPortsTested: Boolean;

procedure ResetServerPortsTest(Sender: TObject);
begin
  ServerPortsTested := False;
end;

function ValidateServerPorts(var StatusText: string): Boolean;
var
  BackendPort: string;
  FrontendPort: string;
begin
  Result := False;
  BackendPort := Trim(BackendPortEdit.Text);
  FrontendPort := Trim(FrontendPortEdit.Text);
  if not IsValidHost(Trim(ServerIPEdit.Text)) then
    StatusText := 'Enter a valid server IP address or host name.'
  else if not IsValidPort(BackendPort) then
    StatusText := 'Backend port must be a number between 1 and 65535.'
  else if not IsValidPort(FrontendPort) then
    StatusText := 'Frontend port must be a number between 1 and 65535.'
  else if BackendPort = FrontendPort then
    StatusText := 'Backend and frontend ports must be different.'
  else if not IsPortFree(BackendPort) then
    StatusText := 'Backend port ' + BackendPort + ' is already in use.'
  else if not IsPortFree(FrontendPort) then
    StatusText := 'Frontend port ' + FrontendPort + ' is already in use.'
  else
  begin
    StatusText := 'Ports are available. Backend: ' + BackendPort + ', Frontend: ' + FrontendPort + '.';
    Result := True;
  end;
end;

procedure TestServerPorts(Sender: TObject);
var
  StatusText: string;
begin
  ServerPortsTested := ValidateServerPorts(StatusText);
  ShowStatus(ServerStatusLabel, StatusText, ServerPortsTested);
end;

function ValidateServerPage: Boolean;
begin
  if not ServerPortsTested then
    TestServerPorts(nil);
  Result := ServerPortsTested;
end;

procedure InitializeServerInstallationPage(AfterPageID: Integer);
var
  TestButton: TNewButton;
begin
  ServerPortsTested := False;
  ServerConfigurationPage := CreateCustomPage(AfterPageID, 'Server Configuration', 'Set the address and ports used by the {#AppName} services.');
  ServerIPEdit := AddField(ServerConfigurationPage, 0, 1, 0, 'Server IP address', DefaultHost);
  BackendPortEdit := AddField(ServerConfigurationPage, 0, 2, 1, 'Backend port', DefaultBackendPort);
  FrontendPortEdit := AddField(ServerConfigurationPage, 1, 2, 1, 'Frontend port', DefaultFrontendPort);
  TestButton := AddButton(ServerConfigurationPage, 0, 2, 2, 'Test ports');
  TestButton.OnClick := @TestServerPorts;
  ServerStatusLabel := AddStatus(ServerConfigurationPage, 3);
  ServerIPEdit.OnChange := @ResetServerPortsTest;
  BackendPortEdit.OnChange := @ResetServerPortsTest;
  FrontendPortEdit.OnChange := @ResetServerPortsTest;
end;
