#!/usr/bin/env node

const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// XION Testnet Configuration
const CHAIN_ID = 'xion-testnet-1';
const RPC_URL = 'https://rpc.testnet.xion.burnt.com';
const DEPLOYER_KEY = 'deployer';
const GAS_PRICES = '0.025uxion';

console.log('🚀 Deploying MeloFan Leaderboard Contracts to XION Testnet\n');

// Check if xiond is installed
function checkXiondInstalled() {
  try {
    execSync('xiond version', { stdio: 'pipe' });
    return true;
  } catch (error) {
    console.error('❌ xiond not found. Please install XION CLI first:');
    console.error('Visit: https://docs.xion.burnt.com/develop/get-started/installation');
    return false;
  }
}

// Check if Docker is running
function checkDockerRunning() {
  try {
    execSync('docker ps', { stdio: 'pipe' });
    return true;
  } catch (error) {
    console.error('❌ Docker not running. Please start Docker Desktop.');
    return false;
  }
}

// Build contracts
function buildContracts() {
  console.log('📦 Building contracts...');
  
  const contractDirs = [
    'contracts/superfan-leaderboard',
    'contracts/superfan-nft'
  ];

  for (const dir of contractDirs) {
    if (!fs.existsSync(dir)) {
      console.error(`❌ Contract directory not found: ${dir}`);
      process.exit(1);
    }

    console.log(`Building ${dir}...`);
    try {
      execSync('cargo wasm', { 
        cwd: dir, 
        stdio: 'inherit' 
      });
    } catch (error) {
      console.error(`❌ Failed to build ${dir}`);
      process.exit(1);
    }
  }
}

// Optimize contracts
function optimizeContracts() {
  console.log('⚡ Optimizing contracts...');
  
  const contractDirs = [
    'contracts/superfan-leaderboard',
    'contracts/superfan-nft'
  ];

  for (const dir of contractDirs) {
    console.log(`Optimizing ${dir}...`);
    try {
      const absolutePath = path.resolve(dir);
      const containerName = `${path.basename(dir)}_cache`;
      
      const dockerCmd = `docker run --rm -v "${absolutePath}":/code --mount type=volume,source="${containerName}",target=/code/target --mount type=volume,source=registry_cache,target=/usr/local/cargo/registry cosmwasm/rust-optimizer:0.12.6`;
      
      execSync(dockerCmd, { stdio: 'inherit' });
    } catch (error) {
      console.error(`❌ Failed to optimize ${dir}`);
      process.exit(1);
    }
  }
}

// Store contract on chain
function storeContract(wasmPath, contractName) {
  console.log(`📤 Storing ${contractName} contract...`);
  
  try {
    const cmd = `xiond tx wasm store "${wasmPath}" --from ${DEPLOYER_KEY} --chain-id ${CHAIN_ID} --node ${RPC_URL} --gas auto --gas-adjustment 1.3 --gas-prices ${GAS_PRICES} --output json -y`;
    
    const result = execSync(cmd, { encoding: 'utf8' });
    const txResult = JSON.parse(result);
    
    if (txResult.code !== 0) {
      throw new Error(`Transaction failed: ${txResult.raw_log}`);
    }

    // Extract code ID from events
    const events = txResult.logs[0].events;
    const storeEvent = events.find(e => e.type === 'store_code');
    if (!storeEvent) {
      throw new Error('store_code event not found in transaction result');
    }

    const codeIdAttr = storeEvent.attributes.find(a => a.key === 'code_id');
    if (!codeIdAttr) {
      throw new Error('code_id not found in store_code event');
    }

    const codeId = codeIdAttr.value;
    console.log(`✅ ${contractName} Contract Code ID: ${codeId}`);
    return codeId;
  } catch (error) {
    console.error(`❌ Failed to store ${contractName} contract:`, error.message);
    process.exit(1);
  }
}

// Instantiate contract
function instantiateContract(codeId, initMsg, label, contractName) {
  console.log(`🏗️ Instantiating ${contractName} contract...`);
  
  try {
    const cmd = `xiond tx wasm instantiate ${codeId} '${JSON.stringify(initMsg)}' --from ${DEPLOYER_KEY} --chain-id ${CHAIN_ID} --node ${RPC_URL} --gas auto --gas-adjustment 1.3 --gas-prices ${GAS_PRICES} --label "${label}" --output json -y`;
    
    const result = execSync(cmd, { encoding: 'utf8' });
    const txResult = JSON.parse(result);
    
    if (txResult.code !== 0) {
      throw new Error(`Transaction failed: ${txResult.raw_log}`);
    }

    // Extract contract address from events
    const events = txResult.logs[0].events;
    const instantiateEvent = events.find(e => e.type === 'instantiate');
    if (!instantiateEvent) {
      throw new Error('instantiate event not found in transaction result');
    }

    const contractAddrAttr = instantiateEvent.attributes.find(a => a.key === '_contract_address');
    if (!contractAddrAttr) {
      throw new Error('_contract_address not found in instantiate event');
    }

    const contractAddress = contractAddrAttr.value;
    console.log(`✅ ${contractName} Contract Address: ${contractAddress}`);
    return contractAddress;
  } catch (error) {
    console.error(`❌ Failed to instantiate ${contractName} contract:`, error.message);
    process.exit(1);
  }
}

// Execute contract message
function executeContract(contractAddress, msg, contractName, actionName) {
  console.log(`🔧 ${actionName} on ${contractName}...`);
  
  try {
    const cmd = `xiond tx wasm execute ${contractAddress} '${JSON.stringify(msg)}' --from ${DEPLOYER_KEY} --chain-id ${CHAIN_ID} --node ${RPC_URL} --gas auto --gas-adjustment 1.3 --gas-prices ${GAS_PRICES} --output json -y`;
    
    const result = execSync(cmd, { encoding: 'utf8' });
    const txResult = JSON.parse(result);
    
    if (txResult.code !== 0) {
      throw new Error(`Transaction failed: ${txResult.raw_log}`);
    }

    console.log(`✅ ${actionName} completed`);
    return txResult;
  } catch (error) {
    console.error(`❌ Failed to ${actionName.toLowerCase()}:`, error.message);
    process.exit(1);
  }
}

// Get deployer address
function getDeployerAddress() {
  try {
    const result = execSync(`xiond keys show ${DEPLOYER_KEY} -a`, { encoding: 'utf8' });
    return result.trim();
  } catch (error) {
    console.error(`❌ Failed to get deployer address. Make sure key '${DEPLOYER_KEY}' exists:`, error.message);
    process.exit(1);
  }
}

// Update environment file
function updateEnvFile(leaderboardAddress, nftAddress) {
  console.log('📝 Updating environment configuration...');
  
  const envPath = '.env';
  let envContent = '';
  
  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, 'utf8');
  }

  // Update or add contract addresses
  const updates = {
    'LEADERBOARD_CONTRACT_ADDRESS': leaderboardAddress,
    'NFT_CONTRACT_ADDRESS': nftAddress,
    'EXPO_PUBLIC_LEADERBOARD_CONTRACT_ADDRESS': leaderboardAddress,
    'EXPO_PUBLIC_NFT_CONTRACT_ADDRESS': nftAddress,
  };

  for (const [key, value] of Object.entries(updates)) {
    const regex = new RegExp(`^${key}=.*$`, 'm');
    if (envContent.match(regex)) {
      envContent = envContent.replace(regex, `${key}=${value}`);
    } else {
      envContent += `\n${key}=${value}`;
    }
  }

  fs.writeFileSync(envPath, envContent);
  console.log('✅ Environment file updated');
}

// Main deployment function
async function main() {
  try {
    // Pre-flight checks
    if (!checkXiondInstalled()) return;
    if (!checkDockerRunning()) return;

    // Get deployer address
    const deployerAddress = getDeployerAddress();
    console.log(`👤 Deployer Address: ${deployerAddress}\n`);

    // Build contracts
    buildContracts();

    // Optimize contracts
    optimizeContracts();

    // Store NFT contract
    const nftWasmPath = 'contracts/superfan-nft/artifacts/superfan_nft.wasm';
    if (!fs.existsSync(nftWasmPath)) {
      console.error(`❌ NFT wasm file not found: ${nftWasmPath}`);
      process.exit(1);
    }
    const nftCodeId = storeContract(nftWasmPath, 'NFT');

    // Store Leaderboard contract
    const leaderboardWasmPath = 'contracts/superfan-leaderboard/artifacts/superfan_leaderboard.wasm';
    if (!fs.existsSync(leaderboardWasmPath)) {
      console.error(`❌ Leaderboard wasm file not found: ${leaderboardWasmPath}`);
      process.exit(1);
    }
    const leaderboardCodeId = storeContract(leaderboardWasmPath, 'Leaderboard');

    // Instantiate NFT contract
    const nftInitMsg = {
      name: 'MeloFan Badges',
      symbol: 'MFBADGE',
      minter: deployerAddress
    };
    const nftContractAddress = instantiateContract(nftCodeId, nftInitMsg, 'melofan-nft', 'NFT');

    // Instantiate Leaderboard contract
    const leaderboardInitMsg = {
      nft_contract: nftContractAddress,
      min_score_for_badge: 100
    };
    const leaderboardContractAddress = instantiateContract(leaderboardCodeId, leaderboardInitMsg, 'melofan-leaderboard', 'Leaderboard');

    // Update NFT minter to be the leaderboard contract
    const updateMinterMsg = {
      update_minter: {
        new_minter: leaderboardContractAddress
      }
    };
    executeContract(nftContractAddress, updateMinterMsg, 'NFT', 'Setting leaderboard as NFT minter');

    // Update environment file
    updateEnvFile(leaderboardContractAddress, nftContractAddress);

    console.log('\n✅ Deployment complete!');
    console.log('\n📝 Contract Addresses:');
    console.log(`NFT Contract: ${nftContractAddress}`);
    console.log(`Leaderboard Contract: ${leaderboardContractAddress}`);
    console.log('\n🎉 Your MeloFan Leaderboard is ready to use!');
    console.log('\nNext steps:');
    console.log('1. Restart your Expo development server: npm start');
    console.log('2. The app will now connect to your deployed contracts');
    console.log('3. Test the app with real blockchain transactions');

  } catch (error) {
    console.error('\n❌ Deployment failed:', error.message);
    process.exit(1);
  }
}

// Run deployment
if (require.main === module) {
  main();
}

module.exports = { main };