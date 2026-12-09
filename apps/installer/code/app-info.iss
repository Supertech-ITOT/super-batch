#define AppId "05eeaebd-8d19-4b3c-ba43-f7bc3f3f7d24"
#define CompanyName "Supertech"
#define AppName "SuperBatch"
#ifndef AppVersion
  #define AppVersion "0.0.0"
#endif
#define AppPublisher "Supertech"
#define AppDescription "SuperBatch is a batch management software for managing production batches, recipes, equipment, parameters, and related operations."
#define SettingsKey "Software\" + CompanyName + "\" + AppName
#define EnvironmentKey "SYSTEM\CurrentControlSet\Control\Session Manager\Environment"
#define LicensePublicKey "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAnrAnCKRTPo37G6zCXFZj86BIq//bkP3PpMqXGf16seps5wzkXGCvoYxvdhbQTVd5Etf7CSis3BIfOpXTity/24Ei9TitEThVjNxoauc9fAXGbh07zWaFBhg2bz2rgwFlL3wyYPx2LbrLyR6J5lBUuvpZEm7LVvoQysB9iYc5lVXofVdyE2zEgXO2o2vuxXqlbKj8pPJnpLgRRTcfg8L3VYHG/+vYIwA+g2WYUw/x9aLtKhSUVVeP3qoizzGwiJCfp3QxY6nT7CMzT2ssPMD6wygemadn3sKQ+dofIEyeHvEV9Y3W201TGvepvMKJeFuMdXSC3SbhLuP5Hj+edDMrlwIDAQAB"

[Setup]
AppId={#AppId}
AppName={#AppName}
AppVersion={#AppVersion}
AppPublisher={#AppPublisher}
AppCopyright=Copyright © 2026 {#CompanyName}
AppComments={#AppDescription}
DefaultDirName={autopf}\{#CompanyName}\{#AppName}
ChangesEnvironment=yes
OutputDir=out
OutputBaseFilename={#AppName}SetupV{#AppVersion}
Compression=lzma2
SolidCompression=yes
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
PrivilegesRequired=admin
DisableProgramGroupPage=yes
DisableWelcomePage=no
WizardStyle=modern
WizardSizePercent=110
CloseApplications=yes
UninstallDisplayIcon={app}\desktop\{#AppName}.exe
SetupIconFile=assets\favicon.ico
WizardImageFile=assets\banner.png
WizardSmallImageFile=assets\app-logo.png
