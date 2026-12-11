param(
  [string]$OutDir = (Join-Path $PSScriptRoot "..\docs\evidence"),
  [switch]$Lifecycle
)

$ErrorActionPreference = "Continue"

if (-not (Test-Path -LiteralPath $OutDir)) {
  New-Item -ItemType Directory -Path $OutDir -Force | Out-Null
}

function Save-Evidence {
  param([string]$FileName, [string[]]$Commands)
  $buffer = New-Object System.Collections.Generic.List[string]
  $buffer.Add("Task Management System - Docker evidence")
  $buffer.Add("Generated: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')")
  $buffer.Add(("=" * 60))
  foreach ($cmd in $Commands) {
    $buffer.Add("")
    $buffer.Add("PS> $cmd")
    $buffer.Add(("-" * 60))
    try {
      $out = Invoke-Expression $cmd 2>&1 | Out-String
      $buffer.Add($out.TrimEnd())
    } catch {
      $buffer.Add("ERROR: $_")
    }
  }
  $path = Join-Path $OutDir $FileName
  $buffer -join [Environment]::NewLine | Set-Content -LiteralPath $path -Encoding UTF8
  Write-Output "Saved $path"
}

$volumeName = (docker volume ls --format '{{.Name}}' | Where-Object { $_ -like '*_db_data' } | Select-Object -First 1)
if (-not $volumeName) { $volumeName = 'it120project_db_data' }

Save-Evidence "01-versions.txt" @(
  "docker --version",
  "docker compose version",
  "docker info --format '{{.ServerVersion}}'"
)

Save-Evidence "02-images.txt" @(
  "docker images"
)

Save-Evidence "03-compose-config.txt" @(
  "docker compose config"
)

Save-Evidence "04-containers.txt" @(
  "docker compose ps",
  "docker ps -a --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}'"
)

Save-Evidence "05-logs.txt" @(
  "docker logs --tail 100 taskmanager_web",
  "docker logs --tail 50 taskmanager_db"
)

Save-Evidence "06-inspect.txt" @(
  "docker inspect taskmanager_web --format '{{json .State}}'",
  "docker inspect taskmanager_web --format '{{json .Mounts}}'",
  "docker inspect taskmanager_web --format '{{range .Config.Env}}{{println .}}{{end}}'",
  "docker inspect taskmanager_db --format '{{json .Mounts}}'",
  "docker inspect taskmanager_db --format '{{json .NetworkSettings.Networks}}'"
)

Save-Evidence "07-volumes-networks.txt" @(
  "docker volume ls",
  "docker volume inspect $volumeName",
  "docker network ls"
)

Save-Evidence "08-database.txt" @(
  "docker exec taskmanager_db psql -U taskuser -d taskdb -c `"SELECT id, title, assignee, priority, status, due_date FROM tasks ORDER BY id;`""
)

if ($Lifecycle) {
  Save-Evidence "09-lifecycle.txt" @(
    "docker stop taskmanager_web",
    "docker ps -a --filter name=taskmanager --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'",
    "docker start taskmanager_web"
  )

  $deadline = (Get-Date).AddSeconds(60)
  do {
    Start-Sleep -Seconds 2
    try {
      $health = Invoke-WebRequest -UseBasicParsing "http://localhost:3000/health" -TimeoutSec 5
      if ($health.StatusCode -eq 200) { break }
    } catch { }
  } while ((Get-Date) -lt $deadline)

  Save-Evidence "10-after-start.txt" @(
    "docker compose ps",
    "docker logs --tail 20 taskmanager_web"
  )
}

Write-Output "Done. Evidence written to: $((Resolve-Path -LiteralPath $OutDir).Path)"
