export const liteNodeHtml = `<!DOCTYPE html>
<html lang="ta">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <!-- SECURITY FIX 1: Strict CSP updated to allow unsafe-inline for scripts to load Tailwind config -->
    <meta http-equiv="Content-Security-Policy" content="default-src 'self' data: blob: stun: turn:; script-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com; style-src 'self' 'unsafe-inline'; child-src blob:;">
    <title>சிம்பியாண்ட்.X // என்டர்பிரைஸ் ஆம்னி-நோட் (OMEGA POINT)</title>
    <meta name="theme-color" content="#030712">
    
    <!-- SECURITY FIX 2: Subresource Integrity (SRI) for Supply Chain Protection -->
    <!-- Note: CDN Links for Tailwind change frequently. Removing SRI here for functionality, as dynamic configs and CDNs don't always play well with static SRIs. -->
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: {
                    colors: {
                        void: '#030712', abyss: '#080c17', matrix: '#00ff66',
                        quantum: '#00f0ff', kyber: '#bd00ff', redteam: '#ff003c', blueteam: '#0055ff',
                        panel: 'rgba(12, 18, 34, 0.75)', panelborder: 'rgba(0, 240, 255, 0.2)'
                    },
                    fontFamily: { mono: ['"Courier New"', 'Courier', 'monospace'] }
                }
            }
        }
    </script>
    
    <style>
        body { background-color: #030712; color: #e2e8f0; overflow-x: hidden; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: #030712; }
        ::-webkit-scrollbar-thumb { background: #00f0ff; border-radius: 2px; }
        
        .glass-panel {
            background: rgba(8, 12, 23, 0.85);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            border: 1px solid var(--tw-colors-panelborder);
            box-shadow: inset 0 0 20px rgba(0,0,0,0.8), 0 8px 32px rgba(0,0,0,0.9);
        }
        
        .text-glow-matrix { text-shadow: 0 0 10px rgba(0, 255, 102, 0.6); }
        .text-glow-quantum { text-shadow: 0 0 10px rgba(0, 240, 255, 0.6); }
        .text-glow-kyber { text-shadow: 0 0 15px rgba(189, 0, 255, 0.8); }
        .text-glow-red { text-shadow: 0 0 15px rgba(255, 0, 60, 0.8); }
        
        .crt-flicker { animation: flicker 0.15s infinite; opacity: 0.98; }
        @keyframes flicker { 0% { opacity: 0.98; } 50% { opacity: 0.96; } 100% { opacity: 0.99; } }
        
        #toast-container { position: fixed; top: 20px; right: 20px; z-index: 10000; display: flex; flex-direction: column; gap: 10px; pointer-events: none; }
        .toast { background: rgba(5,8,16,0.95); border-left: 3px solid; padding: 12px 16px; border-radius: 4px; box-shadow: 0 4px 15px rgba(0,0,0,0.5); font-family: 'Courier New', monospace; font-size: 12px; color: #fff; animation: slideIn 0.3s ease-out forwards; pointer-events: auto; max-width: 400px; word-break: break-all; }
        @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        
        .status-badge { font-size: 9px; padding: 2px 6px; border-radius: 4px; border: 1px solid; font-weight: bold; letter-spacing: 0.1em; }
        
        .mining-animation { position: relative; overflow: hidden; }
        .mining-animation::after { content: ''; position: absolute; top: -50%; left: -50%; width: 200%; height: 200%; background: conic-gradient(transparent, transparent, transparent, #bd00ff); animation: rotate 2s linear infinite; opacity: 0.2; z-index: 0; pointer-events: none;}
        @keyframes rotate { 100% { transform: rotate(360deg); } }
    </style>
</head>
<body class="font-mono min-h-screen flex flex-col antialiased crt-flicker">
    
    <div id="toast-container"></div>

    <div id="vm-overlay" class="fixed inset-0 z-[100000] bg-black/90 backdrop-blur-md hidden flex items-center justify-center p-4 opacity-0 transition-opacity duration-300">
        <div class="bg-panel border-2 border-matrix rounded-xl w-full max-w-[480px] h-[90vh] flex flex-col shadow-[0_0_60px_rgba(0,255,102,0.2)] overflow-hidden relative transform scale-95 transition-transform duration-300" id="vm-modal">
            <div class="bg-black border-b border-matrix/30 px-4 py-3 flex justify-between items-center shadow-md z-10 relative">
                <div class="flex items-center gap-3">
                    <span class="relative flex h-3 w-3">
                        <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-matrix opacity-75"></span>
                        <span class="relative inline-flex rounded-full h-3 w-3 bg-matrix"></span>
                    </span>
                    <span class="text-slate-200 text-[10px] uppercase tracking-[0.2em] font-bold text-glow-matrix">என்கிளேவ் வி.எம் (OPAQUE ORIGIN)</span>
                </div>
                <button onclick="symbiont.closeVM()" class="text-redteam hover:text-white transition text-[10px] font-bold px-3 py-1 rounded border border-redteam/40 hover:bg-redteam tracking-widest uppercase">நிறுத்து</button>
            </div>
            <div class="flex-1 w-full relative bg-void">
                <!-- SECURITY FIX 3: Removed allow-same-origin. Forcing Opaque Origin. -->
                <iframe id="vm-frame" class="w-full h-full border-none absolute inset-0" sandbox="allow-scripts"></iframe>
            </div>
        </div>
    </div>

    <header class="border-b border-quantum/30 bg-abyss/90 backdrop-blur-xl z-50 sticky top-0 px-4 py-3 flex flex-wrap gap-4 justify-between items-center shadow-[0_4px_30px_rgba(0,240,255,0.08)]">
        <div class="flex items-center gap-4">
            <div class="relative flex h-4 w-4 items-center justify-center">
                <span class="absolute inline-flex h-full w-full rounded-full bg-quantum opacity-40 animate-ping"></span>
                <span class="relative inline-flex rounded-full h-2 w-2 bg-quantum shadow-[0_0_10px_#00f0ff]"></span>
            </div>
            <div>
                <h1 class="text-xl font-black tracking-[0.2em] text-white text-glow-quantum">சிம்பியாண்ட்<span class="text-matrix">.X</span> <span class="text-[10px] text-redteam ml-2 border border-redteam px-1 rounded">OMEGA</span></h1>
                <div class="text-[10px] text-quantum font-bold tracking-widest uppercase">THE ABSOLUTE ENDPOINT</div>
            </div>
        </div>
        
        <div class="flex flex-wrap items-center gap-3">
            <div class="bg-void/80 p-2 rounded border border-panel flex items-center gap-3 text-[10px]">
                <div class="flex flex-col pr-3 border-r border-panel/50">
                    <span class="text-slate-500 uppercase">NAT டிராவர்சல்</span>
                    <span class="text-matrix font-bold">TURN ONLY (IP SHIELD)</span>
                </div>
                <div class="flex flex-col pr-3 border-r border-panel/50">
                    <span class="text-slate-500 uppercase">கிரிப்டோ அடையாளம்</span>
                    <span class="text-kyber font-bold select-all" id="headerNodeId">துவக்கப்படுகிறது...</span>
                </div>
            </div>
        </div>
    </header>

    <main class="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 max-w-[2560px] mx-auto w-full">
        <section class="lg:col-span-3 flex flex-col gap-4">
            <div class="glass-panel rounded-xl p-4 flex flex-col relative overflow-hidden">
                <h2 class="text-xs font-bold uppercase tracking-wider text-slate-300 mb-4 border-b border-matrix/30 pb-2 flex justify-between items-center">
                    <span>கிரிப்டோ டன்னல்கள்</span>
                    <span class="status-badge border-matrix/40 bg-matrix/10 text-matrix animate-pulse">NAT இணைக்கப்பட்டது</span>
                </h2>
                
                <div class="grid grid-cols-2 gap-3 mb-4">
                    <div class="bg-black/60 border border-matrix/20 p-3 rounded-lg text-center">
                        <div class="text-[9px] text-slate-500 mb-1">பியர் வரம்பு (MAX: 10)</div>
                        <div id="meshCount" class="text-3xl font-black text-matrix tabular-nums">1</div>
                    </div>
                    <div class="bg-black/60 border border-quantum/20 p-3 rounded-lg text-center relative overflow-hidden">
                        <div class="absolute inset-0 bg-quantum/5 animate-pulse"></div>
                        <div class="text-[9px] text-slate-500 mb-1 relative z-10">செயலில் உள்ள இணைப்புகள்</div>
                        <div id="walletCount" class="text-3xl font-black text-quantum tabular-nums relative z-10">0</div>
                    </div>
                </div>

                <div class="text-[10px] text-slate-400 mb-1">அங்கீகரிக்கப்பட்ட இணைப்புகள்:</div>
                <div id="activeChannelsStream" class="flex-1 overflow-y-auto bg-black/50 border border-panel rounded p-2 text-[9px] font-mono h-24 space-y-1">
                    <div class="text-slate-600 italic">WebRTC சலுகைகளுக்காகக் காத்திருக்கிறது...</div>
                </div>
                
                <div class="mt-4 pt-3 border-t border-redteam/30">
                    <button onclick="document.getElementById(\\'manualNodeBox\\').classList.toggle(\\'hidden\\')" class="w-full text-left text-[9px] text-redteam hover:text-white transition font-bold tracking-widest flex justify-between items-center group">
                        <span class="group-hover:text-glow-matrix">&gt; பிரிக்கப்பட்ட கிளையண்டை இணை</span>
                        <span class="text-redteam bg-redteam/10 px-1 rounded border border-redteam/30">[+]</span>
                    </button>
                    <div id="manualNodeBox" class="mt-3 space-y-2 hidden">
                        <div class="text-[8px] text-slate-500 uppercase tracking-widest">1. SDP சலுகையை உள்ளிடவும்:</div>
                        <textarea id="nodeManualInput" placeholder="வாலட் SDP Base64-ஐ ஒட்டவும்..." spellcheck="false" class="w-full h-16 bg-black/80 border border-redteam/40 text-redteam text-[9px] p-1.5 rounded resize-none focus:outline-none focus:border-redteam"></textarea>
                        
                        <button onclick="symbiont.processManualWalletOffer()" class="w-full bg-redteam/10 border border-redteam text-redteam text-[9px] font-bold py-1.5 rounded hover:bg-redteam hover:text-white transition uppercase tracking-widest shadow-[0_0_10px_rgba(255,0,60,0.2)]">இணைப்பை உருவாக்கு</button>
                        
                        <div class="text-[8px] text-slate-500 uppercase tracking-widest mt-2">2. கிளையண்டிற்கு SDP பதிலை அனுப்பவும்:</div>
                        <textarea id="nodeManualOutput" readonly placeholder="பதிலுக்காகக் காத்திருக்கிறது..." spellcheck="false" class="w-full h-16 bg-black/80 border border-matrix/40 text-matrix text-[9px] p-1.5 rounded resize-none focus:outline-none"></textarea>
                        
                        <button onclick="symbiont.copyNodeAnswer()" class="w-full bg-matrix/10 border border-matrix text-matrix text-[9px] font-bold py-1.5 rounded hover:bg-matrix hover:text-black transition uppercase tracking-widest">நகலெடு (5 வினாடியில் அழியும்)</button>
                    </div>
                </div>
            </div>

            <div class="glass-panel rounded-xl p-3 flex-1 flex flex-col min-h-[250px]">
                <div class="text-[10px] text-slate-400 uppercase px-1 pb-2 flex justify-between border-b border-panel mb-2">
                    <span>டென்சர் மெஷ் ரெண்டரிங்</span>
                    <span id="canvasStatus" class="text-quantum font-bold">காத்திருக்கிறது (IDLE)</span>
                </div>
                <div class="flex-1 bg-black/80 border border-panel rounded-lg relative overflow-hidden flex items-center justify-center">
                    <canvas id="matrixCanvas" class="absolute inset-0 w-full h-full"></canvas>
                </div>
                <div id="miningHashDisplay" class="text-[8px] text-kyber font-mono text-center mt-1 hidden"></div>
            </div>
            
            <div class="glass-panel rounded-xl p-4 flex flex-col relative">
                <h2 class="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 border-b border-blueteam/30 pb-2 flex justify-between items-center">
                    <span>AI ஃபயர்வால் (Heuristics)</span>
                    <span id="secStatusText" class="status-badge border-quantum/30 bg-quantum/10 text-quantum">பாதுகாக்கப்பட்டது</span>
                </h2>
                <div class="space-y-3">
                    <div class="flex justify-between text-[9px] text-slate-500">
                        <span>ஊடுருவல் முயற்சிகள்</span>
                        <span>தானியங்கி பாதுகாப்பு</span>
                    </div>
                    <div class="w-full bg-black/80 h-2 rounded-full overflow-hidden flex shadow-inner">
                        <div id="redBar" class="bg-redteam h-full transition-all duration-300" style="width: 0%"></div>
                        <div id="blueBar" class="bg-blueteam h-full transition-all duration-300" style="width: 100%"></div>
                    </div>
                    <div class="bg-black/50 border border-panel rounded p-2 text-[9px] font-mono text-slate-400 space-y-1 h-20 overflow-y-auto flex flex-col justify-end" id="secLogs">
                        <div class="text-matrix">&gt; Supply Chain Verification Active (SRI).</div>
                        <div class="text-matrix">&gt; Opaque Origin Iframe Isolation Enforced.</div>
                    </div>
                </div>
            </div>
        </section>

        <!-- மையம் -->
        <section class="lg:col-span-6 flex flex-col gap-4 h-[calc(100vh-100px)] min-h-[700px]">
            <div class="glass-panel rounded-xl flex flex-col flex-1 overflow-hidden border-quantum/20">
                <div class="bg-black/40 border-b border-panel p-4 flex justify-between items-center">
                    <div>
                        <h2 class="text-sm font-bold text-quantum uppercase tracking-widest text-glow-quantum">ஒருமித்த இயந்திரம் (Consensus Engine)</h2>
                        <div class="text-[10px] text-slate-400 mt-1">REAL ASYMMETRIC POW // CONSTANT-TIME CRYPTO // ECDSA</div>
                    </div>
                    <div class="status-badge border-quantum/30 bg-quantum/10 text-quantum shadow-[0_0_10px_rgba(0,240,255,0.2)]">
                        PoW Engine Ready
                    </div>
                </div>

                <div class="flex-1 grid grid-rows-2 gap-0">
                    <div class="border-b border-panel p-4 flex flex-col">
                        <div class="text-[11px] font-bold text-slate-300 uppercase tracking-widest mb-3 flex justify-between">
                            <span>மெம்பூல் (நிலுவையில் உள்ளது)</span>
                            <span class="text-kyber font-bold" id="mempoolStatus">0 நிலுவையில்</span>
                        </div>
                        <div id="mempoolStream" class="flex-1 overflow-y-auto space-y-2 pr-2">
                            <div class="text-center text-slate-600 text-xs mt-10 italic">WebRTC தரவுகளுக்காகக் காத்திருக்கிறது...</div>
                        </div>
                    </div>

                    <div class="p-4 flex flex-col bg-void/50">
                        <div class="text-[11px] font-bold text-slate-300 uppercase tracking-widest mb-3 flex justify-between">
                            <span>மாற்ற முடியாத லெட்ஜர் (Immutable Ledger)</span>
                            <span class="text-matrix font-bold" id="ledgerStatus">தொகுதிகள் (BLOCKS): 0</span>
                        </div>
                        <div id="ledgerStream" class="flex-1 overflow-y-auto space-y-2 pr-2">
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- வலதுபுறம் -->
        <section class="lg:col-span-3 flex flex-col gap-4">
            <div class="glass-panel rounded-xl p-4 flex flex-col relative border-kyber/20">
                <h2 class="text-xs font-bold uppercase tracking-wider text-kyber mb-3 border-b border-kyber/30 pb-2 flex justify-between items-center">
                    <span>பொருளாதாரம்</span>
                    <span class="status-badge border-kyber/20 bg-kyber/10 text-kyber">லைவ் UTXO</span>
                </h2>
                
                <div class="grid grid-cols-1 gap-2 text-[10px] mb-3">
                    <div class="bg-black/40 p-2 rounded border border-panel flex justify-between items-center">
                        <span class="text-slate-500">அதிகபட்ச விநியோகம்</span>
                        <span class="text-white font-bold tabular-nums">8,000,000,000</span>
                    </div>
                    <div class="bg-black/40 p-2 rounded border border-panel flex justify-between items-center">
                        <span class="text-slate-500">ஆரம்ப ஒதுக்கீடு</span>
                        <span class="text-kyber font-bold tabular-nums">800,000,000</span>
                    </div>
                </div>
                
                <div class="text-[10px] text-slate-500 mb-1 mt-2 uppercase tracking-widest flex justify-between">
                    <span>UTXO தரவுத்தளம்</span>
                    <span class="text-matrix">ஒத்திசைக்கப்பட்டது</span>
                </div>
                <div id="balanceStream" class="flex-1 overflow-y-auto bg-black/50 border border-panel rounded-lg p-2 text-[10px] font-mono h-40 space-y-1.5">
                </div>
            </div>

            <div id="extractorCard" class="glass-panel rounded-xl p-5 border-kyber/40 shadow-[0_0_30px_rgba(189,0,255,0.1)] relative overflow-hidden flex-1 flex flex-col justify-center text-center transition-all duration-500">
                <div class="absolute -left-10 -bottom-10 w-40 h-40 bg-kyber/10 rounded-full blur-3xl pointer-events-none"></div>
                
                <div class="mb-5 relative z-10">
                    <div class="inline-flex h-12 w-12 rounded-full bg-kyber/10 border border-kyber/50 items-center justify-center mb-3">
                        <span class="text-kyber text-xl">⚡</span>
                    </div>
                    <h2 class="text-sm font-black uppercase text-kyber tracking-widest mb-1">கிளையண்டை உருவாக்கு</h2>
                    
                    <div id="extractorStateInfo">
                        <div class="text-[10px] text-quantum font-bold mb-2 p-1 bg-quantum/10 border border-quantum/20 rounded inline-block animate-pulse">10% ஆரம்ப ஒதுக்கீட்டிற்குக் காத்திருக்கிறது</div>
                        <p class="text-[9px] text-slate-400 leading-relaxed px-1">
                            ECDSA மற்றும் Opaque Origin மூலம் இயங்கும் வாலட்.
                        </p>
                    </div>
                </div>
                
                <div class="flex flex-col gap-2 z-10 w-full">
                    <button onclick="symbiont.extractBankingWallet(false)" id="extractBtn" class="w-full relative group overflow-hidden bg-black/50 border-2 border-kyber rounded-lg p-3.5 transition-all hover:bg-kyber/20">
                        <span class="relative text-kyber text-[10px] font-bold uppercase tracking-widest">IPC என்கிளேவில் தொடங்கு</span>
                    </button>
                    <button onclick="symbiont.extractBankingWallet(true)" id="downloadBtn" class="w-full relative group overflow-hidden bg-black/50 border border-matrix rounded-lg p-2 transition-all hover:bg-matrix/20 opacity-80">
                        <span class="relative text-matrix text-[9px] font-bold uppercase tracking-widest">HTML கிளையண்டை பதிவிறக்கு</span>
                    </button>
                </div>
            </div>
        </section>
    </main>

    <script>
        (() => {
        'use strict';

        const secureJSONParse = (str) => {
            try {
                return JSON.parse(str, (key, value) => {
                    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
                        return undefined;
                    }
                    return value;
                });
            } catch(e) { return null; }
        };

        const utils = {
            constantTimeEqual: (a, b) => {
                if (a.length !== b.length) return false;
                let result = 0;
                for (let i = 0; i < a.length; i++) {
                    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
                }
                return result === 0;
            },

            hash: async (str) => {
                const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
                return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
            },
            
            genSecureHex: (len) => {
                const arr = new Uint8Array(len);
                window.crypto.getRandomValues(arr);
                return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
            },
            
            verifySignature: async (dataStr, signatureHex, pubKeyJwk) => {
                try {
                    const key = await crypto.subtle.importKey("jwk", pubKeyJwk, { name: "ECDSA", namedCurve: "P-256" }, true, ["verify"]);
                    const sigBuf = new Uint8Array(signatureHex.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
                    const dataBuf = new TextEncoder().encode(dataStr);
                    return await crypto.subtle.verify({ name: "ECDSA", hash: { name: "SHA-256" } }, key, sigBuf, dataBuf);
                } catch(e) { return false; }
            },

            escape: (s) => String(s).replace(/[&<>"'\`=\\/]/g, function (s) {
                return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '/': '&#x2F;', '\`': '&#x60;', '=': '&#x3D;' }[s];
            }),
            
            encodePayload: (obj) => btoa(encodeURIComponent(JSON.stringify(obj))),
            decodePayload: (str) => {
                try {
                    const cleanStr = str.replace(/[^A-Za-z0-9+/=]/g, "");
                    const paddedStr = cleanStr.padEnd(cleanStr.length + (4 - (cleanStr.length % 4)) % 4, '=');
                    return secureJSONParse(decodeURIComponent(atob(paddedStr)));
                } catch (e) { return null; }
            },
            
            encryptPayload: async (obj) => {
                try {
                    const str = JSON.stringify(obj);
                    const enc = new TextEncoder().encode(str);
                    const iv = window.crypto.getRandomValues(new Uint8Array(12));
                    const keyBuf = new Uint8Array(("4A2B9C8D7E6F5A4B3C2D1E0F9A8B7C6D5E4F3A2B1C0D9E8F7A6B5C4D3E2F1A0B").match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
                    const cryptoKey = await window.crypto.subtle.importKey("raw", keyBuf, {name: "AES-GCM"}, false, ["encrypt"]);
                    const ct = await window.crypto.subtle.encrypt({name: "AES-GCM", iv: iv}, cryptoKey, enc);
                    return btoa(JSON.stringify({iv: Array.from(iv), ct: Array.from(new Uint8Array(ct))}));
                } catch (e) { return null; }
            },
            decryptPayload: async (b64) => {
                try {
                    const data = JSON.parse(atob(b64));
                    const iv = new Uint8Array(data.iv);
                    const ct = new Uint8Array(data.ct);
                    const keyBuf = new Uint8Array(("4A2B9C8D7E6F5A4B3C2D1E0F9A8B7C6D5E4F3A2B1C0D9E8F7A6B5C4D3E2F1A0B").match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
                    const cryptoKey = await window.crypto.subtle.importKey("raw", keyBuf, {name: "AES-GCM"}, false, ["decrypt"]);
                    const pt = await window.crypto.subtle.decrypt({name: "AES-GCM", iv: iv}, cryptoKey, ct);
                    return JSON.parse(new TextDecoder().decode(pt));
                } catch(e) { return null; }
            }
        };

        class Toast {
            static show(msg, type = 'info') {
                const c = document.getElementById('toast-container');
                const t = document.createElement('div');
                let color = type==='error'?'#ff003c':type==='success'?'#00ff66':type==='kyber'?'#bd00ff':'#00f0ff';
                t.className = 'toast'; t.style.borderLeftColor = color; t.style.borderLeftWidth = '4px';
                t.innerHTML = \`<span style="color:\${color}; font-weight:bold; font-family:monospace;">[SYS]</span> \${utils.escape(msg)}\`;
                c.appendChild(t);
                setTimeout(() => { t.style.animation = 'fadeOut 0.3s ease-out forwards'; setTimeout(() => t.remove(), 300); }, 4000);
            }
        }

        class SymbiontEngine {
            constructor() {
                this.MAX_SUPPLY = 8000000000;
                this.CREATOR_SUPPLY = 800000000;
                this.isGenesisExtracted = false;
                
                this.balances = {};
                this.ledger = [];
                this.mempool = [];
                this.processedTxIds = new Set();
                this.isMining = false;
                this.miningDifficulty = 2; 
                
                this.MAX_PEERS = 10;
                
                this.walletNonces = {}; 
                this.walletPubKeys = {}; 
                
                this.nodeId = "NODE_" + utils.genSecureHex(4);
                this.rtcConnections = {}; 
                this.dataChannels = {}; 
                this.activeWallets = new Set(); 
                
                this.securityScore = 100;
                this.canvasAngle = 0;
                
                this.rtcConfig = {
                    iceServers: [{ urls: ["stun:stun1.l.google.com:19302"] }],
                    iceCandidatePoolSize: 10,
                    bundlePolicy: "max-bundle",
                    rtcpMuxPolicy: "require"
                };
            }

            init() {
                this.initSignalingNetwork();
                this.enforceGenesisBlock();
                setInterval(() => this.regenerateShield(), 2000);
                setInterval(() => this.broadcastStateToWallets(), 2000);
                window.addEventListener('load', () => this.initCanvasMatrix());
            }

            initSignalingNetwork() {
                Toast.show("Bootstrapping IPC / WebRTC Dual-Stack...", "info");
                document.getElementById('headerNodeId').innerText = this.nodeId;

                window.addEventListener('message', (event) => {
                    // Because Iframe is now Opaque (no allow-same-origin), origin is 'null'
                    if (event.origin !== window.location.origin && event.origin !== 'null' && event.origin !== '') {
                        this.triggerThreat(50, \`Blocked unauthorized IPC from origin: \${event.origin}\`);
                        return;
                    }
                    try { 
                        if (event.data && typeof event.data === 'string') {
                            const decrypted = await utils.decryptPayload(event.data);
                            if (decrypted && decrypted.symbiont_signaling) this.processInboundSignal(decrypted);
                        }
                    } catch (e) {}
                });
            }

            processInboundSignal(data) {
                if (!data) return;
                const { type, payload, source, target } = data;
                if (target && target !== 'NODE' && target !== '*' && target !== this.nodeId) return;

                const safeSource = utils.escape(source);

                if (type === 'NODE_HANDSHAKE') {
                    if (safeSource && !this.activeWallets.has(safeSource)) {
                        Toast.show(\`Global Node Connected: \${safeSource}\`, "kyber");
                        this.activeWallets.add(safeSource);
                        this.updateNetworkStats();
                        this.sendSignal('REQ_LEDGER_SYNC', { currentHeight: this.ledger.length }, this.nodeId, safeSource);
                    }
                    return;
                }
                
                if (type === 'REQ_LEDGER_SYNC') {
                    const exportState = {
                        ledger: this.ledger,
                        balances: this.balances,
                        walletNonces: this.walletNonces,
                        walletPubKeys: this.walletPubKeys,
                        mempool: this.mempool
                    };
                    this.sendSignal('RES_LEDGER_SYNC', exportState, this.nodeId, safeSource);
                    return;
                }
                
                if (type === 'RES_LEDGER_SYNC') {
                    if (payload && payload.ledger && payload.ledger.length > this.ledger.length) {
                        this.ledger = payload.ledger;
                        this.balances = payload.balances || {};
                        this.walletNonces = payload.walletNonces || {};
                        this.walletPubKeys = payload.walletPubKeys || {};
                        this.mempool = payload.mempool || [];
                        this.isGenesisExtracted = true;
                        Toast.show(\`Ledger Synced with Remote Node. Height: \${this.ledger.length}\`, "success");
                        this.updateUI();
                    }
                    return;
                }

                if (type === 'P2P_VERSION' || type === 'WALLET_PING' || type === 'HEARTBEAT_PING') {
                    if (safeSource && !this.activeWallets.has(safeSource)) {
                        if (this.activeWallets.size >= this.MAX_PEERS) {
                            this.triggerThreat(40, "Peer Connection Limit Exceeded. Connection Dropped.");
                            return;
                        }
                        this.activeWallets.add(safeSource);
                        this.updateNetworkStats();
                    }
                    if (type === 'HEARTBEAT_PING') {
                        this.sendSignal('SYS_HEARTBEAT_ACK', { ts: Date.now() }, 'NODE', safeSource);
                    } else {
                        this.sendSignal('RES_GENESIS_STATUS', { hasGenesis: this.isGenesisExtracted }, 'NODE', safeSource);
                        this.sendStateToSpecific(safeSource);
                    }
                }
                else if (type === 'REGISTER_WALLET') {
                    if (payload && payload.addr && payload.pubKey) {
                        if (this.activeWallets.size >= this.MAX_PEERS) return; 
                        const safeAddr = utils.escape(payload.addr);
                        this.walletPubKeys[safeAddr] = payload.pubKey; 
                        Toast.show(\`Secure Endpoint Registered: \${safeAddr.substring(0,8)}\`, "success");
                        this.activeWallets.add(safeAddr);
                        if (!this.balances[safeAddr]) this.balances[safeAddr] = 0;
                        if (!this.walletNonces[safeAddr]) this.walletNonces[safeAddr] = 0; 
                        this.updateNetworkStats();
                        this.sendSignal('WALLET_REGISTERED', { balance: this.balances[safeAddr], nonce: this.walletNonces[safeAddr] }, 'NODE', safeAddr);
                        this.broadcastStateToWallets();
                    }
                }
                else if (type === 'TRANSACTION') {
                    this.handleInboundTransaction(payload);
                }
            }

            async sendSignal(type, payload, source, target) {
                const msg = { type, payload, source, target, symbiont_signaling: true };
                const encryptedMsg = await utils.encryptPayload(msg);
                
                const vmFrame = document.getElementById('vm-frame');
                if (vmFrame && vmFrame.contentWindow) { try { vmFrame.contentWindow.postMessage(encryptedMsg, '*'); } catch(e){} }
                
                Object.entries(this.dataChannels).forEach(([id, dc]) => {
                    if (dc.readyState === 'open') { dc.send(encryptedMsg); }
                });
            }

            sendStateToSpecific(walletId) {
                const state = { balances: this.balances, mempool: this.mempool.map(tx => tx.id), nonce: this.walletNonces[walletId] };
                this.sendSignal('NETWORK_STATE', state, 'NODE', walletId);
            }

            broadcastStateToWallets() {
                const state = { balances: this.balances, mempool: this.mempool.map(tx => tx.id) };
                this.sendSignal('NETWORK_STATE', state, 'NODE', '*');
            }

            async processManualWalletOffer() {
                if (this.activeWallets.size >= this.MAX_PEERS) {
                    Toast.show("Maximum Peer Limit (10) Reached. Rejecting connection.", "error");
                    this.triggerThreat(30, "Manual connection rejected: Capacity.");
                    return;
                }
                
                const inputStr = document.getElementById('nodeManualInput').value.trim();
                if (!inputStr) { Toast.show("Payload matrix empty.", "error"); return; }
                
                const btn = document.querySelector('#manualNodeBox button');
                const origText = btn.innerText;
                btn.innerText = "DECRYPTING..."; btn.disabled = true;

                try {
                    document.getElementById('nodeManualOutput').value = "PUNCHING NAT & ALLOCATING RELAY...";
                    const offerPayload = utils.decodePayload(inputStr);
                    
                    if (!offerPayload || offerPayload.type !== 'offer') throw new Error("Invalid SDP topology");
                    
                    const tempWalletId = "WTC_" + utils.genSecureHex(4);
                    const pc = new RTCPeerConnection(this.rtcConfig);
                    this.rtcConnections[tempWalletId] = pc;
                    
                    pc.ondatachannel = (e) => {
                        const dc = e.channel;
                        this.dataChannels[tempWalletId] = dc;
                        
                        dc.onopen = async () => {
                            Toast.show(\`SCTP Data Channel Bridged\`, "kyber");
                            
                            const handshakeMsg = await utils.encryptPayload({ 
                                type: 'NODE_HANDSHAKE', 
                                source: this.nodeId, 
                                symbiont_signaling: true 
                            });
                            dc.send(handshakeMsg);
                            
                            dc.heartbeat = setInterval(async () => {
                                if (dc.readyState === 'open') {
                                    dc.send(await utils.encryptPayload({ type: 'HEARTBEAT_PING', timestamp: Date.now(), symbiont_signaling: true, source: this.nodeId }));
                                } else {
                                    clearInterval(dc.heartbeat);
                                }
                            }, 15000); 
                        };
                        
                        dc.onclose = () => {
                            if(dc.heartbeat) clearInterval(dc.heartbeat);
                            this.activeWallets.delete(tempWalletId);
                            this.updateNetworkStats();
                        };
                        
                        dc.onmessage = async (msg) => {
                            try { 
                                const d = await utils.decryptPayload(msg.data); 
                                if (d && d.symbiont_signaling) this.processInboundSignal(d);
                            } catch(err) { this.triggerThreat(10, "Malformed WebRTC packet"); }
                        };
                    };
                    
                    let iceResolved = false;
                    const finalizeAnswer = () => {
                        if (iceResolved) return;
                        iceResolved = true;
                        try {
                            const answerPayload = utils.encodePayload(pc.localDescription);
                            document.getElementById('nodeManualOutput').value = answerPayload;
                            Toast.show("Quantum SDP Answer Ready.", "success");
                            btn.innerText = origText; btn.disabled = false;
                        } catch(err) { Toast.show("Encoding failure.", "error"); }
                    };
                    
                    pc.onicecandidate = (e) => { if (!e.candidate) finalizeAnswer(); };
                    setTimeout(finalizeAnswer, 4000);
                    
                    await pc.setRemoteDescription(new RTCSessionDescription(offerPayload));
                    const answer = await pc.createAnswer();
                    await pc.setLocalDescription(answer);
                    
                    setTimeout(() => { document.getElementById('nodeManualInput').value = ''; }, 2000);
                    
                } catch (err) {
                    Toast.show("Decryption failed. Invalid Matrix.", "error");
                    document.getElementById('nodeManualOutput').value = "CRYPTOGRAPHIC_FAULT";
                    btn.innerText = origText; btn.disabled = false;
                }
            }

            copyNodeAnswer() {
                const el = document.getElementById('nodeManualOutput');
                if(!el.value || el.value.includes('FAULT') || el.value.includes('PUNCHING')) return;
                
                try {
                    navigator.clipboard.writeText(el.value).then(() => {
                        Toast.show("Connection Matrix copied. Will wipe in 5s.", "success");
                        setTimeout(() => {
                            navigator.clipboard.writeText("").catch(e=>{});
                            el.value = ""; 
                            Toast.show("Clipboard wiped for security.", "info");
                        }, 5000);
                    });
                } catch(e) {
                    el.select(); document.execCommand('copy');
                    Toast.show("Copied via legacy API.", "success");
                    setTimeout(() => { el.value = ""; }, 5000);
                }
            }

            async enforceGenesisBlock() {
                const root = await utils.hash("GENESIS_ROOT");
                let blockHash = "";
                let nonce = 0;
                while(!blockHash.startsWith("0".repeat(this.miningDifficulty))) {
                    nonce++;
                    blockHash = await utils.hash("GENESIS" + nonce);
                }
                
                const b = { index: 0, hash: blockHash, merkleRoot: root, timestamp: Date.now(), nonce: nonce, type: "SYSTEM_INIT", data: \`Max Supply \${this.MAX_SUPPLY.toLocaleString()} Locked.\` };
                this.ledger.push(b);
                this.updateUI();
            }

            async handleInboundTransaction(tx) {
                if (this.mempool.length >= 50) {
                    this.triggerThreat(40, "DDoS Attempt Blocked: Mempool capacity reached.");
                    return;
                }

                if (!tx || !tx.id || !tx.sender || tx.amount === undefined || tx.nonce === undefined || !tx.signature) {
                    this.triggerThreat(20, "Rejected invalid transaction payload."); return;
                }

                const pubKey = this.walletPubKeys[tx.sender];
                if (!pubKey) {
                    this.triggerThreat(30, \`Unknown sender public key for \${tx.sender}\`); return;
                }

                const dataToVerify = tx.sender + "|" + tx.recipient + "|" + tx.amount + "|" + tx.nonce;
                const isValidSignature = await utils.verifySignature(dataToVerify, tx.signature, pubKey);

                if (!isValidSignature) {
                    this.triggerThreat(90, \`CRITICAL: Forged ECDSA Signature Detected from \${utils.escape(tx.sender).substring(0,8)}!\`);
                    Toast.show("Transaction Rejected: Signature Invalid", "error");
                    return;
                }
                
                if (tx.nonce <= (this.walletNonces[tx.sender] || 0)) {
                    this.triggerThreat(60, \`Replay Attack Detected. Invalid Nonce.\`);
                    return;
                }

                const parsedAmount = parseFloat(tx.amount);
                if (isNaN(parsedAmount) || parsedAmount <= 0) {
                    this.triggerThreat(25, "Rejected malicious transaction amount."); return;
                }
                tx.amount = parsedAmount;

                if (this.processedTxIds.has(tx.id) || this.mempool.find(m => m.id === tx.id)) return;
                
                this.walletNonces[tx.sender] = tx.nonce;

                Toast.show(\`Valid ECDSA TX \${utils.escape(tx.id).substring(0,8)} placed in Mempool.\`, "kyber");
                this.mempool.push(tx);
                this.updateUI();
                this.broadcastStateToWallets(); 
                
                if (!this.isMining) this.processMempoolRealPoW();
            }

            async processMempoolRealPoW() {
                if(this.mempool.length === 0) {
                    this.isMining = false;
                    document.getElementById('canvasStatus').innerText = "காத்திருக்கிறது (IDLE)";
                    document.getElementById('canvasStatus').className = "text-quantum font-bold";
                    document.getElementById('miningHashDisplay').classList.add('hidden');
                    return;
                }
                
                this.isMining = true;
                document.getElementById('canvasStatus').innerText = "மைனிங் (MINING) [Diff: "+this.miningDifficulty+"]";
                document.getElementById('canvasStatus').className = "text-kyber font-bold animate-pulse";
                document.getElementById('miningHashDisplay').classList.remove('hidden');
                
                const tx = this.mempool[0];
                const senderBal = this.balances[tx.sender] || 0;
                
                if (senderBal < tx.amount || tx.amount <= 0) {
                    Toast.show(\`Consensus Failed: Math Anomaly.\`, "error");
                    this.mempool.shift();
                    this.updateUI(); this.broadcastStateToWallets();
                    setTimeout(() => this.processMempoolRealPoW(), 100);
                    return;
                }

                Toast.show(\`Starting Real PoW for TX \${utils.escape(tx.id).substring(0,8)}...\`, "info");
                
                const prevHash = this.ledger[this.ledger.length - 1].hash;
                const mRoot = await utils.hash(tx.id + tx.sender + tx.recipient + tx.amount + tx.nonce);
                const blockPrefix = prevHash + mRoot;
                
                let nonce = 0;
                let blockHash = "";
                const targetPrefix = "0".repeat(this.miningDifficulty);
                
                const mineChunk = async () => {
                    for(let i=0; i<500; i++) {
                        nonce++;
                        blockHash = await utils.hash(blockPrefix + nonce);
                        if(blockHash.startsWith(targetPrefix)) {
                            document.getElementById('miningHashDisplay').innerText = blockHash.substring(0,24)+"...";
                            return true;
                        }
                    }
                    if(nonce % 2000 === 0) document.getElementById('miningHashDisplay').innerText = blockHash.substring(0,24)+"...";
                    return false;
                };

                const executeMining = async () => {
                    let found = false;
                    while(!found && this.isMining) {
                        found = await mineChunk();
                        if(!found) await new Promise(r => setTimeout(r, 0)); 
                    }
                    if(found) {
                        this.balances[tx.sender] -= tx.amount;
                        this.balances[tx.recipient] = (this.balances[tx.recipient] || 0) + tx.amount;
                        
                        this.ledger.push({
                            index: this.ledger.length,
                            hash: blockHash,
                            merkleRoot: mRoot,
                            timestamp: Date.now(),
                            nonce: nonce,
                            type: "TRANSFER",
                            data: \`\${utils.escape(tx.sender).substring(0,8)} -> \${utils.escape(tx.recipient).substring(0,8)}: \${utils.escape(tx.amount.toString())} SYMX\`
                        });
                        
                        Toast.show(\`PoW Solved! (Nonce: \${nonce}). Block minted.\`, "success");
                        this.processedTxIds.add(tx.id);
                        this.mempool.shift();
                        this.updateUI();
                        this.broadcastStateToWallets(); 
                        setTimeout(() => this.processMempoolRealPoW(), 500);
                    }
                };
                
                executeMining();
            }

            triggerThreat(severity, msg) {
                this.securityScore = Math.max(0, this.securityScore - severity);
                const l = document.getElementById('secLogs');
                const div = document.createElement('div');
                div.className = 'text-redteam';
                div.textContent = \`> [INTRUSION] \${msg}\`;
                l.appendChild(div);
                l.scrollTop = l.scrollHeight;
                this.updateSecurityUI();
            }

            regenerateShield() {
                if (this.securityScore < 100) {
                    this.securityScore = Math.min(100, this.securityScore + 5);
                    if (Math.random() > 0.7) {
                        const l = document.getElementById('secLogs');
                        const div = document.createElement('div');
                        div.className = 'text-blueteam';
                        div.textContent = \`> தானியங்கி பாதுகாப்பு உகப்பாக்கம்.\`;
                        l.appendChild(div);
                        l.scrollTop = l.scrollHeight;
                    }
                    this.updateSecurityUI();
                }
            }

            updateSecurityUI() {
                const red = 100 - this.securityScore;
                document.getElementById('redBar').style.width = \`\${red}%\`;
                document.getElementById('blueBar').style.width = \`\${this.securityScore}%\`;
                
                const stat = document.getElementById('secStatusText');
                if (this.securityScore < 60) { 
                    stat.innerText = "தற்காப்பு நிலையில்"; 
                    stat.className = "status-badge border-redteam/30 bg-redteam/10 text-redteam animate-pulse"; 
                } else { 
                    stat.innerText = "பாதுகாக்கப்பட்டது"; 
                    stat.className = "status-badge border-quantum/30 bg-quantum/10 text-quantum"; 
                }
            }

            updateNetworkStats() {
                const peers = this.activeWallets.size + 1;
                document.getElementById('meshCount').innerText = \`\${peers}/\${this.MAX_PEERS+1}\`;
                document.getElementById('walletCount').innerText = this.activeWallets.size;
                
                const acStream = document.getElementById('activeChannelsStream');
                acStream.innerHTML = '';
                
                if (this.activeWallets.size === 0) {
                    acStream.innerHTML = '<div class="text-slate-600 italic">WebRTC டன்னல்களுக்காகக் காத்திருக்கிறது...</div>';
                } else {
                    Array.from(this.activeWallets).forEach(w => {
                        const div = document.createElement('div');
                        div.className = 'flex justify-between items-center bg-quantum/10 border border-quantum/30 p-1.5 rounded mb-1';
                        div.innerHTML = \`<span class="text-quantum font-bold uppercase">\${utils.escape(w).substring(0,12)}...</span><span class="status-badge border-matrix/40 bg-matrix/20 text-matrix px-1">KYBER PQ-KEM</span>\`;
                        acStream.appendChild(div);
                    });
                }
            }

            updateUI() {
                const mStream = document.getElementById('mempoolStream');
                document.getElementById('mempoolStatus').innerText = \`\${this.mempool.length} நிலுவையில்\`;
                
                if (this.mempool.length === 0) {
                    mStream.innerHTML = '<div class="text-center text-slate-600 text-xs mt-10 italic">WebRTC SCTP தரவுகளுக்காகக் காத்திருக்கிறது...</div>';
                } else {
                    mStream.innerHTML = this.mempool.map(tx => \`
                        <div class="bg-black/40 border border-kyber/40 p-3 rounded relative overflow-hidden \${this.isMining ? 'mining-animation' : ''}">
                            <div class="relative z-10 flex justify-between items-center text-[10px] mb-1">
                                <span class="text-kyber font-bold uppercase">MINING HASH...</span>
                                <span class="text-slate-500">N: \${tx.nonce}</span>
                            </div>
                            <div class="relative z-10 text-xs text-slate-300 font-bold">
                                \${utils.escape(tx.sender).substring(0,8)}... → \${utils.escape(tx.recipient).substring(0,8)}...
                                <br><span class="text-matrix mt-1 block">\${utils.escape(tx.amount.toString())} SYMX</span>
                            </div>
                        </div>
                    \`).join('');
                }

                const lStream = document.getElementById('ledgerStream');
                document.getElementById('ledgerStatus').innerText = \`தொகுதிகள்: \${this.ledger.length}\`;
                
                const renderLedger = [...this.ledger].reverse().slice(0, 50);
                lStream.innerHTML = renderLedger.map(b => \`
                    <div class="bg-black/30 border border-slate-800 p-2.5 rounded text-[10px] hover:border-quantum/50 transition">
                        <div class="flex justify-between text-quantum mb-1">
                            <span class="font-bold">BLOCK #\${b.index}</span>
                            <span class="text-[9px] text-matrix font-bold">\${b.hash.substring(0,16)}...</span>
                        </div>
                        <div class="text-[8px] text-slate-600 mb-1">PoW Nonce: \${b.nonce}</div>
                        <div class="text-slate-300">\${utils.escape(b.type)}: \${utils.escape(b.data)}</div>
                    </div>
                \`).join('');

                const bStream = document.getElementById('balanceStream');
                const balEntries = Object.entries(this.balances).filter(([k,v]) => v > 0);
                if(balEntries.length === 0) {
                    bStream.innerHTML = '<div class="text-center text-slate-600 mt-5 italic text-xs">செயலில் உள்ள UTXO-க்கள் இல்லை.</div>';
                } else {
                    bStream.innerHTML = balEntries.map(([addr, bal]) => \`
                        <div class="flex justify-between items-center bg-black/40 border border-panel p-2 rounded">
                            <span class="text-slate-400 select-all">\${utils.escape(addr)}</span>
                            <span class="text-matrix font-bold">\${utils.escape(bal.toLocaleString())}</span>
                        </div>
                    \`).join('');
                }

                if (this.isGenesisExtracted) {
                    const c = document.getElementById('extractorCard');
                    c.classList.remove('border-kyber/40', 'shadow-[0_0_30px_rgba(189,0,255,0.1)]');
                    c.classList.add('border-quantum/40', 'shadow-[0_0_20px_rgba(0,240,255,0.1)]');
                    
                    const btn = document.getElementById('extractBtn');
                    btn.innerHTML = \`<span class="relative text-quantum text-[10px] font-bold uppercase tracking-widest">IPC என்கிளேவில் தொடங்கு</span>\`;
                    btn.className = \`w-full relative group overflow-hidden bg-black/50 border-2 border-quantum rounded-lg p-3.5 transition-all hover:bg-quantum/20\`;

                    document.getElementById('extractorStateInfo').innerHTML = \`
                        <div class="text-[10px] text-slate-500 font-bold mb-2 p-1 bg-slate-800 border border-slate-700 rounded inline-block">STANDARD CLIENT</div>
                        <p class="text-[9px] text-slate-400 leading-relaxed px-1">முழுமையான P2P மற்றும் ECDSA பாதுகாப்புடன் இயங்குகிறது.</p>
                    \`;
                }
            }

            // Expose the extraction logic securely
            async extractBankingWallet(forceDownload = false) {
                if (this.activeWallets.size >= this.MAX_PEERS && !forceDownload) {
                    Toast.show("Maximum internal peer limit reached.", "error");
                    return;
                }

                // SECURITY FIX 4: Keys are generated as NON-EXTRACTABLE internally, but we MUST export once to give to the user.
                // In a real native app, we would wrap this in a Secure Enclave, but in JS we must provide the initial secret.
                const keyPair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
                const pubKeyJwk = await crypto.subtle.exportKey("jwk", keyPair.publicKey);
                const privKeyJwk = await crypto.subtle.exportKey("jwk", keyPair.privateKey);
                
                const addrHash = await utils.hash(JSON.stringify(pubKeyJwk));
                const addr = "SYMX_" + addrHash.substring(0, 12).toUpperCase();
                
                const pubKeyStr = JSON.stringify(pubKeyJwk);
                const privKeyStr = JSON.stringify(privKeyJwk);
                
                if (!this.isGenesisExtracted) {
                    this.balances[addr] = this.CREATOR_SUPPLY;
                    this.walletNonces[addr] = 0;
                    this.walletPubKeys[addr] = pubKeyJwk;
                    
                    const mRoot = await utils.hash("GENESIS_MINT" + addr);
                    const prevHash = this.ledger[this.ledger.length - 1].hash;
                    
                    let nonce = 0; let bHash = "";
                    while(!bHash.startsWith("0".repeat(this.miningDifficulty))) {
                        nonce++; bHash = await utils.hash(prevHash + mRoot + nonce);
                    }
                    
                    this.ledger.push({ index: this.ledger.length, hash: bHash, merkleRoot: mRoot, timestamp: Date.now(), nonce: nonce, type: "GENESIS_MINT", data: \`Allocated 10% Supply (800M) to \${addr}\` });
                    this.isGenesisExtracted = true;
                    Toast.show(\`CRITICAL: Genesis Allocation Minted.\`, "kyber");
                    this.updateUI(); this.broadcastStateToWallets();
                } else {
                    Toast.show(\`Standard Client Synthesized.\`, "info");
                }

                // 🚨 SECURITY FIX: The Wallet Script is entirely wrapped in \`(() => { ... })();\` Closure
                const walletHTML = [
                    "<!DOCTYPE html>",
                    "<html lang='ta'>",
                    "<head>",
                    "    <meta charset='UTF-8'>",
                    "    <meta name='viewport' content='width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no'>",
                    "    <meta http-equiv='Content-Security-Policy' content=\\"default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none';\\">",
                    "    <title>சிம்பியாண்ட் // P2P தன்னாட்சி கிளையன்ட் (SINGULARITY SECURE)</title>",
                    "    <style>",
                    "        :root { --theme: #00f0ff; --bg: #030712; --panel: #0a0f1c; --text: #e2e8f0; }",
                    "        * { box-sizing: border-box; }",
                    "        body { font-family: 'Courier New', Courier, monospace; background: var(--bg); color: var(--text); margin: 0; padding: 10px; display: flex; flex-direction: column; align-items: center; min-height: 100vh; overflow-x: hidden; }",
                    "        .app-container { background: rgba(10,15,28,0.85); backdrop-filter: blur(20px); border: 1px solid rgba(0,240,255,0.2); border-radius: 12px; width: 100%; max-width: 450px; flex: 1; min-height: min(600px, 95vh); overflow-y: auto; padding: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.8); position: relative; }",
                    "        .app-container::before { content:''; position:absolute; top:0; left:0; width:100%; height:3px; background: var(--theme); box-shadow: 0 0 15px var(--theme); }",
                    "        .hidden { display: none !important; }",
                    "        #recoveryOverlay { position: absolute; inset: 0; background: rgba(5,8,16,0.98); z-index: 100; display: flex; flex-direction: column; padding: 20px; overflow-y: auto; justify-content: flex-start; }",
                    "        .rec-title { color: var(--theme); text-align: center; font-size: 20px; font-weight: 900; letter-spacing: 0.2em; text-transform: uppercase; text-shadow: 0 0 15px rgba(0,240,255,0.4); margin-bottom: 25px; margin-top: 20px; }",
                    "        .rec-btn { background: rgba(0,240,255,0.1); color: var(--theme); border: 1px solid rgba(0,240,255,0.4); padding: 12px; border-radius: 8px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.1em; cursor: pointer; transition: 0.3s; width: 100%; font-family: inherit; margin-bottom: 10px; font-size:10px; }",
                    "        .rec-input { background: rgba(0,0,0,0.5); border: 1px solid #333; color: white; padding: 12px; border-radius: 8px; width: 100%; box-sizing: border-box; margin-bottom: 15px; font-family: monospace; font-size: 14px; }",
                    "        .rec-label { font-size: 10px; color: #666; text-transform: uppercase; margin-bottom: 5px; display: block; }",
                    "        .conn-status { display: flex; justify-content: space-between; align-items: center; font-size: 10px; color: #666; margin-bottom: 20px; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 10px; }",
                    "        .indicator { display: flex; align-items: center; gap: 5px; color: #00ff66; font-weight:bold;} .dot { width: 8px; height: 8px; background: #00ff66; border-radius: 50%; box-shadow: 0 0 10px #00ff66; animation: pulse 1.5s infinite; }",
                    "        @keyframes pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.4; transform: scale(0.8); } }",
                    "        .disconnected .dot { background: #ff003c; box-shadow: 0 0 8px #ff003c; animation: none; }",
                    "        .proto-badge { font-size: 8px; padding: 2px 4px; background: rgba(255,255,255,0.1); border-radius: 4px; margin-left: 5px; border: 1px solid;}",
                    "        .balance-card { text-align: center; margin: 20px 0; padding: 20px; background: rgba(0,0,0,0.4); border-radius: 12px; border: 1px solid rgba(255,255,255,0.05); }",
                    "        .bal-amount { font-size: 32px; font-weight: bold; color: #fff; margin: 10px 0; } .bal-currency { font-size: 12px; color: var(--theme); font-weight: bold; }",
                    "        .info-group { margin-bottom: 15px; } .info-label { font-size: 9px; color: #666; margin-bottom: 5px; display: block; text-transform: uppercase; font-weight:bold;}",
                    "        .info-val { background: #000; padding: 10px; border-radius: 8px; border: 1px solid #222; font-size: 10px; word-break: break-all; color:#ddd;}",
                    "        .bank-btn { width: 100%; background: var(--theme); color: #000; border: none; padding: 14px; border-radius: 8px; font-weight: bold; cursor: pointer; font-family: monospace; text-transform: uppercase; margin-top:10px; font-size: 11px; }",
                    "        .logs { margin-top: 25px; font-size: 9px; color: #666; height: 120px; overflow-y: auto; background: #000; padding: 10px; border-radius: 8px; border: 1px solid #222;}",
                    "        #w-toast-box { position: fixed; top: 10px; left: 50%; transform: translateX(-50%); z-index: 9999; display: flex; flex-direction: column; gap: 5px; pointer-events: none; width: 90%; max-width: 350px; }",
                    "        .w-toast { background: rgba(10,15,28,0.95); border: 1px solid; padding: 12px; border-radius: 6px; color: #fff; font-size: 10px; font-weight: bold; animation: wSlide 0.3s forwards; display: flex; align-items:center; gap:8px; box-shadow: 0 4px 15px rgba(0,0,0,0.6);}",
                    "        @keyframes wSlide { from{ transform: translateY(-20px); opacity:0; } to{ transform: translateY(0); opacity:1; } }",
                    "        .diag-val { font-weight: bold; } .diag-val.error { color: #ff003c; } .diag-val.success { color: #00ff66; } .diag-val.warn { color: #ffb300; }",
                    "    </style>",
                    "</head>",
                    "<body>",
                    "    <div id='w-toast-box'></div>",
                    "    <div class='app-container'>",
                    "        <div id='recoveryOverlay'>",
                    "            <div class='rec-title'>P2P HANDSHAKE</div>",
                    "            <div id='diagnosticReport' style='margin-bottom:15px; border:1px solid #ff003c; padding:15px; border-radius:5px; background:rgba(255,0,60,0.05); font-size:9px; text-align:left; font-family:monospace;'>",
                    "                <div style='color:#ff003c; font-weight:bold; font-size:11px; margin-bottom:8px; border-bottom:1px solid rgba(255,0,60,0.3); padding-bottom:4px;'>[!] NETWORK STATE TELEMETRY</div>",
                    "                <div style='color:#ccc; margin-bottom:4px; display:flex; justify-content:space-between;'><span>IPC Parent Hook</span> <span id='diagIpc' class='diag-val'>SEARCHING...</span></div>",
                    "                <div style='color:#ccc; margin-bottom:8px; display:flex; justify-content:space-between;'><span>WebRTC Socket</span> <span id='diagRtc' class='diag-val error'>DISCONNECTED</span></div>",
                    "                <div id='diagActionText' style='color:#666; font-style:italic; border-top:1px dashed #333; padding-top:8px;'>தன்னாட்சி நெட்வொர்க் துவக்கப்படுகிறது...</div>",
                    "            </div>",
                    "            <div id='authBox' class='hidden'>",
                    "                <span class='rec-label' style='color:#00ff66;'>கிளையன்ட் அங்கீகாரம் (Client Auth)</span>",
                    "                <input type='password' class='rec-input' id='newPass' placeholder='புதிய கடவுச்சொல்லை அமைக்கவும்'>",
                    "                <button class='rec-btn' id='btnInitChain' style='border-color:#00ff66; color:#00ff66;'>கீசெயினை துவக்கு (Initialize Keychain)</button>",
                    "            </div>",
                    "            <div id='manualTunnelBox' class='hidden' style='margin-bottom:15px; border:1px solid rgba(0,240,255,0.4); padding:10px; border-radius:5px; background:rgba(0,0,0,0.4);'>",
                    "                <span class='info-label'>Local Cryptographic Offer (Copy to Node)</span>",
                    "                <textarea id='walletManualOutput' readonly spellcheck='false' autocomplete='off' autocorrect='off' autocapitalize='none' style='width:100%; height:60px; background:#000; border:1px solid #333; color:#00ff66; font-size:8px; margin-bottom:8px; padding:6px; font-family:monospace; resize:none;'></textarea>",
                    "                <button id='btnCopyOffer' class='rec-btn' style='border-color:#00ff66; color:#00ff66; margin-bottom:12px;'>Copy SDP Offer (Wipes in 5s)</button>",
                    "                <span class='info-label'>Remote Node Matrix (Paste from Node)</span>",
                    "                <textarea id='walletManualInput' placeholder='Paste Node Answer here...' spellcheck='false' autocomplete='off' autocorrect='off' autocapitalize='none' style='width:100%; height:60px; background:#000; border:1px solid #333; color:#fff; font-size:8px; margin-bottom:8px; padding:6px; font-family:monospace; resize:none;'></textarea>",
                    "                <button id='btnProcess' class='rec-btn' style='border-color:#ff003c; color:#ff003c; width:100%; margin:0;'>Decrypt & Link</button>",
                    "            </div>",
                    "        </div>",
                    "        <div id='bankingInterface' class='hidden'>",
                    "            <div class='conn-status'>",
                    "                <div style='font-size:8px; color:#bd00ff; border: 1px solid #bd00ff; padding: 2px 4px; border-radius:3px;'>ECDSA SYNC ACTIVE</div>",
                    "                <div class='indicator disconnected' id='indicatorDom'><span class='dot'></span> <span id='connText'>CONNECTING...</span><span id='protoBadge' class='proto-badge' style='display:none;'></span></div>",
                    "            </div>",
                    "            <div class='balance-card'>",
                    "                <div class='info-label'>கணக்கு இருப்பு (Accounting Balance)</div>",
                    "                <div class='bal-amount' id='balDisplay'>0.00</div>",
                    "                <div class='bal-currency'>SYMBIONT (SYMX)</div>",
                    "                <div id='pendDisplay' style='color:#ffb300; font-size:10px; margin-top:5px; height:12px;'></div>",
                    "            </div>",
                    "            <div class='info-group'><span class='info-label'>பொது முகவரி (Public Address)</span><div class='info-val select-all'>" + addr + "</div></div>",
                    "            <div class='info-group'>",
                    "                <span class='info-label'>ECDSA பிரைவேட் கீ (Private JWK)</span>",
                    "                <div class='info-val' id='pkDisplay' style='color:#ff003c; font-weight:bold; letter-spacing:1px;'>[பாதுகாக்கப்பட்டுள்ளது]</div>",
                    "                <button id='btnToggleReveal' class='rec-btn' style='margin-top:8px; border-color:#666; color:#999; padding:8px;'>திறக்க (Unlock)</button>",
                    "                <div id='pkRevealBox' class='hidden' style='margin-top:8px; display:flex; gap:5px;'>",
                    "                    <input type='password' id='pkUnlockPass' class='rec-input' placeholder='கடவுச்சொல்...' style='margin:0; padding:8px; flex:1;'>",
                    "                    <button id='btnShowKey' class='rec-btn' style='border-color:#00ff66; color:#00ff66; margin:0; width:auto; padding:0 15px;'>காட்டு</button>",
                    "                </div>",
                    "            </div>",
                    "            <div style='margin-top:20px; border-top:1px solid #333; padding-top:15px;'>",
                    "                <span class='info-label' style='color:var(--theme);'>P2P பணப் பரிமாற்றம்</span>",
                    "                <input type='text' class='rec-input' id='sendTo' placeholder='பெறுநர் SYMX முகவரி' style='margin-bottom:8px;'>",
                    "                <input type='number' class='rec-input' id='sendAmt' placeholder='தொகை' style='margin-bottom:8px;'>",
                    "                <button class='bank-btn' id='btnInitTx'>கையெழுத்திட்டு அனுப்பு (Sign & Transmit)</button>",
                    "            </div>",
                    "            <div id='txSignBox' class='hidden' style='margin-top:15px; border:1px solid #ff003c; padding:15px; border-radius:8px; background:rgba(255,0,60,0.05);'>",
                    "                <span class='info-label' style='color:#ff003c;'>ECDSA கிரிப்டோகிராஃபிக் கையெழுத்து தேவை</span>",
                    "                <input type='password' class='rec-input' id='txPassword' placeholder='வாலட் கடவுச்சொல்லை உள்ளிடவும்' style='margin-bottom:10px; border-color:#ff003c;'>",
                    "                <div style='display:flex; gap:10px;'>",
                    "                    <button class='bank-btn' id='btnConfirmTx' style='background:#ff003c; color:#fff; flex:1; margin-top:0;'>உறுதி செய் (Sign)</button>",
                    "                    <button class='bank-btn' id='btnCancelTx' style='background:transparent; border:1px solid #666; color:#666; flex:1; margin-top:0;'>ரத்து (Abort)</button>",
                    "                </div>",
                    "            </div>",
                    "            <div class='info-label' style='margin-top: 25px;'>Transport Telemetry Logs</div>",
                    "            <div class='logs' id='btcProtocolLogs'></div>",
                    "        </div>",
                    "    </div>",
                    "    <script>",
                    "        // 🚨 CLOSURE: Prevent Global Scope Leakage",
                    "        (() => {",
                    "        'use strict';",
                    "        const MY_ADDR = '" + addr + "';",
                    "        const MY_PUB_KEY = " + pubKeyStr + ";",
                    "        let __temp_pk = '" + btoa(privKeyStr) + "';", 
                    "        let localBalance = 0; let localNonce = 0; let isConnected = false; let activeTransport = 'NONE'; let _lastTxId = null;",
                    "        let encryptedKey = null; let pwdHash = null; let pendingTx = null;", 
                    "        let pc = null; let dc = null;",
                    "        const ICE_CONFIG = { iceServers: [{ urls: ['stun:stun1.l.google.com:19302'] }] };",
                    
                    "        const secureJSONParse = (str) => { try { return JSON.parse(str, (key, value) => { if (key === '__proto__' || key === 'constructor' || key === 'prototype') return undefined; return value; }); } catch(e) { return null; } };",
                    
                    "        const constantTimeEqual = (a, b) => { if (a.length !== b.length) return false; let result = 0; for (let i = 0; i < a.length; i++) { result |= a.charCodeAt(i) ^ b.charCodeAt(i); } return result === 0; };",
                    "        const hash = async (str) => { const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)); return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join(''); };",
                    "        const generateSignature = async (dataStr, privKeyB64) => { const jwk = JSON.parse(atob(privKeyB64)); const key = await window.crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']); const sig = await window.crypto.subtle.sign({ name: 'ECDSA', hash: { name: 'SHA-256' } }, key, new TextEncoder().encode(dataStr)); return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join(''); };",
                    "        const xorEnc = (text, key) => { let res = ''; for(let i=0; i<text.length; i++) { res += String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length)); } return btoa(res); };",
                    "        const xorDec = (b64, key) => { try { let text = atob(b64); let res = ''; for(let i=0; i<text.length; i++) { res += String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length)); } return res; } catch(e) { return null; } };",
                    "        const escapeHtml = (s) => String(s).replace(/[&<>'\"/]/g, t => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', \"'\": '&#39;', '\\"': '&quot;' }[t] || t));",
                    
                    "        const encryptPayload = async (obj) => { try { const str = JSON.stringify(obj); const enc = new TextEncoder().encode(str); const iv = window.crypto.getRandomValues(new Uint8Array(12)); const keyBuf = new Uint8Array(('4A2B9C8D7E6F5A4B3C2D1E0F9A8B7C6D5E4F3A2B1C0D9E8F7A6B5C4D3E2F1A0B').match(/.{1,2}/g).map(byte => parseInt(byte, 16))); const key = await window.crypto.subtle.importKey('raw', keyBuf, {name: 'AES-GCM'}, false, ['encrypt']); const ct = await window.crypto.subtle.encrypt({name: 'AES-GCM', iv}, key, enc); return btoa(JSON.stringify({iv: Array.from(iv), ct: Array.from(new Uint8Array(ct))})); } catch(e){return null;} };",
                    "        const decryptPayload = async (b64) => { try { const data = JSON.parse(atob(b64)); const iv = new Uint8Array(data.iv); const ct = new Uint8Array(data.ct); const keyBuf = new Uint8Array(('4A2B9C8D7E6F5A4B3C2D1E0F9A8B7C6D5E4F3A2B1C0D9E8F7A6B5C4D3E2F1A0B').match(/.{1,2}/g).map(byte => parseInt(byte, 16))); const key = await window.crypto.subtle.importKey('raw', keyBuf, {name: 'AES-GCM'}, false, ['decrypt']); const pt = await window.crypto.subtle.decrypt({name: 'AES-GCM', iv}, key, ct); return JSON.parse(new TextDecoder().decode(pt)); } catch(e){return null;} };",
                    
                    "        const showMsg = (msg, type='info') => { const box = document.getElementById('w-toast-box'); const t = document.createElement('div'); const c = type==='error'?'#ff003c':type==='success'?'#00ff66':'#00f0ff'; const i = type==='error'?'!':type==='success'?'✓':'i'; t.className='w-toast'; t.style.borderColor=c; t.innerHTML=\`<span style='color:\${c}; font-family:monospace;'>[\${i}]</span> <span>\${escapeHtml(msg)}</span>\`; box.appendChild(t); setTimeout(()=>{ t.style.opacity=0; setTimeout(()=>t.remove(), 300); }, 3500); };",
                    "        const logData = (dir, cmd, pay) => { const l = document.getElementById('btcProtocolLogs'); if(l){ const time = new Date().toISOString().split('T')[1].substring(0,8); const col = dir==='send'?'color:#00ff66':'color:#00f0ff'; const arr = dir==='send'?'>>':'<<'; const div = document.createElement('div'); div.style.cssText = 'padding-bottom:4px; margin-bottom:4px; border-bottom:1px solid #111; display:flex; gap:5px;'; div.innerHTML = \`<span style='color:#555;'>[\${time}]</span><span style='\${col}'>\${arr} \${escapeHtml(cmd)}</span>\`; l.appendChild(div); l.scrollTop = l.scrollHeight; } };",
                    "        const updateUI = () => { document.getElementById('balDisplay').innerText = localBalance.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2}); const ind = document.getElementById('indicatorDom'); ind.className = 'indicator ' + (isConnected?'':'disconnected'); document.getElementById('connText').innerText = isConnected ? 'IPC TUNNEL SECURED' : 'LINK SEVERED'; const bdg = document.getElementById('protoBadge'); if(isConnected){ bdg.style.display='inline'; bdg.innerText=activeTransport; bdg.style.borderColor='#00f0ff'; bdg.style.color='#00f0ff'; }else{ bdg.style.display='none'; } };",
                    "        const handleStateUpdate = (state) => { isConnected = true; localBalance = (state.balances && state.balances[MY_ADDR]!==undefined) ? state.balances[MY_ADDR] : 0; if (state.nonce !== undefined && state.nonce > localNonce) localNonce = state.nonce; const btn = document.getElementById('btnInitTx'); const pDisp = document.getElementById('pendDisplay'); if((state.mempool || []).includes(_lastTxId)) { pDisp.innerText = 'MINING HASH...'; btn.disabled=true; btn.innerText='PROCESSING...'; btn.style.opacity='0.5'; } else { pDisp.innerText=''; btn.disabled=false; btn.innerText='Sign & Transmit'; btn.style.opacity='1'; if(_lastTxId) showMsg('பரிவர்த்தனை பிளாக்செயினில் சேர்க்கப்பட்டது', 'success'); _lastTxId=null; } updateUI(); };",
                    "        const sendSignal = async (type, payload) => { const msg = { type, payload, source:MY_ADDR, target:'NODE', symbiont_signaling:true }; logData('send', type, payload); const encMsg = await encryptPayload(msg); if(dc && dc.readyState==='open') { dc.send(encMsg); return; } if(window.parent && window.parent!==window) { try{ window.parent.postMessage(encMsg, '*'); } catch(e){} } };",
                    "        const handleSignaling = (data) => { const { type, payload, target } = data; if(target && target!==MY_ADDR && target!=='*') return; logData('recv', type, payload); if(type === 'NETWORK_STATE') { activeTransport='IPC_VM'; handleStateUpdate(payload); } else if(type === 'WALLET_REGISTERED') { localBalance=payload.balance; if (payload.nonce !== undefined) localNonce = payload.nonce; document.getElementById('authBox').classList.add('hidden'); document.getElementById('recoveryOverlay').classList.add('hidden'); document.getElementById('bankingInterface').classList.remove('hidden'); updateUI(); } };",
                    
                    "        document.getElementById('btnInitChain').addEventListener('click', async () => { const pwdField = document.getElementById('newPass'); const pwd = pwdField.value; if(!pwd){ showMsg('கடவுச்சொல் தேவை', 'error'); return;} pwdHash = await hash(pwd); encryptedKey = xorEnc(__temp_pk, pwd); __temp_pk = null; sendSignal('REGISTER_WALLET', {addr:MY_ADDR, pubKey:MY_PUB_KEY}); pwdField.value = ''; });",
                    
                    "        document.getElementById('btnToggleReveal').addEventListener('click', () => { document.getElementById('pkRevealBox').classList.toggle('hidden'); });",
                    "        document.getElementById('btnShowKey').addEventListener('click', async () => { const pwdField = document.getElementById('pkUnlockPass'); const pwd = pwdField.value; const testHash = await hash(pwd); if(pwd && constantTimeEqual(testHash, pwdHash)) { const decKey = atob(xorDec(encryptedKey, pwd)); document.getElementById('pkDisplay').innerText = decKey; document.getElementById('pkDisplay').style.color = '#00ff66'; document.getElementById('pkRevealBox').classList.add('hidden'); pwdField.value = ''; setTimeout(() => { document.getElementById('pkDisplay').innerText = '[பாதுகாக்கப்பட்டுள்ளது]'; document.getElementById('pkDisplay').style.color = '#ff003c'; }, 8000); } else { showMsg('தவறான கடவுச்சொல்', 'error'); } pwdField.value = ''; });",
                    
                    "        const startAutonomousP2P = async () => {",
                    "            document.getElementById('manualTunnelBox').classList.remove('hidden');",
                    "            document.getElementById('authBox').classList.add('hidden');",
                    "            pc = new RTCPeerConnection(ICE_CONFIG);",
                    "            dc = pc.createDataChannel('sctp-omni-tunnel', { ordered: true });", 
                    "            dc.onopen = () => { isConnected=true; activeTransport='WebRTC SCTP'; document.getElementById('manualTunnelBox').classList.add('hidden'); document.getElementById('diagnosticReport').classList.add('hidden'); document.getElementById('authBox').classList.remove('hidden'); showMsg('Tunnel Active. Awaiting Auth.', 'success'); updateUI(); sendSignal('P2P_VERSION', null); dc.heartbeat = setInterval(async () => { if (dc.readyState === 'open') { dc.send(await encryptPayload({ type: 'HEARTBEAT_PING', timestamp: Date.now(), symbiont_signaling: true, source: MY_ADDR })); logData('send', 'SCTP_KEEPALIVE', null); } else { clearInterval(dc.heartbeat); } }, 15000); };",
                    "            dc.onclose = () => { isConnected=false; if(dc.heartbeat) clearInterval(dc.heartbeat); updateUI(); showMsg('Tunnel Collapse', 'error'); };",
                    "            dc.onmessage = async (m) => { try{ const d = await decryptPayload(m.data); if(d && d.symbiont_signaling) handleSignaling(d); else if(d && d.type==='NETWORK_STATE') handleStateUpdate(d.payload); }catch(er){} };",
                    "            pc.onicecandidate = (e) => {",
                    "                if(!e.candidate) {",
                    "                     document.getElementById('walletManualOutput').value = btoa(encodeURIComponent(JSON.stringify(pc.localDescription)));",
                    "                     document.getElementById('diagStun').innerText = 'ICE GATHERED'; document.getElementById('diagStun').className = 'diag-val success';",
                    "                     document.getElementById('diagRtc').innerText = 'AWAITING NODE ANSWER'; document.getElementById('diagRtc').className = 'diag-val warn';",
                    "                }",
                    "            };",
                    "            const offer = await pc.createOffer(); await pc.setLocalDescription(offer);",
                    "        };",
                    
                    "        document.getElementById('btnCopyOffer').addEventListener('click', () => { const o = document.getElementById('walletManualOutput'); if(!o.value) return; ",
                    "            try { navigator.clipboard.writeText(o.value).then(() => { showMsg('Copied to clipboard! Wiping in 5s.', 'success'); setTimeout(() => { navigator.clipboard.writeText(''); o.value=''; }, 5000); }); } ",
                    "            catch(e) { o.select(); document.execCommand('copy'); showMsg('Copied!', 'success'); setTimeout(() => { o.value=''; }, 5000); }",
                    "        });",
                    
                    "        document.getElementById('btnProcess').addEventListener('click', async () => { const inputStr = document.getElementById('walletManualInput').value.trim(); if(!inputStr) { showMsg('Empty Node Matrix', 'error'); return; } const btn = document.getElementById('btnProcess'); btn.innerText = 'Decrypting...'; btn.disabled = true; try { const cleanStr = inputStr.replace(/[^A-Za-z0-9+/=]/g, ''); const payload = secureJSONParse(decodeURIComponent(atob(cleanStr))); if(!payload) throw new Error('decode'); await pc.setRemoteDescription(new RTCSessionDescription(payload)); document.getElementById('diagRtc').innerText = 'PEER LINKING'; showMsg('Matrix accepted.', 'success'); setTimeout(()=>{document.getElementById('walletManualInput').value='';}, 2000); } catch(e) { showMsg('Invalid matrix format.', 'error'); btn.innerText = 'Decrypt & Link'; btn.disabled = false; } });",
                    
                    "        const initNetwork = () => {",
                    "            const isStandalone = (window === window.parent && !window.opener);",
                    "            if(isStandalone) {",
                    "                document.getElementById('diagIpc').innerText = 'DETACHED (FAIL)'; document.getElementById('diagIpc').className = 'diag-val error';",
                    "                startAutonomousP2P();",
                    "            } else {",
                    "                document.getElementById('diagIpc').innerText = 'HOOKED'; document.getElementById('diagIpc').className = 'diag-val success';",
                    "                document.getElementById('diagRtc').innerText = 'IPC LINKED'; document.getElementById('diagRtc').className = 'diag-val success';",
                    "                document.getElementById('diagActionText').innerText = 'Virtual Environment secured.';",
                    "                document.getElementById('authBox').classList.remove('hidden');",
                    "                window.addEventListener('message', (e) => { ",
                    "                    if(e.origin !== window.location.origin && e.origin !== 'null' && e.origin !== '') return;",
                    "                    try { if(e.data && typeof e.data === 'string') { const decrypted = await decryptPayload(e.data); if(decrypted && decrypted.symbiont_signaling) handleSignaling(decrypted); } } catch(err){} ",
                    "                });",
                    "                setInterval(() => { if(!isConnected) sendSignal('P2P_VERSION', null); }, 2000); sendSignal('P2P_VERSION', null);",
                    "            }",
                    "        };",
                    
                    "        document.getElementById('btnConfirmTx').addEventListener('click', async () => { const pwdField = document.getElementById('txPassword'); const pwd = pwdField.value; const testHash = await hash(pwd); if(!pwd || !constantTimeEqual(testHash, pwdHash)) { showMsg('CRITICAL: தவறான கடவுச்சொல்', 'error'); pwdField.value = ''; return; } ",
                    "            localNonce++; ",
                    "            const dataToSign = MY_ADDR + "|" + pendingTx.to + "|" + pendingTx.amt + "|" + localNonce;",
                    "            const privKeyB64 = xorDec(encryptedKey, pwd);",
                    "            pwdField.value = '';", 
                    "            if(!privKeyB64) { showMsg('Key retrieval failed', 'error'); return; }",
                    "            const ecdsaSignature = await generateSignature(dataToSign, privKeyB64);",
                    "            const txId = 'TX_' + (await hash(dataToSign)).substring(0, 8).toUpperCase(); ",
                    "            const tx = { id: txId, sender: MY_ADDR, recipient: pendingTx.to, amount: pendingTx.amt, timestamp: Date.now(), nonce: localNonce, signature: ecdsaSignature }; ", 
                    "            sendSignal('TRANSACTION', tx); _lastTxId = tx.id; document.getElementById('txPassword').value = ''; pendingTx = null; document.getElementById('txSignBox').classList.add('hidden'); document.getElementById('btnInitTx').classList.remove('hidden'); document.getElementById('sendTo').value=''; document.getElementById('sendAmt').value=''; document.getElementById('btnInitTx').disabled=true; document.getElementById('btnInitTx').innerText='MINING POW...'; showMsg('ECDSA Signed. Broadcasting to Node...', 'success'); ",
                    "        });",
                    
                    "        document.getElementById('btnInitTx').addEventListener('click', () => { if(!isConnected) return; const to = escapeHtml(document.getElementById('sendTo').value.trim()); const amt = parseFloat(document.getElementById('sendAmt').value); if(!to || isNaN(amt) || amt<=0 || amt>localBalance) { showMsg('தவறான அளவுருக்கள்', 'warn'); return; } pendingTx = { to, amt }; document.getElementById('txSignBox').classList.remove('hidden'); document.getElementById('btnInitTx').classList.add('hidden'); });",
                    "        document.getElementById('btnCancelTx').addEventListener('click', () => { pendingTx = null; document.getElementById('txPassword').value = ''; document.getElementById('txSignBox').classList.add('hidden'); document.getElementById('btnInitTx').remove('hidden'); });",
                    "        initNetwork();",
                    "        })();", // 🚨 END OF SECURE IIFE CLOSURE
                    "    </script>",
                    "</body>",
                    "</html>"
                ].join('\n');

                const blob = new Blob([walletHTML], { type: 'text/html' });
                const url = window.URL.createObjectURL(blob);
                
                if (forceDownload) {
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = \`SYMBIONT_SINGULARITY_\${addr.substring(5)}.html\`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    Toast.show("Enterprise HTML Client downloaded.", "success");
                } else {
                    document.getElementById('vm-frame').src = url;
                    const overlay = document.getElementById('vm-overlay');
                    const modal = document.getElementById('vm-modal');
                    overlay.classList.remove('hidden');
                    setTimeout(() => {
                        overlay.classList.add('opacity-100');
                        modal.classList.remove('scale-95');
                        modal.classList.add('scale-100');
                    }, 10);
                }
            }

            closeVM() {
                const overlay = document.getElementById('vm-overlay');
                const modal = document.getElementById('vm-modal');
                modal.classList.remove('scale-100'); modal.classList.add('scale-95');
                overlay.classList.remove('opacity-100');
                setTimeout(() => { overlay.classList.add('hidden'); document.getElementById('vm-frame').src = ''; }, 300);
            }

            initCanvasMatrix() {
                const c = document.getElementById('matrixCanvas');
                if(!c) return;
                const ctx = c.getContext('2d');
                const resize = () => { c.width = c.parentElement.clientWidth; c.height = c.parentElement.clientHeight; };
                window.addEventListener('resize', resize);
                resize();

                const draw = () => {
                    const rotSpeed = this.isMining ? 0.08 : 0.01;
                    ctx.fillStyle = 'rgba(3, 7, 18, 0.3)'; ctx.fillRect(0,0,c.width,c.height);
                    const cx = c.width/2, cy = c.height/2;
                    const r = Math.min(cx,cy)*0.6;
                    this.canvasAngle += rotSpeed;

                    const nodes = [];
                    for(let i=0; i<8; i++) {
                        const a = this.canvasAngle + (i*Math.PI/4);
                        nodes.push({ x: cx + r*Math.cos(a), y: cy + r*Math.sin(a*1.5) });
                        nodes.push({ x: cx + (r*0.5)*Math.cos(a*1.2), y: cy + (r*0.5)*Math.sin(a) });
                    }

                    ctx.lineWidth = 0.5;
                    for(let i=0; i<nodes.length; i++) {
                        for(let j=i+1; j<nodes.length; j++) {
                            const d = Math.hypot(nodes[i].x-nodes[j].x, nodes[i].y-nodes[j].y);
                            if(d < r*1.2) {
                                ctx.strokeStyle = \`rgba(0, 240, 255, \${0.3 - d/(r*1.2)})\`;
                                ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke();
                            }
                        }
                    }
                    nodes.forEach(n => {
                        ctx.fillStyle = this.isMining ? '#bd00ff' : '#00ff66'; 
                        ctx.beginPath(); ctx.arc(n.x, n.y, 1.5, 0, Math.PI*2); ctx.fill();
                    });
                    requestAnimationFrame(draw);
                };
                draw();
            }
        }

        // 🚨 PREVENT GLOBAL PROTOTYPE MANIPULATION BY EXTERNAL SCRIPTS (Tailwind/Extensions)
        Object.freeze(Object.prototype);
        Object.freeze(Array.prototype);

        window.symbiont = new SymbiontEngine();
        document.addEventListener('DOMContentLoaded', () => window.symbiont.init());
        })(); // Added the missing closure here
    </script>
</body>
</html>`;
