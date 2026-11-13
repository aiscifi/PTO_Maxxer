@echo off
rem Keeps Lief's offline copy (this folder) level with GitHub. See README.md, "The offline mirror".
rem   mirror.cmd install   (or a double-click) create the hourly Windows task and run one visible fetch (sign in once if asked)
rem   mirror.cmd pull      what the task runs: fast-forward only, never prompts, never overwrites local edits
rem   mirror.cmd remove    delete the task
setlocal
set "TASK=PTO_Maxxer mirror pull"
for %%I in ("%~dp0..\..") do set "REPO=%%~fI"
if not exist "%REPO%\out" mkdir "%REPO%\out"
set "LOG=%REPO%\out\mirror.log"

set "GIT="
for /f "delims=" %%G in ('where git 2^>nul') do if not defined GIT set "GIT=%%G"
if not defined GIT for /f "delims=" %%D in ('dir /b /ad /o-n "%LOCALAPPDATA%\GitHubDesktop\app-*" 2^>nul') do if not defined GIT if exist "%LOCALAPPDATA%\GitHubDesktop\%%D\resources\app\git\cmd\git.exe" set "GIT=%LOCALAPPDATA%\GitHubDesktop\%%D\resources\app\git\cmd\git.exe"

if "%~1"=="" goto install
if /i "%~1"=="install" goto install
if /i "%~1"=="remove" goto remove
if /i "%~1"=="pull" goto pull
echo usage: mirror.cmd install ^| pull ^| remove
exit /b 2

:pull
> "%LOG%" echo %DATE% %TIME% pull
if not defined GIT (>> "%LOG%" echo RESULT: FAILED - git.exe not found& exit /b 1)
set GIT_TERMINAL_PROMPT=0
set GCM_INTERACTIVE=never
"%GIT%" -C "%REPO%" pull --ff-only origin main >> "%LOG%" 2>&1
if errorlevel 1 (>> "%LOG%" echo RESULT: FAILED) else (>> "%LOG%" echo RESULT: OK)
"%GIT%" -C "%REPO%" log --oneline -1 >> "%LOG%" 2>&1
exit /b 0

:install
> "%LOG%" echo %DATE% %TIME% install
if not defined GIT (>> "%LOG%" echo RESULT: FAILED - git.exe not found& echo git.exe not found& pause& exit /b 1)
>> "%LOG%" echo git: %GIT%
"%GIT%" --version >> "%LOG%" 2>&1
"%GIT%" -C "%REPO%" config --show-origin --get-all credential.helper >> "%LOG%" 2>&1
echo Fetching once from GitHub. If a sign-in window opens, sign in; it is asked only this once.
"%GIT%" -C "%REPO%" fetch origin >> "%LOG%" 2>&1
if errorlevel 1 (>> "%LOG%" echo FETCH: FAILED) else (>> "%LOG%" echo FETCH: OK)
schtasks /Create /F /TN "%TASK%" /SC HOURLY /TR "wscript.exe \"%~dp0hidden.vbs\"" >> "%LOG%" 2>&1
if errorlevel 1 (>> "%LOG%" echo TASK: FAILED) else (>> "%LOG%" echo TASK: OK)
schtasks /Query /TN "%TASK%" /FO LIST >> "%LOG%" 2>&1
type "%LOG%"
echo.
echo Done. This window can be closed.
pause
exit /b 0

:remove
schtasks /Delete /F /TN "%TASK%"
exit /b 0
