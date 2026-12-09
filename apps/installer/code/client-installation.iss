var
  ClientServerPage: TWizardPage;
  ClientHostEdit: TNewEdit;
  ClientPortEdit: TNewEdit;
  ClientStatusLabel: TNewStaticText;
  ClientServerTested: Boolean;

procedure ResetClientServerTest(Sender: TObject);
begin
  ClientServerTested := False;
end;

procedure TestClientServer(Sender: TObject);
var
  Host: string;
  Port: string;
  StatusText: string;
begin
  Host := Trim(ClientHostEdit.Text);
  Port := Trim(ClientPortEdit.Text);
  ClientServerTested := False;
  if not IsValidHost(Host) then
    StatusText := 'Enter only the server IP address or domain, for example 192.168.1.73.'
  else if not IsValidPort(Port) then
    StatusText := 'Frontend port must be a number between 1 and 65535.'
  else if not IsHttpReachable(Host, Port) then
    StatusText := 'Unable to connect to the {#AppName} server. Check the address and frontend port.'
  else
  begin
    ClientServerTested := True;
    StatusText := '{#AppName} server connection successful.';
  end;
  ShowStatus(ClientStatusLabel, StatusText, ClientServerTested);
end;

function ValidateClientPage: Boolean;
begin
  if not ClientServerTested then
    TestClientServer(nil);
  Result := ClientServerTested;
end;

procedure InitializeClientInstallationPage(AfterPageID: Integer);
var
  TestButton: TNewButton;
begin
  ClientServerTested := False;
  ClientServerPage := CreateCustomPage(AfterPageID, 'Server Connection', 'Enter the {#AppName} server address and frontend port.');
  ClientHostEdit := AddField(ClientServerPage, 0, 2, 0, 'Server IP address / domain', DefaultHost);
  ClientPortEdit := AddField(ClientServerPage, 1, 2, 0, 'Frontend port', DefaultFrontendPort);
  TestButton := AddButton(ClientServerPage, 0, 2, 1, 'Test connection');
  TestButton.OnClick := @TestClientServer;
  ClientStatusLabel := AddStatus(ClientServerPage, 2);
  ClientHostEdit.OnChange := @ResetClientServerTest;
  ClientPortEdit.OnChange := @ResetClientServerTest;
end;
