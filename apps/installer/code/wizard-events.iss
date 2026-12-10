procedure InitializeWizard;
begin
  DetectInstallation;
  InitializeUpdatePage(wpWelcome);
  InitializeInstallationTypePage(UpdatePage.ID);
  InitializeServerInstallationPage(InstallationTypePage.ID);
  InitializeDatabasePage(ServerConfigurationPage.ID);
  InitializeClientInstallationPage(DatabasePage.ID);
  if IsUpdate then
    LoadInstallationSettings;
  ApplyUpdateCaptions;
end;

function IsConfigurationPage(PageID: Integer): Boolean;
begin
  Result := (PageID = InstallationTypePage.ID) or (PageID = ServerConfigurationPage.ID) or (PageID = DatabasePage.ID) or (PageID = ClientServerPage.ID);
end;

function ShouldSkipPage(PageID: Integer): Boolean;
begin
  if PageID = UpdatePage.ID then
    Result := not IsUpdate
  else if IsConfigurationPage(PageID) and IsUpdate then
    Result := True
  else if (PageID = ServerConfigurationPage.ID) or (PageID = DatabasePage.ID) then
    Result := not IsServerInstallation
  else if PageID = ClientServerPage.ID then
    Result := IsServerInstallation
  else
    Result := False;
end;

procedure CurPageChanged(CurPageID: Integer);
begin
  if IsUpdate and (CurPageID = wpReady) then
    WizardForm.NextButton.Caption := 'Update';
end;

function NextButtonClick(CurPageID: Integer): Boolean;
begin
  Result := True;
  if CurPageID = ServerConfigurationPage.ID then
    Result := ValidateServerPage
  else if CurPageID = DatabasePage.ID then
    Result := ValidateDatabasePage
  else if CurPageID = ClientServerPage.ID then
    Result := ValidateClientPage;
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
var
  StatusText: string;
begin
  Result := '';
  if IsUpdate then
    StopSuperBatchServices
  else if IsServerInstallation then
    if not EnsureDatabase(StatusText) then
      Result := StatusText;
end;

procedure CurStepChanged(CurStep: TSetupStep);
begin
  if CurStep <> ssPostInstall then
    Exit;
  SaveInstallationSettings;
  if not IsServerInstallation then
    Exit;
  if IsFreshInstall then
    CreateMachineSecrets;
  ConfigureGateway;
  ConfigureFrontend;
  InstallSuperBatchServices;
  OpenFirewallPorts(GetPort(''), GetBackendPort);
end;

procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
begin
  if CurUninstallStep = usUninstall then
  begin
    RemoveSuperBatchServices;
    RemoveMachineSecrets;
    CloseFirewallPorts;
  end;
end;
