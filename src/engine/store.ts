import { AppState } from '../types';
import { utils } from './utils';

type Listener = () => void;

class SymbiontStore {
  state: AppState = {
    nodeId: "NODE_" + utils.genSecureHex(4),
    isGenesisExtracted: false,
    balances: {},
    stakedBalances: {},
    ledger: [],
    mempool: [],
    isMining: false,
    miningDifficulty: 2,
    activeWallets: [],
    activeNodes: [],
    wallets: {},
    securityScore: 100,
    securityLogs: [
      { id: utils.genSecureHex(4), time: Date.now(), msg: "> Global Sync Engine Active.", type: 'matrix' },
      { id: utils.genSecureHex(4), time: Date.now(), msg: "> PBKDF2/AES Wallet Encryption Supported.", type: 'matrix' }
    ],
    miningHash: '',
    vmUrl: null,
    toastMessage: null,
  };

  private listeners = new Set<Listener>();

  subscribe = (listener: Listener) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getState = () => this.state;

  setState = (partial: Partial<AppState>) => {
    this.state = { ...this.state, ...partial };
    this.listeners.forEach(l => l());
  };
}

export const store = new SymbiontStore();
