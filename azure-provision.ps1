#!/usr/bin/env pwsh
# =============================================================================
# Aadhyapath Azure Resource Provisioning Script
# Run this ONCE after your Azure subscription is re-enabled.
# Make sure you are logged in: az login
# =============================================================================

param(
    [string]$AppRG       = "aadhyapath-rg",
    [string]$DbRG        = "rg-shared_databases",
    [string]$Location    = "centralindia",
    [string]$AppName     = "aadhyapath-api",
    [string]$PlanName    = "aadhyapath-plan",
    [string]$StaticApp   = "aadhyapath-web",
    [string]$DbServer    = "aadhyapath-db",
    [string]$DbName      = "aadhyapath",
    [string]$DbUser      = "aadhyaadmin",
    [string]$DbPass      = "Aadhya@Pass2026!",   # CHANGE THIS before running!
    [string]$JwtSecret   = "CHANGE_ME_TO_A_RANDOM_64_CHAR_STRING_FOR_PRODUCTION"
)

Write-Host "`n=== STEP 1: Create Resource Groups ===" -ForegroundColor Cyan

az group create --name $AppRG --location $Location --tags "project=aadhyapath" "env=production"
Write-Host "Created: $AppRG" -ForegroundColor Green

az group create --name $DbRG --location $Location --tags "project=aadhyapath" "component=database"
Write-Host "Created: $DbRG" -ForegroundColor Green

Write-Host "`n=== STEP 2: Create App Service Plan (F1 FREE) ===" -ForegroundColor Cyan
az appservice plan create `
    --resource-group $AppRG `
    --name $PlanName `
    --sku F1 `
    --is-linux `
    --location $Location
Write-Host "Created App Service Plan: $PlanName (F1 Free)" -ForegroundColor Green

Write-Host "`n=== STEP 3: Create Web App (Node 20 LTS) ===" -ForegroundColor Cyan
az webapp create `
    --resource-group $AppRG `
    --plan $PlanName `
    --name $AppName `
    --runtime "NODE:20-lts"
Write-Host "Created Web App: $AppName" -ForegroundColor Green

Write-Host "`n=== STEP 4: Enable WebSockets ===" -ForegroundColor Cyan
az webapp config set `
    --resource-group $AppRG `
    --name $AppName `
    --web-sockets-enabled true
Write-Host "WebSockets enabled on $AppName" -ForegroundColor Green

Write-Host "`n=== STEP 5: Create PostgreSQL Flexible Server (Burstable B1ms) ===" -ForegroundColor Cyan
Write-Host "This uses your Azure student credit (~$12/month)" -ForegroundColor Yellow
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
    --yes
Write-Host "Created PostgreSQL Server: $DbServer" -ForegroundColor Green

Write-Host "`n=== STEP 6: Create Database ===" -ForegroundColor Cyan
az postgres flexible-server db create `
    --resource-group $DbRG `
    --server-name $DbServer `
    --database-name $DbName
Write-Host "Created database: $DbName" -ForegroundColor Green

# Build the DATABASE_URL
$DbHost = az postgres flexible-server show `
    --resource-group $DbRG `
    --name $DbServer `
    --query "fullyQualifiedDomainName" -o tsv
$DatabaseUrl = "postgresql://${DbUser}:${DbPass}@${DbHost}:5432/${DbName}?schema=public&sslmode=require"
Write-Host "DATABASE_URL: $DatabaseUrl" -ForegroundColor Yellow

Write-Host "`n=== STEP 7: Configure App Service Environment Variables ===" -ForegroundColor Cyan
az webapp config appsettings set `
    --resource-group $AppRG `
    --name $AppName `
    --settings `
        DATABASE_URL=$DatabaseUrl `
        JWT_SECRET=$JwtSecret `
        NODE_ENV="production" `
        PORT="8080" `
        CLIENT_URL="https://aadhyapath-web.azurestaticapps.net" `
        WEBSITE_NODE_DEFAULT_VERSION="~20" `
        SCM_DO_BUILD_DURING_DEPLOYMENT="true"
Write-Host "Environment variables configured" -ForegroundColor Green

Write-Host "`n=== STEP 8: Create Static Web App (FREE) ===" -ForegroundColor Cyan
az staticwebapp create `
    --resource-group $AppRG `
    --name $StaticApp `
    --location "centralus" `
    --sku Free
Write-Host "Created Static Web App: $StaticApp" -ForegroundColor Green

# Get the Static Web App deployment token
$SwaToken = az staticwebapp secrets list `
    --resource-group $AppRG `
    --name $StaticApp `
    --query "properties.apiKey" -o tsv
Write-Host "SWA Deployment Token: $SwaToken" -ForegroundColor Yellow

# Get the Static Web App URL
$SwaUrl = az staticwebapp show `
    --resource-group $AppRG `
    --name $StaticApp `
    --query "defaultHostname" -o tsv
Write-Host "Frontend URL: https://$SwaUrl" -ForegroundColor Green

# Update CLIENT_URL now that we know the actual SWA URL
az webapp config appsettings set `
    --resource-group $AppRG `
    --name $AppName `
    --settings CLIENT_URL="https://$SwaUrl"
Write-Host "Updated CLIENT_URL on backend to: https://$SwaUrl" -ForegroundColor Green

Write-Host "`n=== STEP 9: Create Azure Service Principal for GitHub Actions ===" -ForegroundColor Cyan
$SubscriptionId = az account show --query "id" -o tsv
$SpJson = az ad sp create-for-rbac `
    --name "aadhyapath-github-actions" `
    --role contributor `
    --scopes /subscriptions/$SubscriptionId/resourceGroups/$AppRG `
    --sdk-auth
Write-Host "Service Principal created. Use this JSON as AZURE_CREDENTIALS in GitHub Secrets:" -ForegroundColor Yellow
Write-Host $SpJson -ForegroundColor White

Write-Host "`n=== STEP 10: Run DB Migrations from Local ===" -ForegroundColor Cyan
Write-Host "Run these commands in the /server directory:" -ForegroundColor Yellow
Write-Host "  `$env:DATABASE_URL = `"$DatabaseUrl`"" -ForegroundColor White
Write-Host "  npx prisma migrate deploy" -ForegroundColor White
Write-Host "  node prisma/seed.js" -ForegroundColor White

Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host "GITHUB SECRETS TO SET (github.com/Israfil-03/disaster_webapp/settings/secrets/actions):" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "AZURE_CREDENTIALS         = (the JSON printed above in STEP 9)" -ForegroundColor White
Write-Host "AZURE_WEBAPP_NAME         = $AppName" -ForegroundColor White
Write-Host "DATABASE_URL              = $DatabaseUrl" -ForegroundColor White
Write-Host "AZURE_STATIC_WEB_APPS_API_TOKEN = $SwaToken" -ForegroundColor White
Write-Host "VITE_API_URL              = https://$AppName.azurewebsites.net" -ForegroundColor White
Write-Host "`n✅ All done! Push to azure-deployment branch to trigger deployments." -ForegroundColor Green
