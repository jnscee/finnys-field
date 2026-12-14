Unicode true
Name "놀러와요 피니의 밭"
OutFile "@@OUTPUT@@"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\FinnysField"
SetCompressor /FINAL lzma
SetCompressorDictSize 16
!include "MUI2.nsh"
!define MUI_ICON "@@ICON@@"
!define MUI_UNICON "${MUI_ICON}"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\FinnysField.exe"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Korean"
Section
  SetOutPath "$INSTDIR"
  File /r "@@PAYLOAD@@"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  ; Refresh the existing executable's cached icon on upgrade.
  System::Call 'shell32::SHChangeNotify(i 0x2000, i 0x0005, w "$INSTDIR\FinnysField.exe", p 0)'
  CreateShortcut "$SMPROGRAMS\놀러와요 피니의 밭.lnk" "$INSTDIR\FinnysField.exe" "" "$INSTDIR\FinnyLeaf-202.ico" 0
  System::Call 'shell32::SHChangeNotify(i 0x2000, i 0x0005, w "$SMPROGRAMS\놀러와요 피니의 밭.lnk", p 0)'
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\FinnysField" "DisplayIcon" "$INSTDIR\FinnyLeaf-202.ico"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\FinnysField" "DisplayName" "놀러와요 피니의 밭"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\FinnysField" "DisplayVersion" "2.0.2"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\FinnysField" "UninstallString" '"$INSTDIR\Uninstall.exe"'
SectionEnd
Section "Uninstall"
  Delete "$SMPROGRAMS\놀러와요 피니의 밭.lnk"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\FinnysField"
  @@DELETE@@
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
SectionEnd
