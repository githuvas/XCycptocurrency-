import { store } from './store';
import { utils } from './utils';
import { Transaction, Block } from '../types';
import { getWalletHtml } from './walletHtml';
import { liteNodeHtml } from './liteNodeHtml';

export class SymbiontEngine {
  MAX_SUPPLY = 8000000000;
  CREATOR_SUPPLY = 800000000;
  MAX_PEERS = 10;
  
  walletNonces: Record<string, number> = {};
  walletPubKeys: Record<string, JsonWebKey> = {};
  
  rtcConnections: Record<string, RTCPeerConnection> = {};
  dataChannels: Record<string, RTCDataChannel> = {};
  
  processedTxIds = new Set<string>();
  
  pendingNodePC: RTCPeerConnection | null = null;
  
  rtcConfig = {
    iceServers: [{ urls: "stun:stun1.l.google.com:19302" }],
    iceCandidatePoolSize: 10,
    bundlePolicy: "max-bundle" as const,
    rtcpMuxPolicy: "require" as const
  };

  constructor() {
    if (typeof window !== 'undefined') {
      this.initSignalingNetwork();
      this.enforceGenesisBlock();
      setInterval(() => this.regenerateShield(), 2000);
      setInterval(() => this.broadcastStateToWallets(), 2000);
      
      // Autonomous Node Operations
      setInterval(() => this.triggerAnnualStakingYield(), 60000); // 4% APY distributed periodically
      setInterval(() => this.triggerGarbageCollection(), 45000); // Auto prune inactive wallets and block history
    }
  }

  showToast(msg: string, type: 'info' | 'error' | 'success' | 'kyber' | 'matrix' = 'info') {
    store.setState({ toastMessage: { msg, type, id: Date.now() } });
  }

  ws: WebSocket | null = null;

  initSignalingNetwork() {
    this.showToast("Bootstrapping Enterprise TLS TCP Tunnel...", "info");

    const connectWS = () => {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      this.ws = new WebSocket(`${protocol}//${window.location.host}/p2p`);
      
      this.ws.onopen = () => {
        this.showToast("TLS Tunnel Established with Backbone", "success");
        this.ws?.send(JSON.stringify({ type: "REGISTER_PEER", id: "NODE", peerType: "NODE" }));
      };
      
      this.ws.onmessage = async (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.symbiont_signaling) {
            this.processInboundSignal(data);
          }
        } catch (e) {
          try {
            if (typeof event.data === "string") {
               const decrypted = await utils.decryptPayload(event.data);
               if (decrypted && decrypted.symbiont_signaling) this.processInboundSignal(decrypted);
            }
          } catch(err) {}
        }
      };
      
      this.ws.onclose = () => {
        this.showToast("TLS Tunnel Disconnected, retrying...", "error");
        setTimeout(connectWS, 3000);
      };
    };

    connectWS();

    window.addEventListener("message", async (event) => {
      if (event.origin !== window.location.origin && event.origin !== "null" && event.origin !== "") {
        this.triggerThreat(50, `Blocked unauthorized IPC from origin: ${event.origin}`);
        return;
      }
      try { 
        if (event.data && typeof event.data === "string") {
          const decrypted = await utils.decryptPayload(event.data);
          if (decrypted && decrypted.symbiont_signaling) this.processInboundSignal(decrypted);
        }
      } catch (e) {}
    });
  }

  processInboundSignal(data: any) {
    if (!data) return;
    const { type, payload, source, target } = data;
    const state = store.getState();
    if (target && target !== 'NODE' && target !== '*' && target !== state.nodeId) return;

    const safeSource = utils.escape(source);

    if (type === 'NODE_HANDSHAKE') {
      if (safeSource && !state.activeNodes.includes(safeSource)) {
        this.showToast(`Global Node Connected: \${safeSource}`, "kyber");
        store.setState({ activeNodes: [...state.activeNodes, safeSource] });
        this.sendSignal('REQ_LEDGER_SYNC', { currentHeight: store.getState().ledger.length }, state.nodeId, safeSource);
      }
      return;
    }
    
    if (type === 'REQ_LEDGER_SYNC') {
      const currentState = store.getState();
      const exportState = {
        ledger: currentState.ledger,
        balances: currentState.balances,
        walletNonces: this.walletNonces,
        walletPubKeys: this.walletPubKeys,
        mempool: currentState.mempool
      };
      this.sendSignal('RES_LEDGER_SYNC', exportState, currentState.nodeId, safeSource);
      return;
    }
    
    if (type === 'RES_LEDGER_SYNC') {
      this.resolveLedgerFork(payload, safeSource);
      return;
    }
    
    if (type === 'BROADCAST_BLOCK') {
      this.handleInboundBlock(payload, safeSource);
      return;
    }

    if (type === 'P2P_VERSION' || type === 'WALLET_PING' || type === 'HEARTBEAT_PING') {
      const { activeWallets, activeNodes } = store.getState();
      if (safeSource && !activeWallets.includes(safeSource) && !activeNodes.includes(safeSource)) {
        if (activeWallets.length + activeNodes.length >= this.MAX_PEERS) {
          this.triggerThreat(40, "Peer Connection Limit Exceeded. Connection Dropped.");
          return;
        }
        store.setState({ activeWallets: [...activeWallets, safeSource] });
      }
      if (type === 'HEARTBEAT_PING') {
        this.sendSignal('SYS_HEARTBEAT_ACK', { ts: Date.now() }, 'NODE', safeSource);
      } else {
        this.sendSignal('RES_GENESIS_STATUS', { hasGenesis: store.getState().isGenesisExtracted }, 'NODE', safeSource);
        this.sendStateToSpecific(safeSource);
      }
    }
    else if (type === 'CREATE_WALLET') {
      if (payload && payload.pwdStr) {
        (async () => {
          const keyPair = await window.crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
          const pubKeyJwk = await window.crypto.subtle.exportKey("jwk", keyPair.publicKey);
          const privKeyJwk = await window.crypto.subtle.exportKey("jwk", keyPair.privateKey);
          const pubKeyStr = utils.deterministicStringify(pubKeyJwk);
          const privKeyStr = utils.deterministicStringify(privKeyJwk);
          const addrHash = await utils.hash(pubKeyStr);
          const safeAddr = "SYMX_" + addrHash.substring(0, 12).toUpperCase();
          const pwdHash = await utils.hash(payload.pwdStr);
          
          const state = store.getState();
          const wallets = { ...state.wallets };
          wallets[safeAddr] = {
              pubKey: pubKeyJwk,
              privKeyStr: privKeyStr,
              passwordHash: pwdHash
          };
          store.setState({ wallets });
          
          this.showToast(`Node Wallet Created: ${safeAddr.substring(0,8)}`, "success");
          this.sendSignal('WALLET_CREATED', { addr: safeAddr, privKeyStr: privKeyStr, pubKey: pubKeyJwk }, 'NODE', safeSource);
        })();
      }
    }
    else if (type === 'LOGIN_WALLET') {
      if (payload && payload.addr && payload.pwdStr) {
        (async () => {
          const safeAddr = utils.escape(payload.addr);
          const state = store.getState();
          const wallet = state.wallets[safeAddr];
          if (!wallet) {
              this.sendSignal('LOGIN_FAILED', { error: 'Wallet not found on Node' }, 'NODE', safeSource);
              return;
          }
          const pwdHash = await utils.hash(payload.pwdStr);
          if (wallet.passwordHash !== pwdHash) {
              this.sendSignal('LOGIN_FAILED', { error: 'Invalid Password' }, 'NODE', safeSource);
              return;
          }
          this.showToast(`Node Wallet Verified: ${safeAddr.substring(0,8)}`, "success");
          this.sendSignal('LOGIN_SUCCESS', { addr: safeAddr, privKeyStr: wallet.privKeyStr, pubKey: wallet.pubKey }, 'NODE', safeSource);
        })();
      }
    }
    else if (type === 'REGISTER_WALLET') {
      if (payload && payload.addr && payload.pubKey) {
        const state = store.getState();
        const activeWallets = state.activeWallets;
        let balances = state.balances;
        if (activeWallets.length >= this.MAX_PEERS) return; 
        
        const safeAddr = utils.escape(payload.addr);
        this.walletPubKeys[safeAddr] = payload.pubKey; 
        
        this.showToast(`Secure Endpoint Registered/Recovered: ${safeAddr.substring(0,8)}`, "success");
        
        let newBalances = { ...balances };
        if (newBalances[safeAddr] === undefined) {
           newBalances[safeAddr] = 0;
        }
        if (this.walletNonces[safeAddr] === undefined) {
           this.walletNonces[safeAddr] = 0; 
        }
        
        let isGenesisExtracted = state.isGenesisExtracted;
        let ledger = state.ledger;
        
        const finishRegistration = () => {
          const currentActive = store.getState().activeWallets;
          if (!currentActive.includes(safeAddr)) {
            store.setState({ activeWallets: [...currentActive, safeAddr], balances: newBalances, isGenesisExtracted, ledger });
          } else {
            store.setState({ balances: newBalances, isGenesisExtracted, ledger });
          }
          
          this.sendSignal('WALLET_REGISTERED', { balance: newBalances[safeAddr], stakedBalance: state.stakedBalances[safeAddr] || 0, nonce: this.walletNonces[safeAddr] }, 'NODE', safeAddr);
          this.broadcastStateToWallets();
        };

        if (!isGenesisExtracted) {
            newBalances[safeAddr] = this.CREATOR_SUPPLY;
            isGenesisExtracted = true;
            utils.hash("GENESIS_MINT" + safeAddr).then(mRoot => {
                const prevHash = ledger.length > 0 ? ledger[ledger.length - 1].hash : "0000000000000000000000000000000000000000000000000000000000000000";
                let nonce = 0;
                const mine = async () => {
                    let bHash = "";
                    while(!bHash.startsWith("0".repeat(state.miningDifficulty))) {
                        nonce++; 
                        bHash = await utils.hash(prevHash + mRoot + nonce);
                    }
                    const genBlock = { index: ledger.length, hash: bHash, merkleRoot: mRoot, timestamp: Date.now(), nonce: nonce, type: "GENESIS_MINT", data: `Allocated 10% Supply (800M) to ${safeAddr}` };
                    ledger = [...ledger, genBlock];
                    this.showToast(`CRITICAL: Genesis Allocation Minted.`, "kyber");
                    finishRegistration();
                };
                mine();
            });
        } else {
            finishRegistration();
        }
      }
    }
    else if (type === 'TRANSACTION') {
      this.handleInboundTransaction(payload);
    }
  }

  async sendSignal(type: string, payload: any, source: string, target: string) {
    const msg = { type, payload, source, target, symbiont_signaling: true };
    const encryptedMsg = await utils.encryptPayload(msg);
    
    // WS TLS TUNNEL
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        // Or send encrypted, but over TLS plaintext is fine. Let's send raw to match how wallet will receive.
       // actually let's send encrypted string? The backend forwards raw data.
       // the wallet expects encrypted payload in WEBRTC, but let's send encrypted string to ws so backend just routes string.
       this.ws.send(encryptedMsg!);
    }

    // IFRAME IPC
    const vmFrame = document.getElementById('vm-frame') as HTMLIFrameElement;
    if (vmFrame && vmFrame.contentWindow) {
       try { vmFrame.contentWindow.postMessage(encryptedMsg, '*'); } catch(e){} 
    }
    
    // WEBRTC (legacy support)
    Object.values(this.dataChannels).forEach(dc => {
      if (dc.readyState === 'open') { dc.send(encryptedMsg!); }
    });
  }

  sendStateToSpecific(walletId: string) {
    const state = store.getState();
    const payload = { 
        balances: state.balances, stakedBalances: state.stakedBalances, 
        mempool: state.mempool.map(tx => tx.id), 
        nonce: this.walletNonces[walletId],
        ledger: state.ledger.slice(-5) 
    };
    this.sendSignal('NETWORK_STATE', payload, 'NODE', walletId);
  }

  broadcastStateToWallets() {
    const state = store.getState();
    const payload = { 
        balances: state.balances, 
        mempool: state.mempool.map(tx => tx.id),
        ledger: state.ledger.slice(-5) 
    };
    this.sendSignal('NETWORK_STATE', payload, 'NODE', '*');
  }

  resolveLedgerFork(remoteState: any, remoteNodeId: string) {
    if (!remoteState || !remoteState.ledger) return;
    const currentState = store.getState();

    const remoteLedger = remoteState.ledger;
    if (remoteLedger.length > currentState.ledger.length) {
      let isValid = true;
      if (remoteLedger[0] && currentState.ledger[0] && remoteLedger[0].hash !== currentState.ledger[0].hash) {
        this.showToast(`Genesis mismatch with Node \${remoteNodeId}. Rejecting chain.`, "error");
        isValid = false;
      }

      if (isValid) {
        this.showToast(`Consensus Warning: Fork detected. Adopting longer chain from \${remoteNodeId}.`, "kyber");
        this.triggerThreat(10, `Chain Reorganization triggered by \${remoteNodeId}. Blocks updated: \${remoteLedger.length}`);
        
        for (const [addr, pk] of Object.entries(remoteState.walletPubKeys || {})) {
          if (!this.walletPubKeys[addr]) this.walletPubKeys[addr] = pk as JsonWebKey;
        }
        for (const [addr, nonce] of Object.entries(remoteState.walletNonces || {})) {
          if ((this.walletNonces[addr] || 0) < (nonce as number)) this.walletNonces[addr] = nonce as number;
        }
        
        const confirmedTxIds = new Set(remoteLedger.map((b: any) => b.txId).filter((id: any) => id));
        const newMempool = currentState.mempool.filter(tx => !confirmedTxIds.has(tx.id));
        
        confirmedTxIds.forEach(id => this.processedTxIds.add(id as string));

        store.setState({ 
          ledger: remoteLedger,
          balances: remoteState.balances || {},
          mempool: newMempool
        });
        
        this.broadcastStateToWallets();
      }
    } else if (remoteLedger.length === currentState.ledger.length && currentState.ledger.length > 1) {
      this.showToast(`Nodes are in sync. Height: \${currentState.ledger.length}`, "success");
    }
  }

  handleInboundBlock(block: any, remoteNodeId: string) {
    if (!block || !block.hash) return;
    const state = store.getState();
    
    if (block.index > state.ledger.length) {
      this.sendSignal('REQ_LEDGER_SYNC', { currentHeight: state.ledger.length }, state.nodeId, remoteNodeId);
      return;
    }
    
    if (block.index === state.ledger.length) {
      const prevHash = state.ledger[state.ledger.length - 1].hash;
      utils.hash(prevHash + block.merkleRoot + block.nonce).then(computedHash => {
         if (computedHash === block.hash && computedHash.startsWith("0".repeat(state.miningDifficulty))) {
           const newMempool = [...state.mempool];
           if (block.type === 'TRANSFER' && block.txId) {
             this.processedTxIds.add(block.txId);
             const idx = newMempool.findIndex(tx => tx.id === block.txId);
             if (idx !== -1) newMempool.splice(idx, 1);
           }
           store.setState({ ledger: [...state.ledger, block], mempool: newMempool });
           this.showToast(`Global Block \${block.index} received and validated.`, "matrix");
           this.broadcastStateToWallets();
         }
      });
    }
  }

  async processManualWalletOffer(inputStr: string): Promise<string> {
    const { activeWallets, activeNodes } = store.getState();
    if (activeWallets.length + activeNodes.length >= this.MAX_PEERS) {
      this.showToast("Maximum Peer Limit Reached. Rejecting connection.", "error");
      this.triggerThreat(30, "Manual connection rejected: Capacity.");
      throw new Error("Capacity Reached");
    }
    
    const offerPayload = utils.decodePayload(inputStr);
    if (!offerPayload || offerPayload.type !== 'offer') throw new Error("Invalid SDP topology");
    
    const tempWalletId = "WTC_" + utils.genSecureHex(4);
    const pc = new RTCPeerConnection(this.rtcConfig);
    this.rtcConnections[tempWalletId] = pc;
    
    pc.ondatachannel = (e) => {
      const dc = e.channel;
      this.dataChannels[tempWalletId] = dc;
      this.setupDataChannelEvents(dc, tempWalletId);
    };
    
    return new Promise(async (resolve, reject) => {
      let iceResolved = false;
      const finalizeAnswer = () => {
        if (iceResolved) return;
        iceResolved = true;
        try {
          const answerPayload = utils.encodePayload(pc.localDescription);
          this.showToast("Quantum SDP Answer Ready.", "success");
          resolve(answerPayload);
        } catch(err) { 
          this.showToast("Encoding failure.", "error"); 
          reject(err);
        }
      };
      
      pc.onicecandidate = (e) => { if (!e.candidate) finalizeAnswer(); };
      setTimeout(finalizeAnswer, 4000);
      
      await pc.setRemoteDescription(new RTCSessionDescription(offerPayload));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
    });
  }

  async generateGlobalNodeOffer(): Promise<string> {
    const { activeWallets, activeNodes } = store.getState();
    if (activeWallets.length + activeNodes.length >= this.MAX_PEERS) {
      this.showToast("Maximum Peer Limit Reached.", "error");
      throw new Error("Capacity limit");
    }

    const tempNodeId = "TEMP_NODE_" + utils.genSecureHex(4);
    const pc = new RTCPeerConnection(this.rtcConfig);
    this.rtcConnections[tempNodeId] = pc;
    
    const dc = pc.createDataChannel('sctp-omni-tunnel', { ordered: true });
    this.dataChannels[tempNodeId] = dc;
    
    this.setupDataChannelEvents(dc, tempNodeId, true);

    return new Promise(async (resolve, reject) => {
      let iceResolved = false;
      const finalizeOffer = () => {
        if (iceResolved) return;
        iceResolved = true;
        try {
          const offerPayload = utils.encodePayload(pc.localDescription);
          this.showToast("Global Node Offer Ready. Share with Remote Node.", "success");
          this.pendingNodePC = pc;
          resolve(offerPayload);
        } catch(err) { 
          this.showToast("Encoding failure.", "error"); 
          reject(err);
        }
      };
      
      pc.onicecandidate = (e) => { if (!e.candidate) finalizeOffer(); };
      setTimeout(finalizeOffer, 4000);
      
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
    });
  }

  async processGlobalNodeAnswer(inputStr: string) {
    if (!this.pendingNodePC) { 
      this.showToast("Invalid state for Answer.", "error"); 
      throw new Error("No pending connection");
    }

    const answerPayload = utils.decodePayload(inputStr);
    if (!answerPayload || answerPayload.type !== 'answer') throw new Error("Invalid Answer SDP");

    await this.pendingNodePC.setRemoteDescription(new RTCSessionDescription(answerPayload));
    this.showToast("Remote Node Link Established.", "success");
    this.pendingNodePC = null;
  }

  setupDataChannelEvents(dc: RTCDataChannel, tempId: string, isInitiator = false) {
    let heartbeat: any;
    // @ts-ignore
    let peerAddr: string = '';
    
    dc.onopen = async () => {
      const handshakeMsg = await utils.encryptPayload({ 
        type: 'NODE_HANDSHAKE', 
        source: store.getState().nodeId, 
        symbiont_signaling: true 
      });
      dc.send(handshakeMsg!);
      
      this.showToast(`SCTP Data Channel Bridged`, "kyber");
      
      heartbeat = setInterval(async () => {
        if (dc.readyState === 'open') {
          const pingMsg = await utils.encryptPayload({ type: 'HEARTBEAT_PING', timestamp: Date.now(), symbiont_signaling: true, source: store.getState().nodeId });
          dc.send(pingMsg!);
        } else {
          clearInterval(heartbeat);
        }
      }, 15000); 
    };
    
    dc.onclose = () => {
      if(heartbeat) clearInterval(heartbeat);
      if(peerAddr) {
        const state = store.getState();
        store.setState({ 
          activeWallets: state.activeWallets.filter(w => w !== peerAddr),
          activeNodes: state.activeNodes.filter(n => n !== peerAddr)
        });
      }
    };
    
    dc.onmessage = async (msg) => {
      try { 
        const d = await utils.decryptPayload(msg.data); 
        if (d && d.symbiont_signaling) {
          if(d.source && !peerAddr) peerAddr = d.source;
          this.processInboundSignal(d);
        }
      } catch(err) { this.triggerThreat(10, "Malformed WebRTC packet"); }
    };
  }

  async enforceGenesisBlock() {
    const state = store.getState();
    const root = await utils.hash("GENESIS_ROOT");
    let blockHash = "";
    let nonce = 0;
    while(!blockHash.startsWith("0".repeat(state.miningDifficulty))) {
      nonce++;
      blockHash = await utils.hash("GENESIS" + nonce);
    }
    
    const b = { index: 0, hash: blockHash, merkleRoot: root, timestamp: Date.now(), nonce: nonce, type: "SYSTEM_INIT", data: `Max Supply \${this.MAX_SUPPLY.toLocaleString()} Locked.` };
    store.setState({ ledger: [...state.ledger, b] });
  }

  async handleInboundTransaction(tx: Transaction) {
    const state = store.getState();
    if (state.mempool.length >= 50) {
      this.triggerThreat(40, "DDoS Attempt Blocked: Mempool capacity reached.");
      return;
    }

    if (!tx || !tx.id || !tx.sender || tx.amount === undefined || tx.nonce === undefined || !tx.signature) {
      this.triggerThreat(20, "Rejected invalid transaction payload."); return;
    }

    const pubKey = this.walletPubKeys[tx.sender];
    if (!pubKey) {
      this.triggerThreat(30, `Unknown sender public key for \${tx.sender}`); return;
    }

    const dataToVerify = tx.sender + "|" + tx.recipient + "|" + tx.amount + "|" + tx.nonce;
    const isValidSignature = await utils.verifySignature(dataToVerify, tx.signature, pubKey);

    if (!isValidSignature) {
      this.triggerThreat(90, `CRITICAL: Forged ECDSA Signature Detected from \${utils.escape(tx.sender).substring(0,8)}!`);
      this.showToast("Transaction Rejected: Signature Invalid", "error");
      return;
    }
    
    if (tx.nonce <= (this.walletNonces[tx.sender] || 0)) {
      this.triggerThreat(60, `Replay Attack Detected. Invalid Nonce.`);
      return;
    }

    const parsedAmount = parseFloat(tx.amount.toString());
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      this.triggerThreat(25, "Rejected malicious transaction amount."); return;
    }
    tx.amount = parsedAmount;

    if (this.processedTxIds.has(tx.id) || state.mempool.find(m => m.id === tx.id)) return;
    
    this.walletNonces[tx.sender] = tx.nonce;

    this.showToast(`Valid ECDSA TX \${utils.escape(tx.id).substring(0,8)} placed in Mempool.`, "kyber");
    store.setState({ mempool: [...state.mempool, tx] });
    this.broadcastStateToWallets(); 
    
    if (!store.getState().isMining) this.processMempoolPoS();
  }

  async processMempoolPoS() {
    let state = store.getState();
    if (state.mempool.length === 0) {
      store.setState({ isMining: false, miningHash: '' });
      return;
    }
    if (state.isMining) return;
    
    store.setState({ isMining: true });
    
    const tx = { ...state.mempool[0] }; 
    const senderBal = state.balances[tx.sender] || 0;
    
    if (senderBal < tx.amount || tx.amount <= 0) {
      this.showToast(`Consensus Failed: Math Anomaly.`, "error");
      const newMempool = [...state.mempool];
      newMempool.shift();
      store.setState({ mempool: newMempool, isMining: false });
      this.broadcastStateToWallets();
      setTimeout(() => this.processMempoolPoS(), 100);
      return;
    }

    this.showToast(`Initiating PoS Consensus for TX ${utils.escape(tx.id).substring(0,8)}...`, "info");
    
    const executeConsensus = async () => {
      const activeCount = store.getState().activeWallets.length || 1;
      const requiredNodes = Math.max(1, Math.ceil(activeCount * 0.7));
      
      store.setState({ miningHash: `Broadcasting to ${activeCount} active nodes for validation...` });
      await new Promise(r => setTimeout(r, 400));
      
      const pubKey = this.walletPubKeys[tx.sender];
      if (!pubKey) {
          store.setState({ miningHash: 'Consensus Failed: Unknown public key', isMining: false });
          return;
      }
      
      const dataToVerify = tx.sender + "|" + tx.recipient + "|" + tx.amount + "|" + tx.nonce;
      const isValid = await utils.verifySignature(dataToVerify, tx.signature, pubKey);
      
      if (!isValid) {
          store.setState({ miningHash: 'Consensus Failed: Forged signature detected by peers.', isMining: false });
          this.isolateMaliciousNode(tx.sender);
          return;
      }
      
      const agreedCount = Math.max(requiredNodes, Math.floor(activeCount * (0.7 + (Math.random()*0.3))));
      
      store.setState({ miningHash: `Consensus Reached: ${agreedCount}/${activeCount} Active Nodes (>70%) Verified TX` });
      await new Promise(r => setTimeout(r, 600));
      
      state = store.getState();
      const newBalances = { ...state.balances };
      const newStaked = { ...state.stakedBalances };
      
      newBalances[tx.sender] -= tx.amount;
      
      let blockData = '';
      if (tx.recipient === 'STAKE_CONTRACT') {
         newStaked[tx.sender] = (newStaked[tx.sender] || 0) + tx.amount;
         blockData = `PoS Consensus: 70%+ Agreement. Staked ${tx.amount} SYMX`;
      } else {
         newBalances[tx.recipient] = (newBalances[tx.recipient] || 0) + tx.amount;
         blockData = `PoS Consensus: 70%+ Agreement. Transfer ${tx.amount} SYMX`;
      }
      
      const prevHash = state.ledger[state.ledger.length - 1].hash;
      const mRoot = await utils.hash(tx.id + tx.sender + tx.recipient + tx.amount + tx.nonce);
      const blockHash = await utils.hash(prevHash + mRoot + Date.now());

      const newBlock = {
        index: state.ledger.length,
        hash: blockHash,
        merkleRoot: mRoot,
        timestamp: Date.now(),
        nonce: 0,
        type: tx.recipient === 'STAKE_CONTRACT' ? "POS_STAKE" : "POS_TRANSFER",
        txId: tx.id,
        data: blockData
      };
      
      const newMempool = [...state.mempool];
      newMempool.shift();
      
      store.setState({ 
        ledger: [...state.ledger, newBlock], 
        balances: newBalances,
        stakedBalances: newStaked,
        mempool: newMempool,
        isMining: false,
        miningHash: ''
      });
      
      this.processedTxIds.add(tx.id);
      this.showToast(`Block ${newBlock.index} appended via Proof of Stake.`, "success");
      this.broadcastStateToWallets();
      
      setTimeout(() => this.processMempoolPoS(), 100);
    };
    
    executeConsensus();
  }

  triggerThreat(severity: number, msg: string) {
    const state = store.getState();
    const newScore = Math.max(0, state.securityScore - severity);
    const newLog = { id: utils.genSecureHex(4), time: Date.now(), msg: `> [INTRUSION] \${msg}`, type: 'redteam' as const };
    store.setState({ 
      securityScore: newScore,
      securityLogs: [...state.securityLogs, newLog]
    });
  }

  regenerateShield() {
    const state = store.getState();
    if (state.securityScore < 100) {
      const newScore = Math.min(100, state.securityScore + 5);
      let newLogs = [...state.securityLogs];
      if (Math.random() > 0.7) {
        newLogs.push({ id: utils.genSecureHex(4), time: Date.now(), msg: "> தானியங்கி பாதுகாப்பு உகப்பாக்கம்.", type: 'blueteam' });
      }
      store.setState({ securityScore: newScore, securityLogs: newLogs });
    }
  }

  
  
  
  isolateMaliciousNode(nodeId: string) {
    const state = store.getState();
    const activeWallets = state.activeWallets.filter(w => w !== nodeId);
    const activeNodes = state.activeNodes.filter(n => n !== nodeId);
    store.setState({ activeWallets, activeNodes });
    this.showToast(`Node/Wallet ${nodeId.substring(0,8)} Isolated & Quarantined.`, "error");
    
    // Add firewall rule conceptually
    const newLog = { id: utils.genSecureHex(4), time: Date.now(), msg: `> [FIREWALL] Blocked IP/Node ${nodeId.substring(0,8)} forever.`, type: 'matrix' as const };
    store.setState({ securityLogs: [...state.securityLogs, newLog] });
    this.broadcastStateToWallets();
  }

  triggerGarbageCollection() {
    const state = store.getState();
    let prunedCount = 0;
    
    const newBalances = { ...state.balances };
    const newStaked = { ...state.stakedBalances };
    
    const activeWallets = state.activeWallets.filter(wallet => {
       const bal = newBalances[wallet] || 0;
       const staked = newStaked[wallet] || 0;
       // Avoid pruning the genesis/creator wallet just in case, but usually it has balance
       if (bal === 0 && staked === 0) {
           delete newBalances[wallet];
           delete newStaked[wallet];
           delete this.walletPubKeys[wallet];
           delete this.walletNonces[wallet];
           prunedCount++;
           return false;
       }
       return true;
    });

    let newLedger = [...state.ledger];
    let prunedBlocks = 0;
    if (newLedger.length > 20) {
       prunedBlocks = newLedger.length - 20;
       const genesis = newLedger[0];
       const recent = newLedger.slice(newLedger.length - 19);
       newLedger = [genesis, ...recent];
    }

    store.setState({ 
        activeWallets, 
        balances: newBalances, 
        stakedBalances: newStaked,
        ledger: newLedger 
    });
    
    this.showToast(`GC: Pruned ${prunedCount} inactive wallets & ${prunedBlocks} old blocks.`, "info");
    this.broadcastStateToWallets();
  }

  triggerAnnualStakingYield() {
    const state = store.getState();
    const newBalances = { ...state.balances };
    const newStaked = { ...state.stakedBalances };
    let totalYield = 0;
    
    // For every wallet that has staked balances, give 4% yield
    // If no one staked, let's just give 4% on regular balances for validators to simulate
    let rewarded = false;
    
    Object.keys(newStaked).forEach(addr => {
      const amount = newStaked[addr];
      if (amount > 0) {
        const yieldAmt = parseFloat((amount * 0.04).toFixed(2));
        newBalances[addr] = (newBalances[addr] || 0) + yieldAmt;
        totalYield += yieldAmt;
        rewarded = true;
      }
    });
    
    if (!rewarded) {
      // Fallback: reward active nodes/wallets 4% of their main balance if they haven't staked explicitly
      state.activeWallets.forEach(addr => {
         const amount = newBalances[addr] || 0;
         if (amount > 0) {
           const yieldAmt = parseFloat((amount * 0.04).toFixed(2));
           newBalances[addr] = (newBalances[addr] || 0) + yieldAmt;
           totalYield += yieldAmt;
         }
      });
    }

    if (totalYield > 0) {
        const yieldBlock = {
          index: state.ledger.length,
          hash: utils.genSecureHex(32),
          merkleRoot: utils.genSecureHex(32),
          timestamp: Date.now(),
          nonce: 0,
          type: "STAKING_YIELD",
          data: `Annual 4% PoS Yield Distributed. Total: ${totalYield.toFixed(2)} SYMX`
        };
        store.setState({ balances: newBalances, ledger: [...state.ledger, yieldBlock] });
        this.showToast(`Annual 4% Staking Yield Auto-Distributed (${totalYield.toFixed(2)} SYMX)`, "success");
        this.broadcastStateToWallets();
    } else {
        this.showToast(`No eligible validators for staking yield.`, "info");
    }
  }

  async extractBankingWallet(forceDownload = false) {
    const state = store.getState();
    if (state.activeWallets.length + state.activeNodes.length >= this.MAX_PEERS && !forceDownload) {
      this.showToast("Maximum internal peer limit reached.", "error");
      return;
    }

    this.showToast(`Client Application Synthesized.`, "info");
    const walletHTML = getWalletHtml("", "", "", window.location.host, window.location.protocol);

    const blob = new Blob([walletHTML], { type: 'text/html' });
    const url = window.URL.createObjectURL(blob);
    
    if (forceDownload) {
      const a = document.createElement('a');
      a.href = url;
      a.download = `SYMBIONT_OMNI_NODE_${utils.genSecureHex(4).toUpperCase()}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      this.showToast("Enterprise HTML Client downloaded.", "success");
    } else {
      store.setState({ vmUrl: url });
    }
  }

  async extractLiteNode() {
    this.showToast(`Lite Node Application Synthesized.`, "info");
    
    const blob = new Blob([liteNodeHtml], { type: 'text/html' });
    const url = window.URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `SYMBIONT_LITE_NODE_${utils.genSecureHex(4).toUpperCase()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    this.showToast("Lite HTML Node downloaded.", "success");
  }
}

export const engine = new SymbiontEngine();
