function NssmPath: string;
begin
  Result := ExpandConstant('{app}\nssm\nssm.exe');
end;

procedure RunNssm(const Arguments: string);
begin
  RunProgram(NssmPath, Arguments);
end;

procedure RemoveService(const ServiceName: string);
begin
  RunNssm('stop "' + ServiceName + '"');
  RunNssm('remove "' + ServiceName + '" confirm');
end;

procedure InstallService(const ServiceName, Executable, Parameters, WorkingDirectory: string);
begin
  RemoveService(ServiceName);
  RunNssm('install "' + ServiceName + '" "' + Executable + '"');
  RunNssm('set "' + ServiceName + '" AppParameters "' + Parameters + '"');
  RunNssm('set "' + ServiceName + '" AppDirectory "' + WorkingDirectory + '"');
  RunNssm('start "' + ServiceName + '"');
end;

procedure InstallJavaService(const ServiceName, JarName, FolderName: string);
begin
  InstallService(ServiceName, ExpandConstant('{app}\java\bin\java.exe'), '-jar ' + JarName + ' --spring.config.location=file:application.properties', ExpandConstant('{app}\' + FolderName));
end;

procedure InstallSuperBatchServices;
begin
  InstallJavaService(BackendServiceName, 'superbatch-backend.jar', 'backend');
  InstallJavaService(AcquisitionServiceName, 'superbatch-acquisition.jar', 'acquisition');
  InstallJavaService(GatewayServiceName, 'superbatch-gateway.jar', 'gateway');
  InstallService(FrontendServiceName, ExpandConstant('{app}\node\node.exe'), 'server.js', ExpandConstant('{app}\frontend'));
end;

procedure StopSuperBatchServices;
begin
  RunProgram(ExpandConstant('{cmd}'), '/C net stop "' + FrontendServiceName + '"');
  RunProgram(ExpandConstant('{cmd}'), '/C net stop "' + GatewayServiceName + '"');
  RunProgram(ExpandConstant('{cmd}'), '/C net stop "' + AcquisitionServiceName + '"');
  RunProgram(ExpandConstant('{cmd}'), '/C net stop "' + BackendServiceName + '"');
end;

procedure RemoveSuperBatchServices;
begin
  if not FileExists(NssmPath) then
    Exit;
  RemoveService(FrontendServiceName);
  RemoveService(GatewayServiceName);
  RemoveService(AcquisitionServiceName);
  RemoveService(BackendServiceName);
end;
