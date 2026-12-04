$ErrorActionPreference = "Stop"

$Timestamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$ProjectDir = Split-Path -Parent $PSScriptRoot
$BackupRoot = "D:\Backups_UrbanStyle"
$DbBackupDir = Join-Path $BackupRoot "BaseDatos"
$AppBackupDir = Join-Path $BackupRoot "Proyecto"
$LogFile = Join-Path $BackupRoot "backup_log.txt"

$PgDumpPath = "C:\Program Files\PostgreSQL\18\bin\pg_dump.exe"
$DbHost = "localhost"
$DbPort = "5432"
$DbName = "urbanstyle_db"
$DbUser = "postgres"
$env:PGPASSWORD = "1234"

New-Item -ItemType Directory -Force -Path $DbBackupDir | Out-Null
New-Item -ItemType Directory -Force -Path $AppBackupDir | Out-Null

$DbFile = Join-Path $DbBackupDir "urbanstyle_db_$Timestamp.sql"
& $PgDumpPath -h $DbHost -p $DbPort -U $DbUser -F p -f $DbFile $DbName

$AppTargetDir = Join-Path $AppBackupDir "UrbanStyle_$Timestamp"
New-Item -ItemType Directory -Force -Path $AppTargetDir | Out-Null

robocopy $ProjectDir $AppTargetDir /E /XD "target" ".git" /NFL /NDL /NJH /NJS | Out-Null

$ZipFile = Join-Path $AppBackupDir "UrbanStyle_$Timestamp.zip"
Compress-Archive -Path "$AppTargetDir\*" -DestinationPath $ZipFile -Force
Remove-Item -Recurse -Force $AppTargetDir

$LogEntry = "[$Timestamp] OK - BD: $DbFile | Proyecto: $ZipFile"
Add-Content -Path $LogFile -Value $LogEntry
Write-Output $LogEntry