export interface Block {
  index: number;
  hash: string;
  merkleRoot: string;
  timestamp: number;
  nonce: number;
  type: string;
  txId?: string;
  data: string;
}

export interface Transaction {
  id: string;
  sender: string;
  recipient: string;
  amount: number;
  timestamp: number;
  nonce: number;
  signature: string;
}

export interface SecurityLog {
  id: string;
  time: number;
  msg: string;
  type: 'redteam' | 'blueteam' | 'matrix';
}

export interface AppState {
  nodeId: string;
  isGenesisExtracted: boolean;
  balances: Record<string, number>;
  stakedBalances: Record<string, number>;
  ledger: Block[];
  mempool: Transaction[];
  isMining: boolean;
  miningDifficulty: number;
  activeWallets: string[];
  activeNodes: string[];
  wallets: Record<string, any>;
  securityScore: number;
  securityLogs: SecurityLog[];
  miningHash?: string;
  vmUrl: string | null;
  toastMessage: { msg: string; type: 'info' | 'error' | 'success' | 'kyber' | 'matrix'; id: number } | null;
}
