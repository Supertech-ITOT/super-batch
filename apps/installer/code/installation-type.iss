var
  InstallationTypePage: TWizardPage;
  ServerRadio: TNewRadioButton;
  ClientRadio: TNewRadioButton;

procedure InitializeInstallationTypePage(AfterPageID: Integer);
begin
  InstallationTypePage := CreateCustomPage(AfterPageID, 'Installation Type', 'Choose how you want to install {#AppName}.');
  ServerRadio := AddChoice(InstallationTypePage, 0, 'Server installation', 'Installs the database connection, backend, gateway, frontend and desktop application on this computer.', True);
  ClientRadio := AddChoice(InstallationTypePage, 2, 'Client installation', 'Installs only the desktop application and connects it to an existing {#AppName} server.', False);
end;

function IsServerInstallation: Boolean;
begin
  if IsUpdate then
    Result := LoadSetting('InstallType', InstallTypeServer) = InstallTypeServer
  else
    Result := ServerRadio.Checked;
end;

function IsClientInstallation: Boolean;
begin
  Result := not IsServerInstallation;
end;

function IsFreshServerInstall: Boolean;
begin
  Result := IsFreshInstall and IsServerInstallation;
end;
