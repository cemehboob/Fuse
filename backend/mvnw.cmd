@REM Licensed to the Apache Software Foundation (ASF) under one
@REM Minimal Maven Wrapper for Windows (requires only JDK 21)
@echo off
setlocal enabledelayedexpansion

set "WRAPPER_JAR=%~dp0.mvn\wrapper\maven-wrapper.jar"
set "WRAPPER_PROPS=%~dp0.mvn\wrapper\maven-wrapper.properties"

if defined JAVA_HOME (
  set "JAVA_EXE=%JAVA_HOME%\bin\java.exe"
) else (
  set "JAVA_EXE=java.exe"
)

if not exist "%WRAPPER_JAR%" (
  echo Downloading Maven Wrapper JAR using PowerShell...
  powershell -NoProfile -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -Uri 'https://repo.maven.apache.org/maven2/org/apache/maven/wrapper/maven-wrapper/3.3.2/maven-wrapper-3.3.2.jar' -OutFile '%WRAPPER_JAR%'"
)

"%JAVA_EXE%" -Dmaven.multiModuleProjectDirectory="%~dp0" -jar "%WRAPPER_JAR%" %*
endlocal
