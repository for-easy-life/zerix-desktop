@echo off
:: Run the installed Zerix Desktop CLI without changing the invoking shell or working directory.
setlocal DisableDelayedExpansion
set "ELECTRON_RUN_AS_NODE=1"
:: Share the Zerix Desktop home (src/zerix-paths.ts); an explicit DSH_HOME still wins.
if not defined DSH_HOME set "DSH_HOME=%USERPROFILE%\.zrx"
"%~dp0..\..\..\..\zerix.exe" --expose-internals "%~dp0..\..\..\app.asar\dsh\node_modules\@deepseek-ai\dsh-desktop-host\lib\cli.js" %*
exit /b %errorlevel%
