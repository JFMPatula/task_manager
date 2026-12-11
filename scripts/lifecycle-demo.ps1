param(
  [string]$OutDir = (Join-Path $PSScriptRoot "..\docs\evidence"),
  [string]$Name = "lifecycle_demo",
  [int]$Port = 3001,
  [string]$Image = "task-manager:latest"
)

$ErrorActionPreference = "Continue"

if (-not (Test-Path -LiteralPath $OutDir)) {
  New-Item -ItemType Directory -Path $OutDir -Force | Out-Null
}

$network = (docker network ls --format '{{.Name}}' | Where-Object { $_ -match '_default$' } | Select-Object -First 1)
if (-not $network) { $network = "it120project_default" }

$transcript = New-Object System.Collections.Generic.List[string]
$transcript.Add("Task Management System - container lifecycle evidence")
$transcript.Add("Generated: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')")
$transcript.Add("Network: $network")
$transcript.Add(("=" * 60))

function Step {
  param([string]$Command)
  $transcript.Add("")
  $transcript.Add("PS> $Command")
  $transcript.Add(("-" * 60))
  try {
    $out = Invoke-Expression $Command 2>&1 | Out-String
    $transcript.Add($out.TrimEnd())
  } catch {
    $transcript.Add("ERROR: $_")
  }
}

function Wait-Health {
  param([int]$PortToCheck, [int]$Seconds = 45)
  $deadline = (Get-Date).AddSeconds($Seconds)
  do {
    Start-Sleep -Seconds 2
    try {
      $r = Invoke-WebRequest -UseBasicParsing "http://localhost:$PortToCheck/health" -TimeoutSec 5
      if ($r.StatusCode -eq 200) { return $true }
    } catch { }
  } while ((Get-Date) -lt $deadline)
  return $false
}

$existing = docker ps -aq --filter "name=$Name"
if ($existing) { Step "docker rm -f $Name" }

Step "docker create --name $Name -p ${Port}:3000 --network $network -e DB_HOST=taskmanager_db -e DB_PORT=5432 -e DB_USER=taskuser -e DB_PASSWORD=taskpass -e DB_NAME=taskdb $Image"
Step "docker ps -a --filter name=$Name --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'"
Step "docker start $Name"

$transcript.Add("")
$transcript.Add("PS> # wait for the container to become reachable on http://localhost:$Port/health")
$transcript.Add(("-" * 60))
$healthy = Wait-Health -PortToCheck $Port
$transcript.Add("health reachable: $healthy")

Step "docker ps --filter name=$Name --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'"
Step "docker logs --tail 30 $Name"
Step "docker inspect $Name --format '{{json .State}}'"
Step "docker stop $Name"
Step "docker ps -a --filter name=$Name --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'"
Step "docker rm $Name"
Step "docker ps -a --filter name=$Name --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'"

$path = Join-Path $OutDir "11-lifecycle-full.txt"
$transcript -join [Environment]::NewLine | Set-Content -LiteralPath $path -Encoding UTF8
Write-Output "Saved $path"
Write-Output "Compose app container (taskmanager_web) was not touched."
