import { useSyncExternalStore, useEffect } from 'react';
import { store } from './engine/store';
import { LeftPanel } from './components/LeftPanel';
import { CenterPanel } from './components/CenterPanel';
import { RightPanel } from './components/RightPanel';
import './engine/engine'; // Ensure engine is initialized

export default function App() {
  const state = useSyncExternalStore(store.subscribe, store.getState);

  return (
    <div className="font-mono min-h-screen flex flex-col antialiased bg-void text-slate-200 overflow-x-hidden">
      <Toast toast={state.toastMessage} />
      <VmOverlay vmUrl={state.vmUrl} />

      <header className="border-b border-quantum/30 bg-abyss/90 backdrop-blur-xl z-50 sticky top-0 px-4 py-3 flex flex-wrap gap-4 justify-between items-center shadow-[0_4px_30px_rgba(0,240,255,0.08)]">
        <div className="flex items-center gap-4">
          <div className="relative flex h-4 w-4 items-center justify-center">
            <span className="absolute inline-flex h-full w-full rounded-full bg-quantum opacity-40 animate-ping"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-quantum shadow-[0_0_10px_#00f0ff]"></span>
          </div>
          <div>
            <h1 className="text-xl font-black tracking-[0.2em] text-white text-glow-quantum">
              சிம்பியாண்ட்<span className="text-matrix">.X</span> 
              <span className="text-[10px] text-redteam ml-2 border border-redteam px-1 rounded">OMNI-MESH</span>
            </h1>
            <div className="text-[10px] text-quantum font-bold tracking-widest uppercase">GLOBAL NODE SYNCHRONIZATION</div>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-void/80 p-2 rounded border border-panel flex items-center gap-3 text-[10px]">
            <div className="flex flex-col pr-3 border-r border-panel/50">
              <span className="text-slate-500 uppercase">NAT டிராவர்சல்</span>
              <span className="text-matrix font-bold">TURN ONLY (IP SHIELD)</span>
            </div>
            <div className="flex flex-col pr-3 border-r border-panel/50">
              <span className="text-slate-500 uppercase">கிரிப்டோ அடையாளம்</span>
              <span className="text-kyber font-bold select-all">{state.nodeId}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 max-w-[2560px] mx-auto w-full">
        <LeftPanel />
        <CenterPanel />
        <RightPanel />
      </main>
    </div>
  );
}

function Toast({ toast }: { toast: any }) {
  if (!toast) return null;
  const c = toast.type === 'error' ? '#ff003c' : toast.type === 'success' ? '#00ff66' : toast.type === 'kyber' ? '#bd00ff' : toast.type === 'matrix' ? '#00ff66' : '#00f0ff';
  
  return (
    <div className="fixed top-5 right-5 z-[10000] flex flex-col gap-2 pointer-events-none">
      <div 
        key={toast.id}
        className="bg-black/95 border-l-4 p-3 rounded shadow-[0_4px_15px_rgba(0,0,0,0.5)] font-mono text-xs text-white max-w-[400px] break-all animate-[slideIn_0.3s_ease-out_forwards]"
        style={{ borderLeftColor: c }}
      >
        <span style={{ color: c, fontWeight: 'bold' }}>[SYS]</span> {toast.msg}
      </div>
    </div>
  );
}

function VmOverlay({ vmUrl }: { vmUrl: string | null }) {
  const closeVm = () => store.setState({ vmUrl: null });
  
  if (!vmUrl) return null;

  return (
    <div className="fixed inset-0 z-[100000] bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-panel border-2 border-matrix rounded-xl w-full max-w-[480px] h-[90vh] flex flex-col shadow-[0_0_60px_rgba(0,255,102,0.2)] overflow-hidden relative animate-[popIn_0.3s_ease-out_forwards]">
        <div className="bg-black border-b border-matrix/30 px-4 py-3 flex justify-between items-center shadow-md z-10 relative">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-matrix opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-matrix"></span>
            </span>
            <span className="text-slate-200 text-[10px] uppercase tracking-[0.2em] font-bold text-glow-matrix">என்கிளேவ் வி.எம் (STRICT CSP)</span>
          </div>
          <button onClick={closeVm} className="text-redteam hover:text-white transition text-[10px] font-bold px-3 py-1 rounded border border-redteam/40 hover:bg-redteam tracking-widest uppercase">
            நிறுத்து
          </button>
        </div>
        <div className="flex-1 w-full relative bg-void">
          <iframe id="vm-frame" src={vmUrl} className="w-full h-full border-none absolute inset-0" sandbox="allow-scripts allow-same-origin allow-downloads allow-popups"></iframe>
        </div>
      </div>
    </div>
  );
}
