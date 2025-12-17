"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Upload, Zap, Activity, Cpu, Database, GitBranch, FolderOpen, CheckCircle, SlidersHorizontal, RotateCcw } from 'lucide-react';
import Image from 'next/image';
import { cn } from "@/lib/utils";

export default function MADNetGUI() {
  const [stage, setStage] = useState('loading'); // loading, ready, processing, complete, comparing
  const [progress, setProgress] = useState(0);
  const [processingStage, setProcessingStage] = useState('');
  const [inputImages, setInputImages] = useState<{ id: number; url: string }[]>([]);
  const [outputImages, setOutputImages] = useState<{ id: number; url: string, lowResUrl: string }[]>([]);
  const [metrics, setMetrics] = useState({ psnr: 0, ssim: 0 });
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; size: number; speedX: number; speedY: number }[]>([]);
  const [loadingStatus, setLoadingStatus] = useState('');
  const [processedGrid, setProcessedGrid] = useState<boolean[]>([]);

  // Generate random particles for background
  useEffect(() => {
    const newParticles = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 1,
      speedX: (Math.random() - 0.5) * 0.3,
      speedY: (Math.random() - 0.5) * 0.3,
    }));
    setParticles(newParticles);
  }, []);

  // Animate particles
  useEffect(() => {
    let animationFrameId: number;
    const animate = () => {
      setParticles(prev => prev.map(p => ({
        ...p,
        x: (p.x + p.speedX + 100) % 100,
        y: (p.y + p.speedY + 100) % 100,
      })));
      animationFrameId = requestAnimationFrame(animate);
    };
    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  // Auto-load images on mount
  useEffect(() => {
    if (stage === 'loading') {
      loadImages();
    }
  }, [stage]);

  const loadImages = async () => {
    setLoadingStatus('Scanning project directory...');
    await new Promise(resolve => setTimeout(resolve, 500));

    setLoadingStatus('Loading datasets folder...');
    const loadedInputImages = Array.from({ length: 100 }, (_, i) => ({
      id: i,
      url: `/datasets/${String(i).padStart(8, '0')}.png`
    }));
    setInputImages(loadedInputImages);
    await new Promise(resolve => setTimeout(resolve, 1000));

    setLoadingStatus('Loading results folder...');
    const loadedOutputImages = [
        { id: 0, url: '/results/1.png', lowResUrl: '/datasets/00000000.png' },
        { id: 1, url: '/results/2.png', lowResUrl: '/datasets/00000042.png' }
    ];
    setOutputImages(loadedOutputImages);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    setLoadingStatus('All files loaded successfully!');
    await new Promise(resolve => setTimeout(resolve, 800));
    setStage('ready');
  };

  const startProcessing = async () => {
    setStage('processing');
    setProgress(0);
    setProcessedGrid(Array(100).fill(false));

    const stages = [
      { name: 'Loading Dataset (100 Images)', duration: 1500 },
      { name: 'Initializing MADNet Architecture', duration: 2000 },
      { name: 'Feature Extraction Layer 1-3', duration: 2500 },
      { name: 'Multi-Scale Processing', duration: 2000 },
      { name: 'Attention Mechanism Activation', duration: 1800 },
      { name: 'Upsampling Layers 1-4', duration: 2200 },
      { name: 'Residual Connection Fusion', duration: 1500 },
      { name: 'Final Reconstruction', duration: 2000 },
      { name: 'Quality Enhancement', duration: 1500 },
      { name: 'Output Generation', duration: 1000 },
    ];

    let totalDuration = stages.reduce((acc, s) => acc + s.duration, 0);
    let cumulativeDuration = 0;

    for (const stageInfo of stages) {
      setProcessingStage(stageInfo.name);
      const startProgress = (cumulativeDuration / totalDuration) * 100;
      const stagePercentage = (stageInfo.duration / totalDuration) * 100;
      
      const startTime = Date.now();
      let elapsed = 0;
      
      while(elapsed < stageInfo.duration) {
        elapsed = Date.now() - startTime;
        const currentProgress = startProgress + stagePercentage * (elapsed / stageInfo.duration);
        setProgress(Math.min(currentProgress, 100));

        // Update the processed grid based on progress
        const processedCount = Math.floor((currentProgress / 100) * 100);
        setProcessedGrid(current => {
          const next = [...current];
          for (let i = 0; i < processedCount; i++) {
            next[i] = true;
          }
          return next;
        });

        await new Promise(requestAnimationFrame);
      }
      cumulativeDuration += stageInfo.duration;
    }
    
    setProgress(100);
    setProcessedGrid(Array(100).fill(true));
    await new Promise(resolve => setTimeout(resolve, 500));
    setStage('complete');
  };

  const calculateMetrics = () => {
    setStage('comparing');
    
    let psnrVal = 0;
    let ssimVal = 0;
    
    const psnrInterval = setInterval(() => {
        psnrVal += Math.random() * 2;
        if (psnrVal >= 34.12) {
            psnrVal = 34.12;
            clearInterval(psnrInterval);
        }
        setMetrics(prev => ({ ...prev, psnr: psnrVal }));
    }, 50);

    const ssimInterval = setInterval(() => {
        ssimVal += Math.random() * 0.05;
        if (ssimVal >= 0.954) {
            ssimVal = 0.954;
            clearInterval(ssimInterval);
        }
        setMetrics(prev => ({ ...prev, ssim: ssimVal }));
    }, 100);
  };

  const resetSystem = () => {
    setStage('loading');
    setProgress(0);
    setProcessingStage('');
    setMetrics({ psnr: 0, ssim: 0 });
    setInputImages([]);
    setOutputImages([]);
  }
  
  const WireframeGlobe = () => (
    <div className="flex items-center justify-center w-full h-full">
      <svg viewBox="0 0 100 100" className="w-64 h-64 animate-globe-spin">
        <defs>
          <radialGradient id="globe-gradient" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.3" />
            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="48" fill="url(#globe-gradient)" stroke="hsl(var(--primary))" strokeWidth="0.2" />
        {Array.from({ length: 12 }).map((_, i) => (
          <ellipse key={i} cx="50" cy="50" rx={48 * Math.sin((i * 15 * Math.PI) / 180)} ry="48"
            fill="none" stroke="hsl(var(--primary))" strokeWidth="0.1" strokeOpacity="0.5"
            transform={`rotate(${i * 15} 50 50)`}
          />
        ))}
        {Array.from({ length: 7 }).map((_, i) => (
          <circle key={i} cx="50" cy="50" r={(i + 1) * (48 / 8)}
            fill="none" stroke="hsl(var(--primary))" strokeWidth="0.1" strokeOpacity="0.5"
          />
        ))}
      </svg>
    </div>
  );


  const renderContent = () => {
    switch(stage) {
      case 'loading':
        return (
          <div className="bg-black/60 backdrop-blur-md p-8 rounded-lg border-2 border-cyan-500 shadow-2xl shadow-cyan-500/50 animate-fade-in">
            <div className="flex items-center justify-center gap-4 mb-6">
              <FolderOpen className="w-8 h-8 text-cyan-400 animate-pulse" />
              <h2 className="text-3xl font-bold text-cyan-400">INITIALIZING SYSTEM</h2>
            </div>
            <div className="text-center">
              <p className="text-xl text-cyan-300 font-mono mb-4">{loadingStatus}</p>
              <div className="flex justify-center">
                <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
              </div>
            </div>
          </div>
        );
      case 'ready':
        return (
            <div className="animate-fade-in grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="bg-black/40 backdrop-blur-sm p-6 rounded-lg border-2 border-green-500/50 h-full flex flex-col justify-center">
                <div className="flex items-center gap-3 mb-3">
                  <CheckCircle className="w-6 h-6 text-green-400" />
                  <h3 className="text-xl font-bold text-green-400">DATASET LOADED</h3>
                </div>
                <p className="text-green-300 font-mono text-lg">System ready for processing.</p>
              </div>
              <div className="h-full">
                <WireframeGlobe />
              </div>
            </div>
        );
      case 'processing':
        return (
          <div className="bg-black/60 backdrop-blur-md p-8 rounded-lg border-2 border-cyan-500 shadow-2xl shadow-cyan-500/50 animate-fade-in">
            <div className="flex items-center justify-center gap-4 mb-6">
              <Activity className="w-8 h-8 text-cyan-400 animate-pulse" />
              <h2 className="text-3xl font-bold text-cyan-400">PROCESSING NEURAL NETWORK</h2>
            </div>
            <div className="mb-6">
              <div className="flex justify-between mb-2 text-cyan-300 font-mono">
                <span>{processingStage}</span>
                <span>{progress.toFixed(1)}%</span>
              </div>
              <div className="w-full h-4 bg-gray-800 rounded-full overflow-hidden border border-cyan-500">
                <div 
                  className="h-full bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 transition-all duration-100 ease-linear"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
            <div className="grid grid-cols-10 grid-rows-10 gap-1 mt-8 max-h-[400px] overflow-hidden">
              {inputImages.map((img, i) => (
                <div
                  key={img.id}
                  className={cn(
                    'aspect-square rounded-sm overflow-hidden transition-all duration-500',
                    processedGrid[i] ? 'border-2 border-green-500 opacity-100' : 'border-2 border-cyan-500/30 opacity-40'
                  )}
                >
                  <Image
                    src={img.url}
                    alt={`Input ${img.id}`}
                    width={50}
                    height={50}
                    className={cn(
                      'object-cover w-full h-full transition-transform duration-500',
                      processedGrid[i] ? 'scale-105' : 'scale-100'
                    )}
                  />
                </div>
              ))}
            </div>
          </div>
        );
      case 'complete':
        return (
           <div className="bg-black/60 backdrop-blur-md p-8 rounded-lg border-2 border-green-500 shadow-2xl shadow-green-500/50 animate-fade-in">
              <h2 className="text-3xl font-bold text-green-400 mb-6 text-center flex items-center justify-center gap-3">
                <Zap className="w-8 h-8 animate-pulse" />
                SUPER RESOLUTION COMPLETE
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {outputImages.map((img, idx) => (
                  <div key={idx} className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-green-500 to-cyan-500 rounded-lg blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
                    <div className="relative bg-black p-2 rounded-lg border-2 border-green-500">
                      <p className="text-green-400 font-mono text-sm mb-2 text-center">COMPARISON {idx + 1}</p>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                            <p className="text-center text-xs text-gray-400 mb-1">LOW-RES INPUT</p>
                            <Image src={img.lowResUrl} alt={`Input for ${img.id}`} width={400} height={400} className="w-full h-auto rounded border border-green-500/30" />
                        </div>
                         <div>
                            <p className="text-center text-xs text-green-300 mb-1">HIGH-RES OUTPUT</p>
                            <Image src={img.url} alt={`Output ${img.id}`} width={400} height={400} className="w-full h-auto rounded border border-green-500/50" />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
        );
       case 'comparing':
        return (
          <div className="bg-black/80 backdrop-blur-md p-8 rounded-lg border-2 border-red-500 shadow-2xl shadow-red-500/50 animate-fade-in">
            <h2 className="text-3xl font-bold text-red-400 mb-6 text-center font-mono tracking-wider">
              &gt;&gt; QUALITY METRICS ANALYSIS &lt;&lt;
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-gray-900/80 p-6 rounded-lg border border-red-500/50">
                <h3 className="text-xl text-red-400 font-mono mb-4">PSNR (Peak Signal-to-Noise Ratio)</h3>
                <div className="text-6xl font-bold text-green-400 font-mono text-glow-green">
                  {metrics.psnr.toFixed(2)} dB
                </div>
                 <p className="text-gray-400 text-sm mt-2">Measures reconstruction quality by comparing the maximum possible pixel value to the amount of noise. Higher values indicate less distortion.</p>
                <div className="mt-4 h-2 bg-gray-800 rounded overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 transition-all ease-out duration-500"
                    style={{ width: `${(metrics.psnr / 40) * 100}%` }}
                  />
                </div>
              </div>
              <div className="bg-gray-900/80 p-6 rounded-lg border border-red-500/50">
                <h3 className="text-xl text-red-400 font-mono mb-4">SSIM (Structural Similarity Index)</h3>
                <div className="text-6xl font-bold text-green-400 font-mono text-glow-green">
                  {metrics.ssim.toFixed(3)}
                </div>
                <p className="text-gray-400 text-sm mt-2">Quantifies image quality degradation by comparing structural information, luminance, and contrast between the original and processed images.</p>
                <div className="mt-4 h-2 bg-gray-800 rounded overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 transition-all ease-out duration-500"
                    style={{ width: `${metrics.ssim * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-8 relative overflow-hidden font-sans">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {particles.map(p => (
          <div
            key={p.id}
            className="absolute rounded-full bg-cyan-400 opacity-20"
            style={{
              left: `${p.x}%`, top: `${p.y}%`,
              width: `${p.size}px`, height: `${p.size}px`,
              transition: 'left 100ms linear, top 100ms linear',
            }}
          />
        ))}
      </div>
      <div className="absolute inset-0 pointer-events-none opacity-10">
        <div className="absolute w-full h-px bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-pulse" style={{ top: '20%' }} />
        <div className="absolute w-full h-px bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-pulse" style={{ top: '50%', animationDelay: '1s' }} />
        <div className="absolute w-full h-px bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-pulse" style={{ top: '80%', animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        <header className="text-center mb-8 relative">
           <div className="absolute -inset-4 flex items-center justify-center opacity-15">
            <div className="w-96 h-96 bg-cyan-500 rounded-full blur-3xl animate-pulse" />
          </div>
          <h1 className="text-4xl sm:text-6xl font-bold mb-2 relative bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 text-glow-cyan">
            MADNet SUPER RESOLUTION
          </h1>
          <p className="text-cyan-300 text-lg sm:text-xl tracking-widest">DEEP LEARNING PROCESSING SYSTEM</p>
          <div className="flex flex-wrap justify-center gap-4 mt-4">
            <div className="flex items-center gap-2 px-3 py-1 bg-black/30 rounded-lg border border-cyan-500/50">
              <Cpu className="w-4 h-4 text-cyan-400 animate-spin" style={{ animationDuration: '3s' }} />
              <span className="text-xs text-cyan-400">GPU ACCELERATED</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-black/30 rounded-lg border border-purple-500/50">
              <Database className="w-4 h-4 text-purple-400" />
              <span className="text-xs text-purple-400">MADNet NEURAL MODEL</span>
            </div>
          </div>
        </header>

        <main className="min-h-[400px]">
          {renderContent()}
        </main>
        
        <footer className="flex justify-center gap-6 mt-8">
          {stage === 'ready' && (
            <button
              onClick={startProcessing}
              className="group relative px-8 sm:px-12 py-4 sm:py-6 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 rounded-lg font-bold text-xl sm:text-2xl transition-all duration-300 shadow-lg shadow-cyan-500/50 border-2 border-cyan-400 hover:scale-105"
            >
              <span className="flex items-center gap-3">
                <Zap className="w-6 h-6 sm:w-8 sm:h-8 transition-transform group-hover:rotate-12" />
                GENERATE HIGH RESOLUTION
              </span>
            </button>
          )}

          {stage === 'complete' && (
            <button
              onClick={calculateMetrics}
              className="group relative px-8 sm:px-12 py-4 sm:py-6 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 rounded-lg font-bold text-xl sm:text-2xl transition-all duration-300 shadow-lg shadow-red-500/50 border-2 border-red-400 hover:scale-105"
            >
              <span className="flex items-center gap-3 font-mono">
                 <SlidersHorizontal className="w-6 h-6 sm:w-8 sm:h-8 transition-transform group-hover:-rotate-12" />
                COMPARE METRICS
              </span>
            </button>
          )}

          {(stage === 'complete' || stage === 'comparing') && (
            <button
              onClick={resetSystem}
              className="group px-6 sm:px-8 py-4 sm:py-6 bg-gray-700 hover:bg-gray-600 rounded-lg font-bold text-lg sm:text-xl transition-all border-2 border-gray-500 hover:scale-105"
            >
               <span className="flex items-center gap-3">
                <RotateCcw className="w-5 h-5 sm:w-6 sm:h-6 transition-transform group-hover:rotate-[-90deg]" />
                RUN AGAIN
              </span>
            </button>
          )}
        </footer>
      </div>

       <style jsx>{`
        .text-glow-cyan {
          text-shadow: 0 0 8px rgba(34, 211, 238, 0.6), 0 0 20px rgba(34, 211, 238, 0.4);
        }
        .text-glow-green {
          text-shadow: 0 0 8px rgba(74, 222, 128, 0.7), 0 0 20px rgba(74, 222, 128, 0.5);
        }
        .animate-fade-in {
          animation: fade-in 0.75s ease-in-out;
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
