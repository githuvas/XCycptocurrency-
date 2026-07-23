import { useSyncExternalStore } from 'react';
import { store } from '../engine/store';
import { engine } from '../engine/engine';
import { utils } from '../engine/utils';

export function RightPanel() {
  const state = useSyncExternalStore(store.subscribe, store.getState);

  const activeBalances = Object.entries(state.balances).filter(([k,v]) => (v as number) > 0);

  return (
    <section className="lg:col-span-3 flex flex-col gap-4">
      {/* Economy */}
      <div className="glass-panel rounded-xl p-4 flex flex-col relative border-kyber/20">
        <h2 className="text-xs font-bold uppercase tracking-wider text-kyber mb-3 border-b border-kyber/30 pb-2 flex justify-between items-center">
          <span>பொருளாதாரம்</span>
          <span className="status-badge border-kyber/20 bg-kyber/10 text-kyber">லைவ் UTXO</span>
        </h2>
        
        <div className="grid grid-cols-1 gap-2 text-[10px] mb-3">
          <div className="bg-black/40 p-2 rounded border border-panel flex justify-between items-center">
            <span className="text-slate-500">அதிகபட்ச விநியோகம்</span>
            <span className="text-white font-bold tabular-nums">8,000,000,000</span>
          </div>
          <div className="bg-black/40 p-2 rounded border border-panel flex justify-between items-center">
            <span className="text-slate-500">ஆரம்ப ஒதுக்கீடு</span>
            <span className="text-kyber font-bold tabular-nums">800,000,000</span>
          </div>
        </div>
        
        <div className="text-[10px] text-slate-500 mb-1 mt-2 uppercase tracking-widest flex justify-between">
          <span>UTXO தரவுத்தளம்</span>
          <span className="text-matrix">ஒத்திசைக்கப்பட்டது</span>
        </div>
        <div className="flex-1 overflow-y-auto bg-black/50 border border-panel rounded-lg p-2 text-[10px] font-mono h-40 space-y-1.5">
          {activeBalances.length === 0 ? (
            <div className="text-center text-slate-600 mt-5 italic text-xs">செயலில் உள்ள UTXO-க்கள் இல்லை.</div>
          ) : (
            activeBalances.map(([addr, bal]) => (
              <div key={addr} className="flex flex-col bg-black/40 border border-panel p-2 rounded gap-1">
                <div className="flex justify-between items-center">
                    <span className="text-slate-400 select-all">{utils.escape(addr)}</span>
                    <span className="text-matrix font-bold">{bal.toLocaleString()}</span>
                </div>
                {state.stakedBalances[addr] > 0 && (
                   <div className="flex justify-between items-center bg-kyber/10 px-1 py-0.5 rounded border border-kyber/20">
                     <span className="text-kyber/80 text-[8px]">ஸ்டேக்டு (STAKED)</span>
                     <span className="text-kyber font-bold text-[9px]">{state.stakedBalances[addr].toLocaleString()}</span>
                   </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Extractor */}
      <div className={`glass-panel rounded-xl p-5 shadow-[0_0_30px_rgba(189,0,255,0.1)] relative overflow-hidden flex-1 flex flex-col justify-center text-center transition-all duration-500 ${state.isGenesisExtracted ? 'border-quantum/40 shadow-[0_0_20px_rgba(0,240,255,0.1)]' : 'border-kyber/40'}`}>
        <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-kyber/10 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="mb-5 relative z-10">
          <div className="inline-flex h-12 w-12 rounded-full bg-kyber/10 border border-kyber/50 items-center justify-center mb-3">
            <span className="text-kyber text-xl">⚡</span>
          </div>
          <h2 className="text-sm font-black uppercase text-kyber tracking-widest mb-1">கிளையண்டை உருவாக்கு</h2>
          
          <div>
            {!state.isGenesisExtracted ? (
              <>
                <div className="text-[10px] text-quantum font-bold mb-2 p-1 bg-quantum/10 border border-quantum/20 rounded inline-block animate-pulse">
                  10% ஆரம்ப ஒதுக்கீட்டிற்குக் காத்திருக்கிறது
                </div>
                <p className="text-[9px] text-slate-400 leading-relaxed px-1">
                  முழுமையான P2P மற்றும் ECDSA பாதுகாப்புடன் இயங்குகிறது. லெட்ஜர் ஒத்திசைவு வசதி சேர்க்கப்பட்டுள்ளது.
                </p>
              </>
            ) : (
              <>
                <div className="text-[10px] text-slate-500 font-bold mb-2 p-1 bg-slate-800 border border-slate-700 rounded inline-block">
                  STANDARD CLIENT
                </div>
                <p className="text-[9px] text-slate-400 leading-relaxed px-1">
                  முழுமையான P2P மற்றும் ECDSA பாதுகாப்புடன் இயங்குகிறது. வாலட் ரெக்கவரி வசதி சேர்க்கப்பட்டுள்ளது.
                </p>
              </>
            )}
          </div>
        </div>
        
        <div className="flex flex-col gap-2 z-10 w-full">
          <button 
            onClick={() => engine.extractBankingWallet(false)}
            className={`w-full relative group overflow-hidden bg-black/50 border-2 rounded-lg p-3.5 transition-all ${state.isGenesisExtracted ? 'border-quantum hover:bg-quantum/20' : 'border-kyber hover:bg-kyber/20'}`}
          >
            <span className={`relative text-[10px] font-bold uppercase tracking-widest ${state.isGenesisExtracted ? 'text-quantum' : 'text-kyber'}`}>
              [❖] IPC என்கிளேவில் தொடங்கு
            </span>
          </button>

          <div className="border-t border-matrix/30 pt-3 mt-1">
            <div className="text-[8px] text-matrix/70 mb-2 font-mono uppercase tracking-widest leading-tight">
              &gt; Complete Miniature Version Node Engine <br/>
              &gt; High-Level JS HTML Web Browser Single File <br/>
              &gt; Robust Error Free Architecture
            </div>
            <button
              onClick={() => engine.extractLiteNode()}
              className="w-full relative group overflow-hidden bg-void border border-matrix rounded-lg p-3 transition-all hover:bg-matrix/10 hover:border-matrix shadow-[0_0_10px_rgba(0,255,102,0.1)] hover:shadow-[0_0_20px_rgba(0,255,102,0.3)]"
            >
              <div className="absolute inset-0 bg-matrix/5 translate-y-[100%] group-hover:translate-y-0 transition-transform duration-300"></div>
              <span className="relative text-matrix text-[10px] font-bold uppercase tracking-[0.15em] text-glow-matrix flex flex-col items-center gap-1">
                <span>[↘] DOWNLOAD ENCLAVE NODE</span>
                <span className="text-[7px] text-matrix/60">ELITE SECURE SINGLE-FILE CLIENT</span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
