import { useSyncExternalStore } from 'react';
import { store } from '../engine/store';
import { utils } from '../engine/utils';

export function CenterPanel() {
  const state = useSyncExternalStore(store.subscribe, store.getState);

  return (
    <section className="lg:col-span-6 flex flex-col gap-4 h-[calc(100vh-100px)] min-h-[700px]">
      <div className="glass-panel rounded-xl flex flex-col flex-1 overflow-hidden border-quantum/20">
        <div className="bg-black/40 border-b border-panel p-4 flex justify-between items-center">
          <div>
            <h2 className="text-sm font-bold text-quantum uppercase tracking-widest text-glow-quantum">ஒருமித்த இயந்திரம் (Consensus Engine)</h2>
            <div className="text-[10px] text-slate-400 mt-1">REAL ASYMMETRIC POW // CONSTANT-TIME CRYPTO // ECDSA</div>
          </div>
          <div className="status-badge border-quantum/30 bg-quantum/10 text-quantum shadow-[0_0_10px_rgba(0,240,255,0.2)]">
            PoW Engine Ready
          </div>
        </div>

        <div className="flex-1 grid grid-rows-2 gap-0">
          <div className="border-b border-panel p-4 flex flex-col">
            <div className="text-[11px] font-bold text-slate-300 uppercase tracking-widest mb-3 flex justify-between">
              <span>மெம்பூல் (நிலுவையில் உள்ளது)</span>
              <span className="text-kyber font-bold">{state.mempool.length} நிலுவையில்</span>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2 pr-2">
              {state.mempool.length === 0 ? (
                <div className="text-center text-slate-600 text-xs mt-10 italic">WebRTC தரவுகளுக்காகக் காத்திருக்கிறது...</div>
              ) : (
                state.mempool.map(tx => (
                  <div key={tx.id} className={`bg-black/40 border border-kyber/40 p-3 rounded relative overflow-hidden ${state.isMining ? 'mining-animation' : ''}`}>
                    <div className="relative z-10 flex justify-between items-center text-[10px] mb-1">
                        <span className="text-kyber font-bold uppercase">MINING HASH...</span>
                        <span className="text-slate-500">N: {tx.nonce}</span>
                    </div>
                    <div className="relative z-10 text-xs text-slate-300 font-bold">
                        {utils.escape(tx.sender).substring(0,8)}... &rarr; {utils.escape(tx.recipient).substring(0,8)}...
                        <br/><span className="text-matrix mt-1 block">{tx.amount.toString()} SYMX</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="p-4 flex flex-col bg-void/50">
            <div className="text-[11px] font-bold text-slate-300 uppercase tracking-widest mb-3 flex justify-between">
              <span>மாற்ற முடியாத லெட்ஜர் (Immutable Ledger)</span>
              <span className="text-matrix font-bold">தொகுதிகள் (BLOCKS): {state.ledger.length}</span>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2 pr-2">
              {[...state.ledger].reverse().slice(0, 50).map(b => (
                <div key={b.index} className="bg-black/30 border border-slate-800 p-2.5 rounded text-[10px] hover:border-quantum/50 transition">
                  <div className="flex justify-between text-quantum mb-1">
                      <span className="font-bold">BLOCK #{b.index}</span>
                      <span className="text-[9px] text-matrix font-bold">{b.hash.substring(0,16)}...</span>
                  </div>
                  <div className="text-[8px] text-slate-600 mb-1">PoW Nonce: {b.nonce}</div>
                  <div className="text-slate-300">{utils.escape(b.type)}: {utils.escape(b.data)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
