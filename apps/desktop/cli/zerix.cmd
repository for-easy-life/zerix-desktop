@echo off
:: Run the installed Zerix Desktop CLI without changing the invoking shell or working directory.
setlocal DisableDelayedExpansion
set "ELECTRON_RUN_AS_NODE=1"
"%~dp0..\..\..\..\zerix.exe" --expose-internals "%~dp0..\..\..\app.asar\dsh\node_modules\@foreasylife\dsh-desktop-host\lib\cli.js" %*
exit /b %errorlevel%
