# scripts/ssot_patch_stage.ps1
# SSOT patch:
# 1) Replace legacy comparisons (negotiating/expired) with normalizeClientStage(...).stage === CLIENT_STAGE....
# 2) Replace currentUser?.client_id with currentUser?.clientId
# Safe write: UTF-8 (no BOM)

function Write-Utf8NoBom([string]$Path, [string]$Content) {
    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($Path, $Content, $utf8NoBom)
  }
  
  function Get-RelImportNoExt([string]$fromFile, [string]$toFile) {
    $fromDir = Split-Path -Parent (Resolve-Path $fromFile).Path
    $uFrom = New-Object System.Uri(($fromDir + [IO.Path]::DirectorySeparatorChar))
    $uTo   = New-Object System.Uri((Resolve-Path $toFile).Path)
    $rel = $uFrom.MakeRelativeUri($uTo).ToString()
    $rel = $rel -replace '\.ts$', ''
    if ($rel -notmatch '^\.\./') { $rel = "./" + $rel }
    return $rel
  }
  
  $statusTs = "src/core/modules/clients/domain/constants/status.ts"
  
  $targets = @(
    "src/components/sales-board/KPISnapshot.tsx",
    "src/components/sales-board/NextAction.tsx",
    "src/components/direction-board/DirectionClientDetail.tsx"
  )
  
  foreach ($path in $targets) {
    if (-not (Test-Path $path)) {
      Write-Host "skip (not found): $path"
      continue
    }
  
    $c = Get-Content $path -Raw
    $importPath = Get-RelImportNoExt $path $statusTs
  
    # Ensure import { normalizeClientStage, CLIENT_STAGE } from "<rel>/status"
    if ($c -match "import\s*\{([^}]*)\}\s*from\s*['""]$([regex]::Escape($importPath))['""];") {
      $c = $c -replace "import\s*\{([^}]*)\}\s*from\s*['""]$([regex]::Escape($importPath))['""];",
        {
          param($m)
          $inside = $m.Groups[1].Value
          foreach ($name in @("normalizeClientStage","CLIENT_STAGE")) {
            if ($inside -notmatch "\b$name\b") { $inside = ($inside.Trim() + ", $name") }
          }
          "import { $inside } from `"$importPath`";"
        }
    }
    elseif ($c -match "import\s*\{([^}]*)\}\s*from\s*['""]([^'""]*constants/status)['""];") {
      # There is already some import from "...constants/status" - extend it
      $c = $c -replace "import\s*\{([^}]*)\}\s*from\s*['""]([^'""]*constants/status)['""];",
        {
          param($m)
          $inside = $m.Groups[1].Value
          $p = $m.Groups[2].Value
          foreach ($name in @("normalizeClientStage","CLIENT_STAGE")) {
            if ($inside -notmatch "\b$name\b") { $inside = ($inside.Trim() + ", $name") }
          }
          "import { $inside } from `"$p`";"
        }
    }
    else {
      # Add a new import after the first import block (or at top)
      $newImport = "import { normalizeClientStage, CLIENT_STAGE } from `"$importPath`";`r`n"
      if ($c -match "^(import[^\r\n]*\r?\n)+") {
        $c = $c -replace "^(import[^\r\n]*\r?\n)+", "`$0$newImport"
      } else {
        $c = $newImport + $c
      }
    }
  
    # Replace legacy string comparisons with SSOT-normalized comparisons
    # negotiating -> FIRST_APPOINTMENT_SCHEDULED
    # expired     -> TERMINATED
    $c = $c -replace "contract\?\.(status)\s*===\s*['""]negotiating['""]",
      "normalizeClientStage(contract?.status ?? '').stage === CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED"
    $c = $c -replace "contract\?\.(status)\s*===\s*['""]expired['""]",
      "normalizeClientStage(contract?.status ?? '').stage === CLIENT_STAGE.TERMINATED"
  
    $c = $c -replace "contract\.status\s*===\s*['""]negotiating['""]",
      "normalizeClientStage(contract.status).stage === CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED"
    $c = $c -replace "contract\.status\s*===\s*['""]expired['""]",
      "normalizeClientStage(contract.status).stage === CLIENT_STAGE.TERMINATED"
  
    Write-Utf8NoBom $path $c
    Write-Host "patched: $path"
  }
  
  # snake_case -> camel (UserContext is expected to expose clientId)
  $path = "src/components/client-board/ClientMessagesView.tsx"
  if (Test-Path $path) {
    $c = Get-Content $path -Raw
    $c2 = $c -replace "currentUser\?\.\s*client_id", "currentUser?.clientId"
    if ($c2 -ne $c) {
      Write-Utf8NoBom $path $c2
      Write-Host "patched: $path (client_id -> clientId)"
    } else {
      Write-Host "no change: $path"
    }
  } else {
    Write-Host "skip (not found): $path"
  }
  
  Write-Host "done"
  