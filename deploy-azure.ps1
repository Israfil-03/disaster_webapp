#!/usr/bin/env pwsh
# =============================================================================
# Disaster WebApp - Azure Provisioning Script (Option B: B1 + WebSockets)
# Subscription : Azure subscription 1 (israfilhoque159@gmail.com)
# Run from    : d:\Projects\Antigravity_Project\disaster_webapp
# Usage       : .\deploy-azure.ps1
# =============================================================================

param(
    [string]$Subscription  = "Azure subscription 1",
    [string]$AppRG         = "rg-disaster-webapp",
    [string]$DbRG          = "rg-shared-database",
    [string]$Location      = "centralindia",
    [string]$PlanName      = "disaster-webapp-plan",
    [string]$AppName       = "disaster-webapp-api",
    [string]$StaticApp     = "disaster-webapp-frontend",
    [string]$DbServer      = "disaster-shared-db",
    [string]$DbName        = "disaster_webapp",
    [string]$DbUser        = "disasteradmin",
    [string]$DbPass        = "Disaster@Azure2026!",
    [string]$JwtSecret     = "972b60d4db7bedd4a121663733ba0fade7d12cae4f012818ea47103dc5a9f50a67dbff04495615280fa70ef6e5ca8303794e8f1988d32bb02baab51736487a0f"
)

# Note: Do NOT set ErrorActionPreference=Stop - az CLI writes warnings to stderr which would halt execution

function Step($msg) { Write-Host "`n=== $msg ===" -ForegroundColor Cyan }
function Ok($msg)   { Write-Host "  [OK] $msg" -ForegroundColor Green }
function Info($msg) { Write-Host "  [..] $msg" -ForegroundColor Yellow }
function Err($msg)  { Write-Host "  [!!] $msg" -ForegroundColor Red }

# --- STEP 0: Set subscription ------------------------------------------------
Step "STEP 0: Setting active subscription"
az account set --subscription $Subscription
Ok "Active subscription: $Subscription"

# --- STEP 1: Register providers (idempotent) ---------------------------------
Step "STEP 1: Registering resource providers"
az provider register --namespace Microsoft.Web             | Out-Null
az provider register --namespace Microsoft.DBforPostgreSQL | Out-Null
az provider register --namespace Microsoft.Network         | Out-Null
Ok "Providers submitted for registration"

# --- STEP 2: Resource Groups (idempotent) ------------------------------------
Step "STEP 2: Creating resource groups"

$rgWebExists = az group exists --name $AppRG
if ($rgWebExists -eq "true") {
    Info "$AppRG already exists - skipping"
} else {
    az group create --name $AppRG --location $Location `
        --tags "project=disaster-webapp" "env=production" "owner=israfil" | Out-Null
    Ok "Created: $AppRG"
}

$rgDbExists = az group exists --name $DbRG
if ($rgDbExists -eq "true") {
    Info "$DbRG already exists - skipping"
} else {
    az group create --name $DbRG --location $Location `
        --tags "purpose=shared-databases" "managed-by=israfil" "projects=disaster-webapp" | Out-Null
    Ok "Created: $DbRG"
}

# --- STEP 3: App Service Plan (B1, Linux) ------------------------------------
Step "STEP 3: Creating App Service Plan (B1 Linux)"
$planCount = az appservice plan list --resource-group $AppRG --query "length([?name=='$PlanName'])" -o tsv 2>$null
if ([int]$planCount -gt 0) {
    Info "$PlanName already exists - skipping"
} else {
    az appservice plan create `
        --resource-group $AppRG `
        --name $PlanName `
        --sku B1 `
        --is-linux `
        --location $Location | Out-Null
    Ok "Created App Service Plan: $PlanName (B1, Linux)"
}

# --- STEP 4: Web App (Node 20 LTS) -------------------------------------------
Step "STEP 4: Creating Web App (Node 20 LTS)"
$appCount = az webapp list --resource-group $AppRG --query "length([?name=='$AppName'])" -o tsv 2>$null
if ([int]$appCount -gt 0) {
    Info "$AppName already exists - skipping"
} else {
    az webapp create `
        --resource-group $AppRG `
        --plan $PlanName `
        --name $AppName `
        --runtime "NODE:20-lts" | Out-Null
    Ok "Created Web App: $AppName"
}

# --- STEP 5: Configure Web App (WebSockets + Always On) ----------------------
Step "STEP 5: Configuring Web App settings"
az webapp config set `
    --resource-group $AppRG `
    --name $AppName `
    --web-sockets-enabled true `
    --always-on true `
    --min-tls-version "1.2" `
    --ftps-state "Disabled" `
    --http20-enabled true | Out-Null
Ok "WebSockets=ON, AlwaysOn=ON, HTTP2=ON, TLS1.2+, FTP=Disabled"

# --- STEP 6: PostgreSQL Flexible Server --------------------------------------
Step "STEP 6: Creating PostgreSQL Flexible Server (B1ms)"
$dbServerCount = az postgres flexible-server list `
    --resource-group $DbRG `
    --query "length([?name=='$DbServer'])" -o tsv 2>$null
if ([int]$dbServerCount -gt 0) {
    Info "$DbServer already exists - skipping creation"
} else {
    Info "Creating PostgreSQL server - this takes 3-5 minutes..."
    az postgres flexible-server create `
        --resource-group $DbRG `
        --name $DbServer `
        --location $Location `
        --admin-user $DbUser `
        --admin-password $DbPass `
        --sku-name Standard_B1ms `
        --tier Burstable `
        --storage-size 32 `
        --version 16 `
        --public-access 0.0.0.0 `
        --yes | Out-Null
    Ok "Created PostgreSQL Server: $DbServer (B1ms, PG16)"
}

# --- STEP 7: Create database -------------------------------------------------
Step "STEP 7: Creating database '$DbName'"
$dbCount = az postgres flexible-server db list `
    --resource-group $DbRG `
    --server-name $DbServer `
    --query "length([?name=='$DbName'])" -o tsv 2>$null
if ([int]$dbCount -gt 0) {
    Info "Database '$DbName' already exists - skipping"
} else {
    az postgres flexible-server db create `
        --resource-group $DbRG `
        --server-name $DbServer `
        --database-name $DbName | Out-Null
    Ok "Created database: $DbName"
}

# --- STEP 8: Build DATABASE_URL and set App Settings -------------------------
Step "STEP 8: Configuring App Service environment variables"
$DbHost = az postgres flexible-server show `
    --resource-group $DbRG `
    --name $DbServer `
    --query "fullyQualifiedDomainName" -o tsv
$DatabaseUrl = "postgresql://${DbUser}:${DbPass}@${DbHost}:5432/${DbName}?schema=public&sslmode=require"
Info "DATABASE_URL: postgresql://${DbUser}:***@${DbHost}:5432/${DbName}"

az webapp config appsettings set `
    --resource-group $AppRG `
    --name $AppName `
    --settings `
        "DATABASE_URL=$DatabaseUrl" `
        "JWT_SECRET=$JwtSecret" `
        "NODE_ENV=production" `
        "PORT=8080" `
        "CLIENT_URL=placeholder-will-update" `
        "WEBSITE_NODE_DEFAULT_VERSION=~20" `
        "SCM_DO_BUILD_DURING_DEPLOYMENT=true" `
        "WEBSITES_PORT=8080" | Out-Null
Ok "Environment variables set on $AppName"

# --- STEP 9: Static Web App (Free tier) --------------------------------------
Step "STEP 9: Creating Static Web App (Free tier)"
$swaCount = az staticwebapp list `
    --resource-group $AppRG `
    --query "length([?name=='$StaticApp'])" -o tsv 2>$null
if ([int]$swaCount -gt 0) {
    Info "$StaticApp already exists - skipping"
} else {
    az staticwebapp create `
        --resource-group $AppRG `
        --name $StaticApp `
        --location "centralus" `
        --sku Free | Out-Null
    Ok "Created Static Web App: $StaticApp"
}

$SwaToken = az staticwebapp secrets list `
    --resource-group $AppRG `
    --name $StaticApp `
    --query "properties.apiKey" -o tsv
$SwaHostname = az staticwebapp show `
    --resource-group $AppRG `
    --name $StaticApp `
    --query "defaultHostname" -o tsv
$SwaUrl = "https://$SwaHostname"
Ok "Frontend URL: $SwaUrl"

# --- STEP 10: Update CLIENT_URL with real SWA URL ----------------------------
Step "STEP 10: Updating CLIENT_URL on backend"
az webapp config appsettings set `
    --resource-group $AppRG `
    --name $AppName `
    --settings "CLIENT_URL=$SwaUrl" | Out-Null
Ok "CLIENT_URL updated to: $SwaUrl"

# --- STEP 11: Service Principal for GitHub Actions ---------------------------
Step "STEP 11: Creating Service Principal for GitHub Actions"
$SubscriptionId = az account show --query "id" -o tsv
$SpName = "sp-disaster-webapp-github"

$spCount = az ad sp list --display-name $SpName --query "length(@)" -o tsv 2>$null
if ([int]$spCount -gt 0) {
    Info "Service principal '$SpName' already exists - resetting credentials"
    $SpAppId = az ad sp list --display-name $SpName --query "[0].appId" -o tsv
    $TenantId = az account show --query "tenantId" -o tsv
    $SpSecret = az ad sp credential reset --id $SpAppId --query "password" -o tsv 2>$null
    $SpJson = "{""clientId"":""$SpAppId"",""clientSecret"":""$SpSecret"",""subscriptionId"":""$SubscriptionId"",""tenantId"":""$TenantId""}"
} else {
    $SpJson = az ad sp create-for-rbac `
        --name $SpName `
        --role contributor `
        --scopes "/subscriptions/$SubscriptionId/resourceGroups/$AppRG" `
        --sdk-auth 2>$null
    Ok "Service Principal created"
}

# --- STEP 12: Prisma migrations against Azure DB -----------------------------
Step "STEP 12: Running Prisma migrations on Azure PostgreSQL"
Push-Location ".\server"
$env:DATABASE_URL = $DatabaseUrl
try {
    npx prisma migrate deploy
    Ok "Prisma migrations applied"
    node prisma/seed.js
    Ok "Database seeded (admin user created)"
} catch {
    Err "Migration/seed error: $_"
    Info "Run manually: cd server; `$env:DATABASE_URL='$DatabaseUrl'; npx prisma migrate deploy"
} finally {
    Remove-Item Env:DATABASE_URL -ErrorAction SilentlyContinue
    Pop-Location
}

# --- STEP 13: Output all GitHub Secrets --------------------------------------
Step "STEP 13: GitHub Secrets Summary"
$BackendUrl = "https://${AppName}.azurewebsites.net"

Write-Host ""
Write-Host "================================================================" -ForegroundColor Magenta
Write-Host "  GITHUB SECRETS - set at:" -ForegroundColor Magenta
Write-Host "  https://github.com/Israfil-03/disaster_webapp/settings/secrets/actions" -ForegroundColor Magenta
Write-Host "================================================================" -ForegroundColor Magenta
Write-Host "  AZURE_WEBAPP_NAME               = $AppName" -ForegroundColor White
Write-Host "  DATABASE_URL                    = $DatabaseUrl" -ForegroundColor White
Write-Host "  AZURE_STATIC_WEB_APPS_API_TOKEN = $SwaToken" -ForegroundColor White
Write-Host "  VITE_API_URL                    = $BackendUrl" -ForegroundColor White
Write-Host "  AZURE_CREDENTIALS               = (JSON below)" -ForegroundColor White
Write-Host "================================================================" -ForegroundColor Magenta
Write-Host ""
Write-Host "AZURE_CREDENTIALS value:" -ForegroundColor Yellow
Write-Host $SpJson -ForegroundColor White
Write-Host ""

# Save secrets to a local gitignored file
$secretsFile = ".\.azure-secrets.txt"
$secretsContent = @"
# DISASTER WEBAPP - AZURE SECRETS
# WARNING: DO NOT COMMIT THIS FILE TO GIT
# Generated: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')

AZURE_WEBAPP_NAME=$AppName
DATABASE_URL=$DatabaseUrl
AZURE_STATIC_WEB_APPS_API_TOKEN=$SwaToken
VITE_API_URL=$BackendUrl
FRONTEND_URL=$SwaUrl

AZURE_CREDENTIALS=
$SpJson
"@
$secretsContent | Set-Content $secretsFile -Encoding UTF8
Ok "Secrets saved locally to $secretsFile"

# Add to .gitignore if not already there
$gitignorePath = ".\.gitignore"
$gitignoreContent = Get-Content $gitignorePath -Raw -ErrorAction SilentlyContinue
if ($gitignoreContent -notlike "*.azure-secrets.txt*") {
    Add-Content $gitignorePath "`n# Azure deployment secrets (never commit)`n.azure-secrets.txt"
    Ok ".azure-secrets.txt added to .gitignore"
}

# --- DONE --------------------------------------------------------------------
Write-Host ""
Write-Host "================================================================" -ForegroundColor Green
Write-Host "  PROVISIONING COMPLETE!" -ForegroundColor Green
Write-Host "================================================================" -ForegroundColor Green
Write-Host "  Frontend (SWA) : $SwaUrl" -ForegroundColor Green
Write-Host "  Backend (API)  : $BackendUrl" -ForegroundColor Green
Write-Host "  Health Check   : $BackendUrl/api/health" -ForegroundColor Green
Write-Host "  DB Server      : $DbHost" -ForegroundColor Green
Write-Host "================================================================" -ForegroundColor Green
Write-Host "  NEXT STEPS:" -ForegroundColor Green
Write-Host "  1. Set the 5 GitHub Secrets listed above" -ForegroundColor Green
Write-Host "  2. Run: git push origin azure-deployment" -ForegroundColor Green
Write-Host "  3. Visit $SwaUrl in ~5 minutes" -ForegroundColor Green
Write-Host "================================================================" -ForegroundColor Green
