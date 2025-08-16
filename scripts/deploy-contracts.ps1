# MeloFan Leaderboard Contract Deployment Script for Windows
# Requires: XION CLI (xiond), Docker Desktop, Node.js

param(
    [string]$DeployerKey = "deployer",
    [string]$ChainId = "xion-testnet-1",
    [string]$RpcUrl = "https://rpc.testnet.xion.burnt.com",
    [string]$GasPrices = "0.025uxion"
)

Write-Host "🚀 Deploying MeloFan Leaderboard Contracts to XION Testnet" -ForegroundColor Green
Write-Host ""

# Check prerequisites
function Test-Prerequisites {
    Write-Host "🔍 Checking prerequisites..." -ForegroundColor Yellow
    
    # Check xiond
    try {
        $null = & xiond version 2>$null
        Write-Host "✅ XION CLI (xiond) found" -ForegroundColor Green
    }
    catch {
        Write-Host "❌ XION CLI not found. Please install it first:" -ForegroundColor Red
        Write-Host "   Visit: https://docs.xion.burnt.com/develop/get-started/installation"
        exit 1
    }
    
    # Check Docker
    try {
        $null = & docker ps 2>$null
        Write-Host "✅ Docker is running" -ForegroundColor Green
    }
    catch {
        Write-Host "❌ Docker not running. Please start Docker Desktop." -ForegroundColor Red
        exit 1
    }
    
    # Check Rust
    try {
        $null = & cargo --version 2>$null
        Write-Host "✅ Rust/Cargo found" -ForegroundColor Green
    }
    catch {
        Write-Host "❌ Rust not found. Please install Rust:" -ForegroundColor Red
        Write-Host "   Visit: https://rustup.rs/"
        exit 1
    }
    
    Write-Host ""
}

# Build contracts
function Build-Contracts {
    Write-Host "📦 Building contracts..." -ForegroundColor Yellow
    
    $contractDirs = @(
        "contracts\superfan-leaderboard",
        "contracts\superfan-nft"
    )
    
    foreach ($dir in $contractDirs) {
        if (-not (Test-Path $dir)) {
            Write-Host "❌ Contract directory not found: $dir" -ForegroundColor Red
            exit 1
        }
        
        Write-Host "Building $dir..." -ForegroundColor Cyan
        Push-Location $dir
        try {
            & cargo wasm
            if ($LASTEXITCODE -ne 0) {
                throw "Cargo build failed"
            }
        }
        catch {
            Write-Host "❌ Failed to build $dir" -ForegroundColor Red
            Pop-Location
            exit 1
        }
        Pop-Location
    }
    Write-Host "✅ All contracts built successfully" -ForegroundColor Green
    Write-Host ""
}

# Optimize contracts
function Optimize-Contracts {
    Write-Host "⚡ Optimizing contracts..." -ForegroundColor Yellow
    
    $contractDirs = @(
        "contracts\superfan-leaderboard",
        "contracts\superfan-nft"
    )
    
    foreach ($dir in $contractDirs) {
        Write-Host "Optimizing $dir..." -ForegroundColor Cyan
        
        $absolutePath = (Resolve-Path $dir).Path
        $containerName = "$(Split-Path $dir -Leaf)_cache"
        
        $dockerCmd = "docker run --rm -v `"$($absolutePath):/code`" --mount type=volume,source=$containerName,target=/code/target --mount type=volume,source=registry_cache,target=/usr/local/cargo/registry cosmwasm/rust-optimizer:0.12.6"
        
        try {
            Invoke-Expression $dockerCmd
            if ($LASTEXITCODE -ne 0) {
                throw "Docker optimization failed"
            }
        }
        catch {
            Write-Host "❌ Failed to optimize $dir" -ForegroundColor Red
            exit 1
        }
    }
    Write-Host "✅ All contracts optimized successfully" -ForegroundColor Green
    Write-Host ""
}

# Deploy and configure contracts
function Deploy-Contracts {
    Write-Host "🚀 Deploying contracts to XION testnet..." -ForegroundColor Yellow
    
    # Get deployer address
    try {
        $deployerAddress = & xiond keys show $DeployerKey -a
        Write-Host "👤 Deployer Address: $deployerAddress" -ForegroundColor Cyan
        Write-Host ""
    }
    catch {
        Write-Host "❌ Failed to get deployer address. Make sure key '$DeployerKey' exists." -ForegroundColor Red
        Write-Host "   Create one with: xiond keys add $DeployerKey" -ForegroundColor Yellow
        exit 1
    }
    
    # Store NFT contract
    Write-Host "📤 Storing NFT contract..." -ForegroundColor Cyan
    $nftWasmPath = "contracts\superfan-nft\artifacts\superfan_nft.wasm"
    if (-not (Test-Path $nftWasmPath)) {
        Write-Host "❌ NFT wasm file not found: $nftWasmPath" -ForegroundColor Red
        Write-Host "   Make sure contracts are built and optimized first." -ForegroundColor Yellow
        exit 1
    }
    
    $storeNftCmd = "xiond tx wasm store `"$nftWasmPath`" --from $DeployerKey --chain-id $ChainId --node $RpcUrl --gas auto --gas-adjustment 1.3 --gas-prices $GasPrices --output json -y"
    $nftResult = Invoke-Expression $storeNftCmd | ConvertFrom-Json
    
    if ($nftResult.code -ne 0) {
        Write-Host "❌ Failed to store NFT contract: $($nftResult.raw_log)" -ForegroundColor Red
        exit 1
    }
    
    $nftCodeId = ($nftResult.logs[0].events | Where-Object { $_.type -eq "store_code" }).attributes | Where-Object { $_.key -eq "code_id" } | Select-Object -ExpandProperty value
    Write-Host "✅ NFT Contract Code ID: $nftCodeId" -ForegroundColor Green
    
    # Store Leaderboard contract
    Write-Host "📤 Storing Leaderboard contract..." -ForegroundColor Cyan
    $leaderboardWasmPath = "contracts\superfan-leaderboard\artifacts\superfan_leaderboard.wasm"
    if (-not (Test-Path $leaderboardWasmPath)) {
        Write-Host "❌ Leaderboard wasm file not found: $leaderboardWasmPath" -ForegroundColor Red
        exit 1
    }
    
    $storeLeaderboardCmd = "xiond tx wasm store `"$leaderboardWasmPath`" --from $DeployerKey --chain-id $ChainId --node $RpcUrl --gas auto --gas-adjustment 1.3 --gas-prices $GasPrices --output json -y"
    $leaderboardResult = Invoke-Expression $storeLeaderboardCmd | ConvertFrom-Json
    
    if ($leaderboardResult.code -ne 0) {
        Write-Host "❌ Failed to store Leaderboard contract: $($leaderboardResult.raw_log)" -ForegroundColor Red
        exit 1
    }
    
    $leaderboardCodeId = ($leaderboardResult.logs[0].events | Where-Object { $_.type -eq "store_code" }).attributes | Where-Object { $_.key -eq "code_id" } | Select-Object -ExpandProperty value
    Write-Host "✅ Leaderboard Contract Code ID: $leaderboardCodeId" -ForegroundColor Green
    
    # Instantiate NFT contract
    Write-Host "🏗️ Instantiating NFT contract..." -ForegroundColor Cyan
    $nftInitMsg = @{
        name = "MeloFan Badges"
        symbol = "MFBADGE"
        minter = $deployerAddress
    } | ConvertTo-Json -Compress
    
    $instantiateNftCmd = "xiond tx wasm instantiate $nftCodeId '$nftInitMsg' --from $DeployerKey --chain-id $ChainId --node $RpcUrl --gas auto --gas-adjustment 1.3 --gas-prices $GasPrices --label `"melofan-nft`" --output json -y"
    $nftInstantiateResult = Invoke-Expression $instantiateNftCmd | ConvertFrom-Json
    
    if ($nftInstantiateResult.code -ne 0) {
        Write-Host "❌ Failed to instantiate NFT contract: $($nftInstantiateResult.raw_log)" -ForegroundColor Red
        exit 1
    }
    
    $nftContractAddress = ($nftInstantiateResult.logs[0].events | Where-Object { $_.type -eq "instantiate" }).attributes | Where-Object { $_.key -eq "_contract_address" } | Select-Object -ExpandProperty value
    Write-Host "✅ NFT Contract Address: $nftContractAddress" -ForegroundColor Green
    
    # Instantiate Leaderboard contract
    Write-Host "🏗️ Instantiating Leaderboard contract..." -ForegroundColor Cyan
    $leaderboardInitMsg = @{
        nft_contract = $nftContractAddress
        min_score_for_badge = 100
    } | ConvertTo-Json -Compress
    
    $instantiateLeaderboardCmd = "xiond tx wasm instantiate $leaderboardCodeId '$leaderboardInitMsg' --from $DeployerKey --chain-id $ChainId --node $RpcUrl --gas auto --gas-adjustment 1.3 --gas-prices $GasPrices --label `"melofan-leaderboard`" --output json -y"
    $leaderboardInstantiateResult = Invoke-Expression $instantiateLeaderboardCmd | ConvertFrom-Json
    
    if ($leaderboardInstantiateResult.code -ne 0) {
        Write-Host "❌ Failed to instantiate Leaderboard contract: $($leaderboardInstantiateResult.raw_log)" -ForegroundColor Red
        exit 1
    }
    
    $leaderboardContractAddress = ($leaderboardInstantiateResult.logs[0].events | Where-Object { $_.type -eq "instantiate" }).attributes | Where-Object { $_.key -eq "_contract_address" } | Select-Object -ExpandProperty value
    Write-Host "✅ Leaderboard Contract Address: $leaderboardContractAddress" -ForegroundColor Green
    
    # Update NFT minter
    Write-Host "🔧 Setting leaderboard as NFT minter..." -ForegroundColor Cyan
    $updateMinterMsg = @{
        update_minter = @{
            new_minter = $leaderboardContractAddress
        }
    } | ConvertTo-Json -Compress
    
    $updateMinterCmd = "xiond tx wasm execute $nftContractAddress '$updateMinterMsg' --from $DeployerKey --chain-id $ChainId --node $RpcUrl --gas auto --gas-adjustment 1.3 --gas-prices $GasPrices --output json -y"
    $updateResult = Invoke-Expression $updateMinterCmd | ConvertFrom-Json
    
    if ($updateResult.code -ne 0) {
        Write-Host "❌ Failed to update NFT minter: $($updateResult.raw_log)" -ForegroundColor Red
        exit 1
    }
    
    Write-Host "✅ NFT minter updated successfully" -ForegroundColor Green
    
    # Update environment file
    Write-Host "📝 Updating environment configuration..." -ForegroundColor Cyan
    Update-EnvFile -LeaderboardAddress $leaderboardContractAddress -NftAddress $nftContractAddress
    
    Write-Host ""
    Write-Host "✅ Deployment complete!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📝 Contract Addresses:" -ForegroundColor Yellow
    Write-Host "NFT Contract: $nftContractAddress"
    Write-Host "Leaderboard Contract: $leaderboardContractAddress"
    Write-Host ""
    Write-Host "🎉 Your MeloFan Leaderboard is ready to use!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Yellow
    Write-Host "1. Restart your Expo development server: npm start"
    Write-Host "2. The app will now connect to your deployed contracts"
    Write-Host "3. Test the app with real blockchain transactions"
}

# Update environment file
function Update-EnvFile {
    param(
        [string]$LeaderboardAddress,
        [string]$NftAddress
    )
    
    $envPath = ".env"
    $envContent = ""
    
    if (Test-Path $envPath) {
        $envContent = Get-Content $envPath -Raw
    }
    
    $updates = @{
        "LEADERBOARD_CONTRACT_ADDRESS" = $LeaderboardAddress
        "NFT_CONTRACT_ADDRESS" = $NftAddress
        "EXPO_PUBLIC_LEADERBOARD_CONTRACT_ADDRESS" = $LeaderboardAddress
        "EXPO_PUBLIC_NFT_CONTRACT_ADDRESS" = $NftAddress
    }
    
    foreach ($key in $updates.Keys) {
        $value = $updates[$key]
        $pattern = "^$key=.*$"
        
        if ($envContent -match $pattern) {
            $envContent = $envContent -replace $pattern, "$key=$value"
        } else {
            $envContent += "`n$key=$value"
        }
    }
    
    Set-Content $envPath $envContent
    Write-Host "✅ Environment file updated" -ForegroundColor Green
}

# Main execution
try {
    Test-Prerequisites
    Build-Contracts
    Optimize-Contracts
    Deploy-Contracts
}
catch {
    Write-Host ""
    Write-Host "❌ Deployment failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}