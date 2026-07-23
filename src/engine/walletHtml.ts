export const getWalletHtml = (addr: string, pubKeyStr: string, privKeyStr: string, host: string, protocol: string) => `<!DOCTYPE html>
<html lang='ta'>
<head>
    <meta charset='UTF-8'>
    <meta name='viewport' content='width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no'>
    <meta http-equiv='Content-Security-Policy' content="default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self' stun: turn: https://relay.metered.ca wss: ws: https: http:;">
    <title>சிம்பியாண்ட் // P2P தன்னாட்சி கிளையன்ட்</title>
    <style>
        :root { --theme: #00f0ff; --bg: #030712; --panel: #0a0f1c; --text: #e2e8f0; }
        * { box-sizing: border-box; }
        body { font-family: 'Courier New', Courier, monospace; background: var(--bg); color: var(--text); margin: 0; padding: 10px; display: flex; flex-direction: column; align-items: center; min-height: 100vh; overflow-x: hidden; }
        .app-container { background: rgba(10,15,28,0.85); backdrop-filter: blur(20px); border: 1px solid rgba(0,240,255,0.2); border-radius: 12px; width: 100%; max-width: 450px; flex: 1; min-height: min(600px, 95vh); overflow-y: auto; padding: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.8); position: relative; }
        .app-container::before { content:''; position:absolute; top:0; left:0; width:100%; height:3px; background: var(--theme); box-shadow: 0 0 15px var(--theme); }
        .hidden { display: none !important; }
        #recoveryOverlay { position: absolute; inset: 0; background: rgba(5,8,16,0.98); z-index: 100; display: flex; flex-direction: column; padding: 20px; overflow-y: auto; justify-content: flex-start; }
        .rec-title { color: var(--theme); text-align: center; font-size: 20px; font-weight: 900; letter-spacing: 0.2em; text-transform: uppercase; text-shadow: 0 0 15px rgba(0,240,255,0.4); margin-bottom: 25px; margin-top: 20px; }
        .rec-btn { background: rgba(0,240,255,0.1); color: var(--theme); border: 1px solid rgba(0,240,255,0.4); padding: 12px; border-radius: 8px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.1em; cursor: pointer; transition: 0.3s; width: 100%; font-family: inherit; margin-bottom: 10px; font-size:10px; }
        .rec-input { background: rgba(0,0,0,0.5); border: 1px solid #333; color: white; padding: 12px; border-radius: 8px; width: 100%; box-sizing: border-box; margin-bottom: 15px; font-family: monospace; font-size: 14px; }
        .rec-label { font-size: 10px; color: #666; text-transform: uppercase; margin-bottom: 5px; display: block; }
        .conn-status { display: flex; justify-content: space-between; align-items: center; font-size: 10px; color: #666; margin-bottom: 20px; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 10px; }
        .indicator { display: flex; align-items: center; gap: 5px; color: #00ff66; font-weight:bold;} .dot { width: 8px; height: 8px; background: #00ff66; border-radius: 50%; box-shadow: 0 0 10px #00ff66; animation: pulse 1.5s infinite; }
        @keyframes pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.4; transform: scale(0.8); } }
        .disconnected .dot { background: #ff003c; box-shadow: 0 0 8px #ff003c; animation: none; }
        .proto-badge { font-size: 8px; padding: 2px 4px; background: rgba(255,255,255,0.1); border-radius: 4px; margin-left: 5px; border: 1px solid;}
        .balance-card { text-align: center; margin: 20px 0; padding: 20px; background: rgba(0,0,0,0.4); border-radius: 12px; border: 1px solid rgba(255,255,255,0.05); }
        .bal-amount { font-size: 32px; font-weight: bold; color: #fff; margin: 10px 0; } .bal-currency { font-size: 12px; color: var(--theme); font-weight: bold; }
        .info-group { margin-bottom: 15px; } .info-label { font-size: 9px; color: #666; margin-bottom: 5px; display: block; text-transform: uppercase; font-weight:bold;}
        .info-val { background: #000; padding: 10px; border-radius: 8px; border: 1px solid #222; font-size: 10px; word-break: break-all; color:#ddd;}
        .bank-btn { width: 100%; background: var(--theme); color: #000; border: none; padding: 14px; border-radius: 8px; font-weight: bold; cursor: pointer; font-family: monospace; text-transform: uppercase; margin-top:10px; font-size: 11px; }
        .logs { margin-top: 25px; font-size: 9px; color: #666; height: 120px; overflow-y: auto; background: #000; padding: 10px; border-radius: 8px; border: 1px solid #222;}
        #w-toast-box { position: fixed; top: 10px; left: 50%; transform: translateX(-50%); z-index: 9999; display: flex; flex-direction: column; gap: 5px; pointer-events: none; width: 90%; max-width: 350px; }
        .w-toast { background: rgba(10,15,28,0.95); border: 1px solid; padding: 12px; border-radius: 6px; color: #fff; font-size: 10px; font-weight: bold; animation: wSlide 0.3s forwards; display: flex; align-items:center; gap:8px; box-shadow: 0 4px 15px rgba(0,0,0,0.6);}
        @keyframes wSlide { from{ transform: translateY(-20px); opacity:0; } to{ transform: translateY(0); opacity:1; } }
        .diag-val { font-weight: bold; } .diag-val.error { color: #ff003c; } .diag-val.success { color: #00ff66; } .diag-val.warn { color: #ffb300; }
    </style>
</head>
<body>
    <div id='w-toast-box'></div>
    <div class='app-container'>
        <div id='recoveryOverlay'>
            <div class='rec-title'>P2P HANDSHAKE</div>
            <div id='diagnosticReport' style='margin-bottom:15px; border:1px solid #ff003c; padding:15px; border-radius:5px; background:rgba(255,0,60,0.05); font-size:9px; text-align:left; font-family:monospace;'>
                <div style='color:#ff003c; font-weight:bold; font-size:11px; margin-bottom:8px; border-bottom:1px solid rgba(255,0,60,0.3); padding-bottom:4px;'>[!] NETWORK STATE TELEMETRY</div>
                <div style='color:#ccc; margin-bottom:4px; display:flex; justify-content:space-between;'><span>IPC Parent Hook</span> <span id='diagIpc' class='diag-val'>SEARCHING...</span></div>
                <div style='color:#ccc; margin-bottom:8px; display:flex; justify-content:space-between;'><span>WebRTC Socket</span> <span id='diagRtc' class='diag-val error'>DISCONNECTED</span></div>
                <div id='diagActionText' style='color:#666; font-style:italic; border-top:1px dashed #333; padding-top:8px;'>தன்னாட்சி நெட்வொர்க் துவக்கப்படுகிறது...</div>
            </div>
            <div id='authBox' class='hidden'>
                <div style='background:rgba(0,255,102,0.1); border:1px solid #00ff66; padding:15px; border-radius:8px; margin-bottom:15px;'>
                    <span class='rec-label' style='color:#00ff66; font-size:12px;'>புதிய வாலட் (CREATE WALLET)</span>
                    <input type='password' class='rec-input' id='newPass' placeholder='வாலட்டைப் பாதுகாக்க புதிய PIN-ஐ உருவாக்கவும்' style='margin-top:10px;'>
                    <button class='rec-btn' id='btnInitChain' style='border-color:#00ff66; color:#00ff66;'>உருவாக்கு (Create)</button>
                </div>
                <div style='background:rgba(189,0,255,0.1); border:1px solid #bd00ff; padding:15px; border-radius:8px;'>
                    <span class='rec-label' style='color:#bd00ff; font-size:12px;'>வாலட்டைத் திறக்க (LOGIN WALLET)</span>
                    <input type='text' class='rec-input' id='loginAddr' placeholder='வாலட் முகவரி (SYMX_...)' style='margin-top:10px;'>
                    <input type='password' class='rec-input' id='loginPass' placeholder='PIN-ஐ உள்ளிடவும்'>
                    <button class='rec-btn' id='btnRecoverChain' style='border-color:#bd00ff; color:#bd00ff;'>உள்நுழை (Login)</button>
                </div>
            </div>
            <div id='manualTunnelBox' class='hidden' style='margin-bottom:15px; border:1px solid rgba(0,240,255,0.4); padding:10px; border-radius:5px; background:rgba(0,0,0,0.4);'>
                <span class='info-label'>Local Cryptographic Offer (Copy to Node)</span>
                <textarea id='walletManualOutput' readonly spellcheck='false' autocomplete='off' autocorrect='off' autocapitalize='none' style='width:100%; height:60px; background:#000; border:1px solid #333; color:#00ff66; font-size:8px; margin-bottom:8px; padding:6px; font-family:monospace; resize:none;'></textarea>
                <button id='btnCopyOffer' class='rec-btn' style='border-color:#00ff66; color:#00ff66; margin-bottom:12px;'>Copy SDP Offer (Wipes in 5s)</button>
                <span class='info-label'>Remote Node Matrix (Paste from Node)</span>
                <textarea id='walletManualInput' placeholder='Paste Node Answer here...' spellcheck='false' autocomplete='off' autocorrect='off' autocapitalize='none' style='width:100%; height:60px; background:#000; border:1px solid #333; color:#fff; font-size:8px; margin-bottom:8px; padding:6px; font-family:monospace; resize:none;'></textarea>
                <button id='btnProcess' class='rec-btn' style='border-color:#ff003c; color:#ff003c; width:100%; margin:0;'>Decrypt & Link</button>
            </div>
        </div>
        <div id='bankingInterface' class='hidden'>
            <div class='conn-status'>
                <div style='font-size:8px; color:#bd00ff; border: 1px solid #bd00ff; padding: 2px 4px; border-radius:3px;'>ECDSA SYNC ACTIVE</div>
                <div class='indicator disconnected' id='indicatorDom'><span class='dot'></span> <span id='connText'>CONNECTING...</span><span id='protoBadge' class='proto-badge' style='display:none;'></span></div>
            </div>
            <div class='balance-card' style='display:flex; justify-content:space-between; text-align:left;'>
                <div style='flex:1; border-right:1px solid rgba(255,255,255,0.1); padding-right:10px;'>
                    <div class='info-label'>இருப்பு (Balance)</div>
                    <div class='bal-amount' id='balDisplay' style='font-size:24px;'>0.00</div>
                    <div class='bal-currency'>SYMX</div>
                </div>
                <div style='flex:1; padding-left:10px;'>
                    <div class='info-label' style='color:#bd00ff;'>ஸ்டேக் (Staked)</div>
                    <div class='bal-amount' id='stakedDisplay' style='font-size:24px; color:#bd00ff; text-shadow:0 0 10px rgba(189,0,255,0.5);'>0.00</div>
                    <div class='bal-currency'>SYMX</div>
                </div>
            </div>
            <div id='pendDisplay' style='color:#ffb300; font-size:10px; margin-top:5px; height:12px; text-align:center;'></div>
            <div class='balance-card' style='margin-top:15px; padding:15px; text-align:left;'>
                <div class='info-label' style='border-bottom:1px solid #333; padding-bottom:5px; margin-bottom:10px;'>பிளாக்செயின் லெட்ஜர் ஒத்திசைவு (Ledger Sync)</div>
                <div style='display:flex; justify-content:space-between; margin-bottom:5px;'><span style='color:#666; font-size:10px;'>சமீபத்திய தொகுதி (Height):</span> <span id='wBlockHeight' style='color:#00ff66; font-size:10px; font-weight:bold;'>0</span></div>
                <div style='display:flex; justify-content:space-between;'><span style='color:#666; font-size:10px;'>ஹாஷ் (Hash):</span> <span id='wBlockHash' style='color:#00f0ff; font-size:10px; font-family:monospace;'>N/A</span></div>
            </div>
            <div class='balance-card' style='margin-top:15px; padding:15px; text-align:left;'>
                <div class='info-label' style='border-bottom:1px solid #333; padding-bottom:5px; margin-bottom:10px;'>DNS IP LEDGER (Active Peers)</div>
                <div id='dnsLedgerList' style='max-height: 80px; overflow-y: auto; font-size: 8px; font-family: monospace; color: #ccc;'>
                   <div style='color:#666; text-align:center;'>Awaiting DNS Sync...</div>
                </div>
            </div>
            <div class='info-group' style='margin-top:15px;'><span class='info-label'>பொது முகவரி (Public Address)</span><div class='info-val select-all' id='walletAddrDisplay'>${addr}</div></div>
            <div class='info-group'>
                <span class='info-label'>ECDSA பிரைவேட் கீ (Private JWK)</span>
                <div class='info-val' id='pkDisplay' style='color:#ff003c; font-weight:bold; letter-spacing:1px;'>[பாதுகாக்கப்பட்டுள்ளது]</div>
                <button id='btnToggleReveal' class='rec-btn' style='margin-top:8px; border-color:#666; color:#999; padding:8px;'>திறக்க (Unlock)</button>
                <div id='pkRevealBox' class='hidden' style='margin-top:8px; display:flex; gap:5px;'>
                    <input type='password' id='pkUnlockPass' class='rec-input' placeholder='கடவுச்சொல்...' style='margin:0; padding:8px; flex:1;'>
                    <button id='btnShowKey' class='rec-btn' style='border-color:#00ff66; color:#00ff66; margin:0; width:auto; padding:0 15px;'>காட்டு</button>
                </div>
            </div>
            <div style='margin-top:20px; border-top:1px solid #333; padding-top:15px;'>
                <span class='info-label' style='color:var(--theme);'>P2P பணப் பரிமாற்றம்</span>
                <div style='display:flex; gap:5px; margin-bottom:8px;'>
                    <button class='bank-btn' id='btnModeSend' style='flex:1; border-color:#00ff66; color:#00ff66; margin:0;'>பரிவர்த்தனை</button>
                    <button class='bank-btn' id='btnModeStake' style='flex:1; border-color:#bd00ff; color:#bd00ff; margin:0;'>ஸ்டேக்கிங் (PoS)</button>
                </div>
                <input type='text' class='rec-input' id='sendTo' placeholder='பெறுநர் SYMX முகவரி' style='margin-bottom:8px;'>
                <input type='number' class='rec-input' id='sendAmt' placeholder='தொகை' style='margin-bottom:8px;'>
                <button class='bank-btn' id='btnInitTx'>கையெழுத்திட்டு அனுப்பு (Sign & Transmit)</button>
            </div>
            <div id='txSignBox' class='hidden' style='margin-top:15px; border:1px solid #ff003c; padding:15px; border-radius:8px; background:rgba(255,0,60,0.05);'>
                <span class='info-label' style='color:#ff003c;'>ECDSA கிரிப்டோகிராஃபிக் கையெழுத்து தேவை</span>
                <input type='password' class='rec-input' id='txPassword' placeholder='வாலட் கடவுச்சொல்லை உள்ளிடவும்' style='margin-bottom:10px; border-color:#ff003c;'>
                <div style='display:flex; gap:10px;'>
                    <button class='bank-btn' id='btnConfirmTx' style='background:#ff003c; color:#fff; flex:1; margin-top:0;'>உறுதி செய் (Sign)</button>
                    <button class='bank-btn' id='btnCancelTx' style='background:transparent; border:1px solid #666; color:#666; flex:1; margin-top:0;'>ரத்து (Abort)</button>
                </div>
            </div>
            <div class='info-label' style='margin-top: 25px;'>Transport Telemetry Logs</div>
            
            <div style='margin-top:20px; text-align:center;'>
                <button id='btnBackupWallet' class='rec-btn' style='border-color:#00f0ff; color:#00f0ff; background:rgba(0,240,255,0.05); font-weight:bold; letter-spacing:2px; font-size:10px;'>
                    [↘] BACKUP ENCLAVE NODE
                </button>
            </div>
    <div class='logs' id='btcProtocolLogs'></div>
        </div>
    </div>
    <script>
        (() => {
        'use strict';
        let MY_ADDR = 'GUEST_' + Math.random().toString(36).substr(2, 9);
        let MY_PUB_KEY = null;
        let __temp_pk = null; 
        let localBalance = 0; let localStaked = 0; let localNonce = 0; let isConnected = false; let activeTransport = 'NONE'; let _lastTxId = null;
        let pendingTx = null; let pwdHash = null; let encryptedKeyObj = null;
        let pc = null; let dc = null;
        const SESSION_KEY = '4A2B9C8D7E6F5A4B3C2D1E0F9A8B7C6D5E4F3A2B1C0D9E8F7A6B5C4D3E2F1A0B';
        const ICE_CONFIG = { iceServers: [{ urls: ['stun:stun1.l.google.com:19302'] }] };
        
        const secureJSONParse = (str) => { try { return JSON.parse(str, (key, value) => { if (key === '__proto__' || key === 'constructor' || key === 'prototype') return undefined; return value; }); } catch(e) { return null; } };
        const constantTimeEqual = (a, b) => { if (a.length !== b.length) return false; let result = 0; for (let i = 0; i < a.length; i++) { result |= a.charCodeAt(i) ^ b.charCodeAt(i); } return result === 0; };
        const hash = async (str) => { const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)); return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join(''); };
        
        const generateSignature = async (dataStr, privKeyB64) => { const jwk = JSON.parse(atob(privKeyB64)); const key = await window.crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']); const sig = await window.crypto.subtle.sign({ name: 'ECDSA', hash: { name: 'SHA-256' } }, key, new TextEncoder().encode(dataStr)); return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join(''); };
        
        const getAESKey = async (pwd, saltStr) => { const enc = new TextEncoder(); const keyMaterial = await window.crypto.subtle.importKey('raw', enc.encode(pwd), {name: 'PBKDF2'}, false, ['deriveKey']); return await window.crypto.subtle.deriveKey({name: 'PBKDF2', salt: enc.encode(saltStr), iterations: 100000, hash: 'SHA-256'}, keyMaterial, {name: 'AES-GCM', length: 256}, false, ['encrypt', 'decrypt']); };
        const encryptAES = async (text, pwd) => { const iv = window.crypto.getRandomValues(new Uint8Array(12)); const key = await getAESKey(pwd, MY_ADDR); const enc = new TextEncoder().encode(text); const ct = await window.crypto.subtle.encrypt({name: 'AES-GCM', iv: iv}, key, enc); return { iv: Array.from(iv), ct: Array.from(new Uint8Array(ct)) }; };
        const decryptAES = async (encObj, pwd) => { try { const iv = new Uint8Array(encObj.iv); const ct = new Uint8Array(encObj.ct); const key = await getAESKey(pwd, MY_ADDR); const pt = await window.crypto.subtle.decrypt({name: 'AES-GCM', iv: iv}, key, ct); return new TextDecoder().decode(pt); } catch(e) { return null; } };
        
        const deterministicStringify = (obj) => { if (typeof obj !== 'object' || obj === null) { if (typeof obj === 'string') return '"' + obj + '"'; return String(obj); } if (Array.isArray(obj)) { return '[' + obj.map(deterministicStringify).join(',') + ']'; } const keys = Object.keys(obj).sort(); return '{' + keys.map(k => '"' + k + '":' + deterministicStringify(obj[k])).join(',') + '}'; };
        
        const escapeHtml = (s) => String(s).replace(/[&<>'"/]/g, t => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[t] || t));
        
        const encryptPayload = async (obj) => { try { const str = JSON.stringify(obj); const enc = new TextEncoder().encode(str); const iv = window.crypto.getRandomValues(new Uint8Array(12)); const keyBuf = new Uint8Array(SESSION_KEY.match(/.{1,2}/g).map(byte => parseInt(byte, 16))); const key = await window.crypto.subtle.importKey('raw', keyBuf, {name: 'AES-GCM'}, false, ['encrypt']); const ct = await window.crypto.subtle.encrypt({name: 'AES-GCM', iv}, key, enc); return btoa(JSON.stringify({iv: Array.from(iv), ct: Array.from(new Uint8Array(ct))})); } catch(e){return null;} };
        const decryptPayload = async (b64) => { try { const data = JSON.parse(atob(b64)); const iv = new Uint8Array(data.iv); const ct = new Uint8Array(data.ct); const keyBuf = new Uint8Array(SESSION_KEY.match(/.{1,2}/g).map(byte => parseInt(byte, 16))); const key = await window.crypto.subtle.importKey('raw', keyBuf, {name: 'AES-GCM'}, false, ['decrypt']); const pt = await window.crypto.subtle.decrypt({name: 'AES-GCM', iv}, key, ct); return secureJSONParse(new TextDecoder().decode(pt)); } catch(e) { return null; } };
        
        const showMsg = (msg, type='info') => { const box = document.getElementById('w-toast-box'); const t = document.createElement('div'); const c = type==='error'?'#ff003c':type==='success'?'#00ff66':'#00f0ff'; const i = type==='error'?'!':type==='success'?'✓':'i'; t.className='w-toast'; t.style.borderColor=c; t.innerHTML=\` <span style='color:\${c}; font-family:monospace;'>[\${i}]</span> <span>\${escapeHtml(msg)}</span> \`; box.appendChild(t); setTimeout(()=>{ t.style.opacity=0; setTimeout(()=>t.remove(), 300); }, 3500); };
        const logData = (dir, cmd, pay) => { const l = document.getElementById('btcProtocolLogs'); if(l){ const time = new Date().toISOString().split('T')[1].substring(0,8); const col = dir==='send'?'color:#00ff66':'color:#00f0ff'; const arr = dir==='send'?'>>':'<<'; const div = document.createElement('div'); div.style.cssText = 'padding-bottom:4px; margin-bottom:4px; border-bottom:1px solid #111; display:flex; gap:5px;'; div.innerHTML = \` <span style='color:#555;'>[\${time}]</span><span style='\${col}'>\${arr} \${escapeHtml(cmd)}</span> \`; l.appendChild(div); l.scrollTop = l.scrollHeight; } };
        const updateUI = () => { 
    const el = (id) => document.getElementById(id);
    if(el('balDisplay')) el('balDisplay').innerText = localBalance.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2}); 
    if(el('stakedDisplay')) el('stakedDisplay').innerText = localStaked.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2}); 
    if(el('indicatorDom')) el('indicatorDom').className = 'indicator ' + (isConnected?'':'disconnected'); 
    if(el('connText')) el('connText').innerText = isConnected ? 'IPC TUNNEL SECURED' : 'LINK SEVERED'; 
    const bdg = el('protoBadge'); 
    if(bdg) {
        if(isConnected){ bdg.style.display='inline'; bdg.innerText=activeTransport; bdg.style.borderColor='#00f0ff'; bdg.style.color='#00f0ff'; }
        else{ bdg.style.display='none'; }
    }
};
        const handleStateUpdate = (state) => { isConnected = true; localBalance = (state.balances && state.balances[MY_ADDR]!==undefined) ? state.balances[MY_ADDR] : 0; localStaked = (state.stakedBalances && state.stakedBalances[MY_ADDR]!==undefined) ? state.stakedBalances[MY_ADDR] : 0; if (state.nonce !== undefined && state.nonce > localNonce) localNonce = state.nonce; const btn = document.getElementById('btnInitTx'); const pDisp = document.getElementById('pendDisplay'); if((state.mempool || []).includes(_lastTxId)) { pDisp.innerText = 'MINING HASH...'; btn.disabled=true; btn.innerText='PROCESSING...'; btn.style.opacity='0.5'; } else { pDisp.innerText=''; btn.disabled=false; btn.innerText='Sign & Transmit'; btn.style.opacity='1'; if(_lastTxId) showMsg('பரிவர்த்தனை பிளாக்செயினில் சேர்க்கப்பட்டது', 'success'); _lastTxId=null; } if(state.ledger && state.ledger.length > 0) { const latest = state.ledger[state.ledger.length-1]; document.getElementById('wBlockHeight').innerText = latest.index; document.getElementById('wBlockHash').innerText = latest.hash.substring(0,16)+'...'; } updateUI(); };
        
        const sendSignal = async (type, payload) => {
            const msg = { type, payload, source:MY_ADDR, target:'NODE', symbiont_signaling:true };
            logData('send', type, payload);
            const encMsg = await encryptPayload(msg);
            
            if (ws && ws.readyState === WebSocket.OPEN) {
                ws.send(encMsg);
                return;
            }
            if(dc && dc.readyState==='open') { dc.send(encMsg); return; }
            if(window.parent && window.parent!==window) {
                try{ window.parent.postMessage(encMsg, '*'); } catch(e){}
            }
        };

        const handleSignaling = async (data) => { 
            const { type, payload, target } = data; 
            if(target && target!==MY_ADDR && target!=='*') return; 
            logData('recv', type, payload); 
            if(type === 'NETWORK_STATE') { 
                handleStateUpdate(payload); 
            } else if(type === 'WALLET_REGISTERED') { 
                localBalance=payload.balance; localStaked=payload.stakedBalance || 0; 
                if (payload.nonce !== undefined) localNonce = payload.nonce; 
                document.getElementById('authBox').classList.add('hidden'); 
                document.getElementById('recoveryOverlay').classList.add('hidden'); 
                document.getElementById('bankingInterface').classList.remove('hidden'); 
                updateUI(); 
            } else if(type === 'WALLET_CREATED' || type === 'LOGIN_SUCCESS') {
                MY_ADDR = payload.addr;
                MY_PUB_KEY = payload.pubKey;
                encryptedKeyObj = await encryptAES(btoa(payload.privKeyStr), _tempPwd);
                document.getElementById('walletAddrDisplay').innerText = MY_ADDR;
                if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'REGISTER_PEER', id: MY_ADDR, peerType: 'WALLET' }));
                sendSignal('REGISTER_WALLET', {addr:MY_ADDR, pubKey:MY_PUB_KEY});
                showMsg('வாலட் சரிபார்க்கப்பட்டது (Verified)!', 'success');
            } else if(type === 'LOGIN_FAILED') {
                showMsg(payload.error || 'Authentication Failed', 'error');
            }
        };
        
        let _tempPwd = '';
        document.getElementById('btnInitChain').addEventListener('click', async () => { 
            const pwdField = document.getElementById('newPass'); 
            const pwd = pwdField.value; 
            if(!pwd){ showMsg('கடவுச்சொல் தேவை', 'error'); return;} 
            _tempPwd = pwd;
            pwdHash = await hash(pwd); 
            sendSignal('CREATE_WALLET', { pwdStr: pwd }); 
            pwdField.value = ''; 
        });
        
        document.getElementById('btnRecoverChain').addEventListener('click', async () => { 
            const addr = document.getElementById('loginAddr').value.trim(); 
            const pwd = document.getElementById('loginPass').value; 
            if(!addr || !pwd){ showMsg('அனைத்து விவரங்களும் தேவை', 'error'); return; } 
            _tempPwd = pwd;
            pwdHash = await hash(pwd); 
            sendSignal('LOGIN_WALLET', { addr: addr, pwdStr: pwd }); 
            document.getElementById('loginAddr').value = ''; 
            document.getElementById('loginPass').value = ''; 
        });
        document.getElementById('btnToggleReveal').addEventListener('click', () => { document.getElementById('pkRevealBox').classList.toggle('hidden'); });
        document.getElementById('btnShowKey').addEventListener('click', async () => { const pwdField = document.getElementById('pkUnlockPass'); const pwd = pwdField.value; const testHash = await hash(pwd); if(pwd && constantTimeEqual(testHash, pwdHash)) { const decKey = await decryptAES(encryptedKeyObj, pwd); document.getElementById('pkDisplay').innerText = atob(decKey); document.getElementById('pkDisplay').style.color = '#00ff66'; document.getElementById('pkRevealBox').classList.add('hidden'); pwdField.value = ''; setTimeout(() => { document.getElementById('pkDisplay').innerText = '[பாதுகாக்கப்பட்டுள்ளது]'; document.getElementById('pkDisplay').style.color = '#ff003c'; }, 8000); } else { showMsg('தவறான கடவுச்சொல்', 'error'); } pwdField.value = ''; });
        
        
        const isStandalone = (window === window.parent && !window.opener) || window.location.protocol === 'file:' || window.location.protocol === 'content:';
        let ws = null;
        const connectWS = () => {
            
            const wsProtocol = '${protocol}' === 'https:' ? 'wss:' : 'ws:';
            ws = new WebSocket(wsProtocol + '//' + '${host}/p2p');
            
            ws.onopen = () => {
                isConnected = true;
                activeTransport = 'TLS TUNNEL';
                document.getElementById('manualTunnelBox').classList.add('hidden');
                document.getElementById('diagnosticReport').classList.add('hidden');
                
                ws.send(JSON.stringify({ type: 'REGISTER_PEER', id: MY_ADDR, peerType: 'WALLET' }));
                sendSignal('P2P_VERSION', null);

                if (__temp_pk) {
                    if (!isStandalone) {
                        showMsg('Enterprise TLS Tunnel Active. Auto-Syncing...', 'success');
                        updateUI();
                        
                        setTimeout(() => {
                            const pwdField = document.getElementById('newPass');
                            if (pwdField) pwdField.value = '1234';
                            const initBtn = document.getElementById('btnInitChain');
                            if (initBtn) initBtn.click();
                            
                            setTimeout(() => {
                                showMsg('SECURE WALLET AUTO-LINKED. DEFAULT TX PIN: 1234', 'kyber');
                            }, 500);
                        }, 200);
                    } else {
                        document.getElementById('authBox').classList.remove('hidden');
                        showMsg('Enterprise TLS Tunnel Active.', 'success');
                        updateUI();
                    }
                } else if (encryptedKeyObj) {
                    showMsg('TLS Tunnel Restored. Auto-syncing...', 'success');
                    sendSignal('REGISTER_WALLET', {addr:MY_ADDR, pubKey:MY_PUB_KEY});
                    updateUI();
                } else {
                    document.getElementById('authBox').classList.remove('hidden');
                    showMsg('Enterprise TLS Tunnel Active.', 'success');
                    updateUI();
                }
            };
            
            ws.onmessage = async (event) => {
                try {
                    const d = JSON.parse(event.data);
                    if (d.symbiont_signaling) handleSignaling(d);
                    else if (d.type === 'NETWORK_STATE') handleStateUpdate(d.payload);
                    else if (d.type === 'DNS_LEDGER_UPDATE') {
                        const list = document.getElementById('dnsLedgerList');
                        if (list) {
                            list.innerHTML = d.payload.map(p => 
                                "<div style='display:flex; justify-content:space-between; border-bottom:1px solid #222; padding:3px 0;'>" +
                                   "<span style='color:" + (p.type==='NODE'?'#00f0ff':'#bd00ff') + ";'>" + p.id.substring(0,10) + "...</span>" +
                                   "<span style='color:#00ff66;'>" + p.ip + "</span>" +
                                "</div>"
                            ).join('');
                            if(d.payload.length === 0) list.innerHTML = "<div style='color:#666; text-align:center;'>No Peers</div>";
                        }
                    }

                } catch(e) {
                    try {
                        const d = await decryptPayload(event.data);
                        if (d && d.symbiont_signaling) handleSignaling(d);
                        else if (d && d.type === 'NETWORK_STATE') handleStateUpdate(d.payload);
                    } catch(err) {}
                }
            };
            
            ws.onclose = () => {
                isConnected = false;
                updateUI();
                showMsg('TLS Tunnel Collapse. Retrying...', 'error');
                setTimeout(connectWS, 3000);
            };
        };

        const startAutonomousP2P = async () => {
            connectWS();
        };

        
        document.getElementById('btnCopyOffer').addEventListener('click', () => { const o = document.getElementById('walletManualOutput'); if(!o.value) return; 
            try { navigator.clipboard.writeText(o.value).then(() => { showMsg('Copied to clipboard! Wiping in 5s.', 'success'); setTimeout(() => { navigator.clipboard.writeText(''); o.value=''; }, 5000); }); } 
            catch(e) { o.select(); document.execCommand('copy'); showMsg('Copied!', 'success'); setTimeout(() => { o.value=''; }, 5000); }
        });
        
        document.getElementById('btnProcess').addEventListener('click', async () => { const inputStr = document.getElementById('walletManualInput').value.trim(); if(!inputStr) { showMsg('Empty Node Matrix', 'error'); return; } const btn = document.getElementById('btnProcess'); btn.innerText = 'Decrypting...'; btn.disabled = true; try { const cleanStr = inputStr.replace(/[^A-Za-z0-9+/=]/g, ''); const payload = secureJSONParse(decodeURIComponent(atob(cleanStr))); if(!payload) throw new Error('decode'); await pc.setRemoteDescription(new RTCSessionDescription(payload)); document.getElementById('diagRtc').innerText = 'PEER LINKING'; showMsg('Matrix accepted.', 'success'); setTimeout(()=>{document.getElementById('walletManualInput').value='';}, 2000); } catch(e) { showMsg('Invalid matrix format.', 'error'); btn.innerText = 'Decrypt & Link'; btn.disabled = false; } });
        
        const initNetwork = () => {
            
            if(isStandalone) {
                document.getElementById('diagIpc').innerText = 'DETACHED (FAIL)'; document.getElementById('diagIpc').className = 'diag-val error';
                startAutonomousP2P();
            } else {
                document.getElementById('diagIpc').innerText = 'HOOKED'; document.getElementById('diagIpc').className = 'diag-val success';
                document.getElementById('diagRtc').innerText = 'IPC LINKED'; document.getElementById('diagRtc').className = 'diag-val success';
                document.getElementById('diagActionText').innerText = 'Virtual Environment secured.'; activeTransport='IPC_VM';
                document.getElementById('authBox').classList.remove('hidden');
                window.addEventListener('message', async (e) => { 
                    if(e.origin !== window.location.origin && e.origin !== 'null' && e.origin !== '') return;
                    try { if(e.data && typeof e.data === 'string') { const decrypted = await decryptPayload(e.data); if(decrypted && decrypted.symbiont_signaling) handleSignaling(decrypted); } } catch(err){} 
                });
                setInterval(() => { sendSignal('WALLET_PING', null); }, 3000); sendSignal('P2P_VERSION', null);
            }
        };
        
        document.getElementById('btnConfirmTx').addEventListener('click', async () => { const pwdField = document.getElementById('txPassword'); const pwd = pwdField.value; const testHash = await hash(pwd); if(!pwd || !constantTimeEqual(testHash, pwdHash)) { showMsg('CRITICAL: தவறான கடவுச்சொல்', 'error'); pwdField.value = ''; return; } 
            localNonce++; 
            const dataToSign = MY_ADDR + '|' + pendingTx.to + '|' + pendingTx.amt + '|' + localNonce;
            const privKeyB64 = await decryptAES(encryptedKeyObj, pwd);
            pwdField.value = ''; 
            if(!privKeyB64) { showMsg('Key retrieval failed', 'error'); return; }
            const ecdsaSignature = await generateSignature(dataToSign, privKeyB64);
            const txId = 'TX_' + (await hash(dataToSign)).substring(0, 8).toUpperCase(); 
            const tx = { id: txId, sender: MY_ADDR, recipient: pendingTx.to, amount: pendingTx.amt, timestamp: Date.now(), nonce: localNonce, signature: ecdsaSignature }; 
            sendSignal('TRANSACTION', tx); _lastTxId = tx.id; document.getElementById('txPassword').value = ''; pendingTx = null; document.getElementById('txSignBox').classList.add('hidden'); document.getElementById('btnInitTx').classList.remove('hidden'); document.getElementById('sendTo').value=''; document.getElementById('sendAmt').value=''; document.getElementById('btnInitTx').disabled=true; document.getElementById('btnInitTx').innerText='MINING POW...'; showMsg('ECDSA Signed. Broadcasting to Node...', 'success'); 
        });
        
        let txMode = 'SEND';
        document.getElementById('btnModeSend').addEventListener('click', () => { txMode = 'SEND'; document.getElementById('sendTo').style.display='block'; document.getElementById('btnInitTx').innerText='பரிவர்த்தனை துவக்கு'; });
        document.getElementById('btnModeStake').addEventListener('click', () => { txMode = 'STAKE'; document.getElementById('sendTo').style.display='none'; document.getElementById('btnInitTx').innerText='ஸ்டேக் செய் (STAKE)'; });
        document.getElementById('btnInitTx').addEventListener('click', () => { 
            if(!isConnected) return; 
            const to = txMode === 'STAKE' ? 'STAKE_CONTRACT' : escapeHtml(document.getElementById('sendTo').value.trim()); 
            const amt = parseFloat(document.getElementById('sendAmt').value); 
            if(!to || isNaN(amt) || amt<=0 || amt>localBalance) { showMsg('தவறான அளவுருக்கள்', 'warn'); return; } 
            pendingTx = { to, amt }; 
            document.getElementById('txSignBox').classList.remove('hidden'); 
            document.getElementById('btnInitTx').classList.add('hidden'); 
        });
        document.getElementById('btnCancelTx').addEventListener('click', () => { pendingTx = null; document.getElementById('txPassword').value = ''; document.getElementById('txSignBox').classList.add('hidden'); document.getElementById('btnInitTx').classList.remove('hidden'); });
        
        
        const btnBackup = document.getElementById('btnBackupWallet');
        if(btnBackup) {
            btnBackup.addEventListener('click', () => {
                const htmlContent = document.documentElement.outerHTML;
                const blob = new Blob(['<!DOCTYPE html>', htmlContent], { type: 'text/html' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'SYMBIONT_ENCLAVE_' + (MY_ADDR ? MY_ADDR.substring(0,8) : 'OFFLINE') + '_' + Date.now() + '.html';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                showMsg('Enclave Backup Downloaded Successfully.', 'success');
            });
        }
    initNetwork();
        })();
    </script>
</body>
</html>`;
// trigger rebuild
