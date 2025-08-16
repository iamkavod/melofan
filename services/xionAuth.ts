import React from 'react';
import { 
  useAbstraxionAccount, 
  useAbstraxionSigningClient
} from '@burnt-labs/abstraxion-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SigningStargateClient } from '@cosmjs/stargate';
import { coins } from '@cosmjs/amino';

export interface XionAccount {
  bech32Address: string;
  isConnected: boolean;
  publicKey?: Uint8Array;
}

export class XionAuthService {
  private account: XionAccount | null = null;
  private signingClient: any = null;
  private modalControl: any = null;

  constructor() {
    // Initialize with React hooks will be done in provider context
  }

  // This will be called from React context with hooks
  initializeWithHooks(account: any, client: any, modal: any) {
    this.account = account ? {
      bech32Address: account.bech32Address,
      isConnected: true,
      publicKey: account.publicKey
    } : null;
    this.signingClient = client;
    this.modalControl = modal;
  }

  async connect(): Promise<XionAccount> {
    try {
      if (!this.modalControl) {
        throw new Error('Modal control not initialized');
      }

      // Open the Abstraxion modal for authentication
      this.modalControl.show();
      
      // Wait for connection (this would be handled by the modal)
      // In a real implementation, you'd wait for the modal to complete
      const waitForConnection = () => {
        return new Promise<XionAccount>((resolve, reject) => {
          const checkConnection = setInterval(() => {
            if (this.account?.isConnected) {
              clearInterval(checkConnection);
              resolve(this.account);
            }
          }, 1000);

          // Timeout after 30 seconds
          setTimeout(() => {
            clearInterval(checkConnection);
            reject(new Error('Connection timeout'));
          }, 30000);
        });
      };

      const account = await waitForConnection();
      await AsyncStorage.setItem('xion_account', JSON.stringify(account));
      return account;
    } catch (error) {
      console.error('Connection failed:', error);
      throw new Error('Failed to connect to XION');
    }
  }

  async getStoredAccount(): Promise<XionAccount | null> {
    try {
      const stored = await AsyncStorage.getItem('xion_account');
      if (stored) {
        const account = JSON.parse(stored);
        this.account = account;
        return account;
      }
      return null;
    } catch (error) {
      console.error('Failed to get stored account:', error);
      return null;
    }
  }

  async logout(): Promise<void> {
    try {
      this.account = null;
      this.signingClient = null;
      await AsyncStorage.removeItem('xion_account');
    } catch (error) {
      console.error('Logout failed:', error);
      throw new Error('Logout failed');
    }
  }

  async signAndBroadcast(messages: any[]): Promise<any> {
    if (!this.signingClient || !this.account) {
      throw new Error('Not connected to XION');
    }

    try {
      const fee = {
        amount: coins(2000, 'uxion'),
        gas: '200000',
      };

      const result = await this.signingClient.signAndBroadcast(
        this.account.bech32Address,
        messages,
        fee,
        'MeloFan Leaderboard transaction'
      );

      if (result.code !== 0) {
        throw new Error(`Transaction failed: ${result.rawLog}`);
      }

      return result;
    } catch (error) {
      console.error('Transaction failed:', error);
      throw new Error(`Transaction broadcast failed: ${error}`);
    }
  }

  async executeContract(
    contractAddress: string, 
    msg: Record<string, any>, 
    funds: any[] = []
  ): Promise<any> {
    if (!this.signingClient || !this.account) {
      throw new Error('Not connected to XION');
    }

    try {
      const executeMsg = {
        typeUrl: '/cosmwasm.wasm.v1.MsgExecuteContract',
        value: {
          sender: this.account.bech32Address,
          contract: contractAddress,
          msg: new TextEncoder().encode(JSON.stringify(msg)),
          funds: funds,
        },
      };

      return await this.signAndBroadcast([executeMsg]);
    } catch (error) {
      console.error('Contract execution failed:', error);
      throw new Error(`Contract execution failed: ${error}`);
    }
  }

  getAccount(): XionAccount | null {
    return this.account;
  }

  isConnected(): boolean {
    return !!this.account?.isConnected;
  }

  getAddress(): string | null {
    return this.account?.bech32Address || null;
  }
}

// Create a singleton instance
export const xionAuth = new XionAuthService();

// React Hook for XION Authentication
export const useXionAuth = () => {
  const { data: account } = useAbstraxionAccount();
  const { client } = useAbstraxionSigningClient();
  // Initialize the service with hook data
  React.useEffect(() => {
    xionAuth.initializeWithHooks(account, client || null, { show: () => console.log('Modal show not available') });
  }, [account, client]);

  return {
    account: xionAuth.getAccount(),
    isConnected: xionAuth.isConnected(),
    connect: () => xionAuth.connect(),
    logout: () => xionAuth.logout(),
    signAndBroadcast: (messages: any[]) => xionAuth.signAndBroadcast(messages),
    executeContract: (contractAddress: string, msg: Record<string, any>, funds?: any[]) => 
      xionAuth.executeContract(contractAddress, msg, funds),
  };
};