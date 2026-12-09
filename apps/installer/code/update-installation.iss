var
  UpdatePage: TWizardPage;

procedure InitializeUpdatePage(AfterPageID: Integer);
begin
  UpdatePage := CreateCustomPage(AfterPageID, 'Update Available', '{#AppName} is already installed on this computer.');
  AddInfo(UpdatePage, 0, 2, 0, 'Installed version', InstalledVersion);
  AddInfo(UpdatePage, 1, 2, 0, 'New version', '{#AppVersion}');
  AddHint(UpdatePage, 0, RowTop(2), UpdatePage.SurfaceWidth, ScaleY(64), 'Your configuration, database and license settings are kept.' + #13#10 + 'Running services are stopped, updated and started again automatically.');
end;

procedure ApplyUpdateCaptions;
begin
  if not IsUpdate then
    Exit;
  WizardForm.WelcomeLabel1.Caption := 'Update {#AppName}';
  WizardForm.WelcomeLabel2.Caption := 'This wizard will update {#AppName} from version ' + InstalledVersion + ' to {#AppVersion}.';
  WizardForm.FinishedHeadingLabel.Caption := '{#AppName} has been updated';
end;
