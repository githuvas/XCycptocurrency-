import { useSyncExternalStore, useState, useEffect, useRef } from 'react';
import { store } from '../engine/store';
import { engine } from '../engine/engine';
import { utils } from '../engine/utils';

export function LeftPanel() {
  const state = useSyncExternalStore(store.subscribe, store.getState);
  
  const [manualBoxOpen, setManualBoxOpen] = useState(false);
  const [nodeInput, setNodeInput] = useState('');
  const [nodeOutput, setNodeOutput] = useState('');
  const [processing, setProcessing] = useState(false);
  const [isAnswerMode, setIsAnswerMode] = useState(false);

  const logsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logsRef.current) {
      logsRef.current.scrollTop = logsRef.current.scrollHeight;
    }
  }, [state.securityLogs]);

  const handleProcessOffer = async () => {
    if(!nodeInput.trim()) return;
    setProcessing(true);
    try {
      setNodeOutput("PUNCHING NAT & ALLOCATING RELAY...");
      const answer = await engine.processManualWalletOffer(nodeInput.trim());
      setNodeOutput(answer);
      setNodeInput('');
    } catch (e: any) {
      setNodeOutput("CRYPTOGRAPHIC_FAULT: " + e.message);
    }
    setProcessing(false);
  };

  const handleGenerateOffer = async () => {
    setProcessing(true);
    try {
      const offer = await engine.generateGlobalNodeOffer();
      setNodeOutput(offer);
      setNodeInput('');
      setIsAnswerMode(true);
    } catch (e: any) {
      setNodeOutput("FAULT: " + e.message);
    }
    setProcessing(false);
  };

  const handleProcessAnswer = async () => {
    if(!nodeInput.trim()) return;
    setProcessing(true);
    try {
      await engine.processGlobalNodeAnswer(nodeInput.trim());
      setNodeInput('');
      setIsAnswerMode(false);
    } catch (e) {
      // toast handles error
    }
    setProcessing(false);
  };

  const handleCopy = () => {
    if(!nodeOutput || nodeOutput.includes('FAULT') || nodeOutput.includes('PUNCHING')) return;
    navigator.clipboard.writeText(nodeOutput).then(() => {
      engine.showToast("Connection Matrix copied. Will wipe in 5s.", "success");
      setTimeout(() => setNodeOutput(''), 5000);
    });
  };

  return (
    <section className="lg:col-span-3 flex flex-col gap-4">
      {/* Crypto Tunnels */}
      <div className="glass-panel rounded-xl p-4 flex flex-col relative overflow-hidden">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-4 border-b border-matrix/30 pb-2 flex justify-between items-center">
          <span>கிரிப்டோகிராஃபிக் டன்னல்கள்</span>
          <span className="status-badge border-matrix/40 bg-matrix/10 text-matrix animate-pulse">NAT இணைக்கப்பட்டது</span>
        </h2>
        
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-black/60 border border-matrix/20 p-3 rounded-lg text-center">
            <div className="text-[9px] text-slate-500 mb-1">பியர் வரம்பு (MAX: 10)</div>
            <div className="text-3xl font-black text-matrix tabular-nums">{state.activeWallets.length + state.activeNodes.length + 1}</div>
          </div>
          <div className="bg-black/60 border border-quantum/20 p-3 rounded-lg text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-quantum/5 animate-pulse"></div>
            <div className="text-[9px] text-slate-500 mb-1 relative z-10">செயலில் உள்ள இணைப்புகள்</div>
            <div className="text-3xl font-black text-quantum tabular-nums relative z-10">{state.activeWallets.length + state.activeNodes.length}</div>
          </div>
        </div>

        <div className="text-[10px] text-slate-400 mb-1">DNS IP LEDGER (TLS TUNNEL):</div>
        <div className="flex-1 overflow-y-auto bg-black/50 border border-panel rounded p-2 text-[9px] font-mono h-24 space-y-1">
          {state.activeWallets.length === 0 && state.activeNodes.length === 0 && (
             <div className="text-slate-600 italic">TLS TCP Tunnel வழியே காத்திருக்கிறது...</div>
          )}
          {state.activeWallets.map(w => (
            <div key={w} className="flex justify-between items-center bg-quantum/10 border border-quantum/30 p-1.5 rounded mb-1">
              <span className="text-quantum font-bold uppercase">{utils.escape(w).substring(0,12)}...</span>
              <span className="status-badge border-matrix/40 bg-matrix/20 text-matrix px-1">CLIENT</span>
            </div>
          ))}
          {state.activeNodes.map(n => (
            <div key={n} className="flex justify-between items-center bg-kyber/10 border border-kyber/30 p-1.5 rounded mb-1">
              <span className="text-kyber font-bold uppercase">{utils.escape(n).substring(0,12)}...</span>
              <span className="status-badge border-kyber/40 bg-kyber/20 text-kyber px-1">GLOBAL NODE</span>
            </div>
          ))}
        </div>
        
        <div className="mt-4 pt-3 border-t border-redteam/30">
          <button onClick={() => setManualBoxOpen(!manualBoxOpen)} className="w-full text-left text-[9px] text-redteam hover:text-white transition font-bold tracking-widest flex justify-between items-center group">
            <span className="group-hover:text-glow-matrix">&gt; பிரிக்கப்பட்ட கிளையண்டை இணை</span>
            <span className="text-redteam bg-redteam/10 px-1 rounded border border-redteam/30">[+]</span>
          </button>
          
          {manualBoxOpen && (
            <div className="mt-3 space-y-2">
              <div className="text-[8px] text-slate-500 uppercase tracking-widest">
                {isAnswerMode ? '1. Remote SDP பதிலை ஒட்டவும்:' : '1. Client / Remote Node SDP சலுகையை ஒட்டவும்:'}
              </div>
              <textarea 
                value={nodeInput} onChange={e => setNodeInput(e.target.value)}
                placeholder="SDP Base64-ஐ ஒட்டவும்..." spellCheck="false" 
                className="w-full h-16 bg-black/80 border border-redteam/40 text-redteam text-[9px] p-1.5 rounded resize-none focus:outline-none focus:border-redteam"
              />
              
              {!isAnswerMode && (
                <div className="flex gap-2">
                  <button onClick={handleProcessOffer} disabled={processing} className="flex-1 bg-redteam/10 border border-redteam text-redteam text-[9px] font-bold py-1.5 rounded hover:bg-redteam hover:text-white transition uppercase tracking-widest shadow-[0_0_10px_rgba(255,0,60,0.2)]">
                    இணைப்பை உருவாக்கு
                  </button>
                  <button onClick={handleGenerateOffer} disabled={processing} className="flex-1 bg-quantum/10 border border-quantum text-quantum text-[9px] font-bold py-1.5 rounded hover:bg-quantum hover:text-black transition uppercase tracking-widest">
                    Global Node Offer உருவாக்கு
                  </button>
                </div>
              )}
              {isAnswerMode && (
                <button onClick={handleProcessAnswer} disabled={processing} className="w-full bg-kyber/10 border border-kyber text-kyber text-[9px] font-bold py-1.5 rounded hover:bg-kyber hover:text-white transition uppercase tracking-widest">
                  Answer ஐச் சமர்ப்பி
                </button>
              )}
              
              <div className="text-[8px] text-slate-500 uppercase tracking-widest mt-2">2. வெளியீடு:</div>
              <textarea 
                value={nodeOutput} readOnly
                placeholder="பதிலுக்காகக் காத்திருக்கிறது..." spellCheck="false" 
                className="w-full h-16 bg-black/80 border border-matrix/40 text-matrix text-[9px] p-1.5 rounded resize-none focus:outline-none"
              />
              <button onClick={handleCopy} className="w-full bg-matrix/10 border border-matrix text-matrix text-[9px] font-bold py-1.5 rounded hover:bg-matrix hover:text-black transition uppercase tracking-widest">நகலெடு</button>
            </div>
          )}
        </div>
      </div>

      {/* Tensor Mesh Rendering */}
      <div className="glass-panel rounded-xl p-3 flex-1 flex flex-col min-h-[250px]">
        <div className="text-[10px] text-slate-400 uppercase px-1 pb-2 flex justify-between border-b border-panel mb-2">
          <span>டென்சர் மெஷ் ரெண்டரிங்</span>
          <span className={state.isMining ? "text-kyber font-bold animate-pulse" : "text-quantum font-bold"}>
            {state.isMining ? `ஸ்டேக்கிங் (POS STAKING) [70% Req]` : 'காத்திருக்கிறது (IDLE)'}
          </span>
        </div>
        <div className="flex-1 bg-black/80 border border-panel rounded-lg relative overflow-hidden flex items-center justify-center">
          <TensorCanvas isMining={state.isMining} />
        </div>
        {state.isMining && state.miningHash && (
           <div className="text-[8px] text-kyber font-mono text-center mt-1">{state.miningHash}</div>
        )}

      </div>
      
      {/* AI Firewall */}
      <div className="glass-panel rounded-xl p-4 flex flex-col relative">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 border-b border-blueteam/30 pb-2 flex justify-between items-center">
          <span>AI ஃபயர்வால் (Heuristics)</span>
          <span className={state.securityScore < 60 ? "status-badge border-redteam/30 bg-redteam/10 text-redteam animate-pulse" : "status-badge border-quantum/30 bg-quantum/10 text-quantum"}>
            {state.securityScore < 60 ? 'தற்காப்பு நிலையில்' : 'பாதுகாக்கப்பட்டது'}
          </span>
        </h2>
        <div className="space-y-3">
          <div className="flex justify-between text-[9px] text-slate-500">
            <span>ஊடுருவல் முயற்சிகள்</span>
            <span>தானியங்கி பாதுகாப்பு</span>
          </div>
          <div className="w-full bg-black/80 h-2 rounded-full overflow-hidden flex shadow-inner">
            <div className="bg-redteam h-full transition-all duration-300" style={{ width: `${100 - state.securityScore}%` }}></div>
            <div className="bg-blueteam h-full transition-all duration-300" style={{ width: `${state.securityScore}%` }}></div>
          </div>
          <div ref={logsRef} className="bg-black/50 border border-panel rounded p-2 text-[9px] font-mono text-slate-400 space-y-1 h-20 overflow-y-auto flex flex-col justify-start">
            {state.securityLogs.map(log => (
              <div key={log.id} className={log.type === 'redteam' ? 'text-redteam' : log.type === 'blueteam' ? 'text-blueteam' : 'text-matrix'}>
                {log.msg}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function TensorCanvas({ isMining }: { isMining: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const angleRef = useRef(0);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const resize = () => {
      if(canvas.parentElement) {
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;
      }
    };
    window.addEventListener('resize', resize);
    resize();

    const draw = () => {
      const rotSpeed = isMining ? 0.08 : 0.01;
      ctx.fillStyle = 'rgba(3, 7, 18, 0.3)'; 
      ctx.fillRect(0,0,canvas.width,canvas.height);
      const cx = canvas.width/2, cy = canvas.height/2;
      const r = Math.min(cx,cy)*0.6;
      angleRef.current += rotSpeed;

      const nodes = [];
      for(let i=0; i<8; i++) {
        const a = angleRef.current + (i*Math.PI/4);
        nodes.push({ x: cx + r*Math.cos(a), y: cy + r*Math.sin(a*1.5) });
        nodes.push({ x: cx + (r*0.5)*Math.cos(a*1.2), y: cy + (r*0.5)*Math.sin(a) });
      }

      ctx.lineWidth = 0.5;
      for(let i=0; i<nodes.length; i++) {
        for(let j=i+1; j<nodes.length; j++) {
          const d = Math.hypot(nodes[i].x-nodes[j].x, nodes[i].y-nodes[j].y);
          if(d < r*1.2) {
            ctx.strokeStyle = `rgba(0, 240, 255, ${0.3 - d/(r*1.2)})`;
            ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke();
          }
        }
      }
      nodes.forEach(n => {
        ctx.fillStyle = isMining ? '#bd00ff' : '#00ff66'; 
        ctx.beginPath(); ctx.arc(n.x, n.y, 1.5, 0, Math.PI*2); ctx.fill();
      });
      frameRef.current = requestAnimationFrame(draw);
    };
    
    draw();
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(frameRef.current);
    };
  }, [isMining]);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
}
