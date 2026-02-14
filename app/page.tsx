"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Heart, Sparkles, Volume2, VolumeX, ArrowRight, Star, Quote } from 'lucide-react';
import Tilt from 'react-parallax-tilt';

// --- COMPOSANT DE GRATTAGE SUR MESURE ---
const CustomScratchCard = ({ imageSrc, onComplete, title }: { imageSrc: string, onComplete: () => void, title: string }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#be185d'; // Rose très élégant
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Motifs sur la carte à gratter
    ctx.font = 'bold 28px sans-serif';
    ctx.fillStyle = '#fce7f3';
    ctx.textAlign = 'center';
    ctx.fillText(title, canvas.width / 2, canvas.height / 2 - 20);
    ctx.font = '18px sans-serif';
    ctx.fillText('Gratte pour découvrir ✨', canvas.width / 2, canvas.height / 2 + 30);

    let isDrawing = false;

    const scratch = (x: number, y: number) => {
      if (!isDrawing || isCompleted) return;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, 35, 0, Math.PI * 2);
      ctx.fill();
      checkCompletion();
    };

    const handleMouseDown = (e: MouseEvent) => { isDrawing = true; scratch(e.offsetX, e.offsetY); };
    const handleMouseMove = (e: MouseEvent) => scratch(e.offsetX, e.offsetY);
    const handleMouseUp = () => { isDrawing = false; };
    
    const handleTouchStart = (e: TouchEvent) => {
      isDrawing = true;
      const rect = canvas.getBoundingClientRect();
      scratch(e.touches[0].clientX - rect.left, e.touches[0].clientY - rect.top);
    };
    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      scratch(e.touches[0].clientX - rect.left, e.touches[0].clientY - rect.top);
    };

    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('touchend', handleMouseUp);

    return () => {
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('touchend', handleMouseUp);
    };
  }, [isCompleted]);

  const checkCompletion = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparentPixels = 0;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] === 0) transparentPixels++;
    }
    const percent = (transparentPixels / (pixels.length / 4)) * 100;
    
    if (percent > 35 && !isCompleted) {
      setIsCompleted(true);
      onComplete();
    }
  };

  return (
    <div className="relative w-[300px] h-[400px] md:w-[400px] md:h-[533px] rounded-[2rem] overflow-hidden shadow-[0_0_40px_rgba(225,29,72,0.3)] border-4 border-rose-300/30">
      <img src={imageSrc} alt="Souvenir" className="absolute inset-0 w-full h-full object-cover select-none" />
      <canvas 
        ref={canvasRef} 
        width={400} 
        height={533} 
        className={`absolute inset-0 w-full h-full cursor-crosshair transition-opacity duration-1000 ${isCompleted ? 'opacity-0 pointer-events-none' : 'opacity-100'}`} 
      />
    </div>
  );
};

// --- APPLICATION PRINCIPALE ---
export default function ValentinAdventure() {
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [scratchDone, setScratchDone] = useState(false);

  const nextStep = () => {
    setScratchDone(false);
    setStep(prev => prev + 1);
  };

  const handleScratchSuccess = () => {
    confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 }, colors: ['#fb7185', '#f472b6', '#ffffff'] });
    setScratchDone(true);
  };

  const launchGrandFinale = () => {
    const duration = 8 * 1000;
    const animationEnd = Date.now() + duration;
    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now();
      if (timeLeft <= 0) return clearInterval(interval);
      confetti({
        particleCount: 80, spread: 360, startVelocity: 45,
        origin: { x: Math.random(), y: Math.random() - 0.2 },
        colors: ['#ff0000', '#ff69b4', '#ffd700', '#ffffff']
      });
    }, 200);
  };

  useEffect(() => {
    if (step === 12) launchGrandFinale();
  }, [step]);

  return (
    <main className="relative min-h-screen bg-[#07030e] text-white overflow-hidden flex flex-col items-center justify-center font-sans">
      
      {/* Background Animé Immersif */}
      <div className="absolute inset-0 z-0 opacity-50 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-rose-900/40 via-[#07030e] to-[#07030e]" />
      <div className="absolute inset-0 z-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] animate-[pulse_8s_infinite]" />

      <div className="relative z-10 w-full max-w-5xl p-6 flex flex-col items-center">
        <AnimatePresence mode="wait">

          {/* ÉTAPE 0 : ACCUEIL */}
          {step === 0 && (
            <motion.div key="step0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ scale: 1.5, opacity: 0 }} className="text-center">
              <Heart className="w-28 h-28 text-rose-500 mx-auto mb-8 animate-bounce drop-shadow-[0_0_40px_rgba(244,63,94,0.8)]" fill="currentColor" />
              <h1 className="text-6xl md:text-8xl font-black mb-4 tracking-tight">Krys.</h1>
              <p className="text-2xl text-rose-200 mb-12 italic font-serif">Une aventure de 5 ans...</p>
              <button onClick={() => { setIsPlaying(true); nextStep(); }} className="px-12 py-5 bg-gradient-to-r from-rose-600 to-pink-600 rounded-full font-bold text-xl flex items-center gap-3 mx-auto shadow-[0_0_30px_rgba(225,29,72,0.5)] hover:scale-110 transition-all">
                Ouvrir la machine à remonter le temps <Sparkles />
              </button>
            </motion.div>
          )}

          {/* ÉTAPE 1 : PHOTO 1 (La Rencontre) */}
          {step === 1 && (
            <motion.div key="step1" initial={{ x: 500, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -500, opacity: 0 }} className="flex flex-col items-center">
              <h2 className="text-4xl font-serif mb-8 text-rose-300">Chapitre 1 : L'Évidence</h2>
              <Tilt tiltMaxAngleX={10} tiltMaxAngleY={10} glareEnable={true} glareMaxOpacity={0.3}>
                <CustomScratchCard imageSrc="/photos/photo1.jpg" title="Notre Début" onComplete={handleScratchSuccess} />
              </Tilt>
              {scratchDone && (
                <motion.button initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} onClick={nextStep} className="mt-8 px-8 py-3 bg-white/10 backdrop-blur-md rounded-full font-bold flex items-center gap-2 hover:bg-white/20 transition">
                  Suivant <ArrowRight size={20} />
                </motion.button>
              )}
            </motion.div>
          )}

          {/* ÉTAPE 2 : POÈME 1 */}
          {step === 2 && (
            <motion.div key="step2" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} className="max-w-2xl text-center">
              <Quote className="w-16 h-16 text-rose-400 mx-auto mb-6 opacity-50" />
              <div className="space-y-6 text-3xl font-serif italic text-rose-100 leading-relaxed">
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>"Cinq années à tisser notre toile,"</motion.p>
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.5 }}>"À chercher ensemble notre étoile."</motion.p>
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 4.5 }}>"De deux amoureux un peu fous,"</motion.p>
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 6.5 }}>"À une famille... Rien qu'à nous."</motion.p>
              </div>
              <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 9 }} onClick={nextStep} className="mt-12 px-8 py-3 bg-rose-600 rounded-full font-bold">
                Continuer
              </motion.button>
            </motion.div>
          )}

          {/* ÉTAPE 3 : PHOTO 2 (Complicité) */}
          {step === 3 && (
            <motion.div key="step3" initial={{ y: 500, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -500, opacity: 0 }} className="flex flex-col items-center">
              <h2 className="text-4xl font-serif mb-8 text-rose-300">Chapitre 2 : La Complicité</h2>
              <Tilt tiltMaxAngleX={10} tiltMaxAngleY={10}>
                <CustomScratchCard imageSrc="/photos/photo2.jpg" title="Juste toi & moi" onComplete={handleScratchSuccess} />
              </Tilt>
              {scratchDone && (
                <motion.button initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} onClick={nextStep} className="mt-8 px-8 py-3 bg-white/10 backdrop-blur-md rounded-full font-bold flex items-center gap-2">
                  Suivant <ArrowRight size={20} />
                </motion.button>
              )}
            </motion.div>
          )}

          {/* ÉTAPE 4 : QUIZZ ENFANTS */}
          {step === 4 && (
            <motion.div key="step4" initial={{ rotate: -10, scale: 0 }} animate={{ rotate: 0, scale: 1 }} exit={{ opacity: 0 }} className="w-full max-w-lg bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl p-10 rounded-3xl border border-white/20 shadow-2xl">
              <h2 className="text-3xl font-bold mb-8 text-center text-rose-300">Question Cruciale 🤔</h2>
              <p className="text-xl mb-6 text-center">Lequel des deux a le plus fort caractère ?</p>
              <div className="grid grid-cols-2 gap-4">
                <button onClick={nextStep} className="p-6 bg-indigo-500/20 hover:bg-indigo-500/50 rounded-xl transition border border-indigo-400/30">
                  <span className="text-2xl font-bold block mb-2">Martin</span>
                  <span className="text-sm opacity-80">(Le grand frère)</span>
                </button>
                <button onClick={nextStep} className="p-6 bg-pink-500/20 hover:bg-pink-500/50 rounded-xl transition border border-pink-400/30">
                  <span className="text-2xl font-bold block mb-2">Mila</span>
                  <span className="text-sm opacity-80">(La princesse)</span>
                </button>
              </div>
              <p className="mt-6 text-sm text-center text-white/50 italic">Tu sais très bien que les chiens ne font pas des chats...</p>
            </motion.div>
          )}

          {/* ÉTAPE 5 : PHOTO 3 (Famille) */}
          {step === 5 && (
            <motion.div key="step5" initial={{ scale: 1.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} className="flex flex-col items-center">
              <h2 className="text-4xl font-serif mb-8 text-rose-300">Chapitre 3 : Notre Œuvre</h2>
              <Tilt tiltMaxAngleX={10} tiltMaxAngleY={10}>
                <CustomScratchCard imageSrc="/photos/photo3.jpeg" title="La Tribu" onComplete={handleScratchSuccess} />
              </Tilt>
              {scratchDone && (
                <motion.button initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} onClick={nextStep} className="mt-8 px-8 py-3 bg-white/10 backdrop-blur-md rounded-full font-bold flex items-center gap-2">
                  Suivant <ArrowRight size={20} />
                </motion.button>
              )}
            </motion.div>
          )}

          {/* ÉTAPE 6 : REMERCIEMENTS (Gratitude) */}
          {step === 6 && (
            <motion.div key="step6" initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className="w-full max-w-3xl bg-rose-950/40 p-12 rounded-[3rem] border border-rose-500/30 shadow-[0_0_50px_rgba(225,29,72,0.2)]">
              <h2 className="text-4xl font-bold mb-8 text-rose-400 flex items-center justify-center gap-4">
                <Star className="text-yellow-400" /> Merci <Star className="text-yellow-400" />
              </h2>
              <div className="space-y-6 text-xl text-rose-100 font-light text-center">
                <p>Je ne te le dis peut-être pas assez, mais je vois tout ce que tu fais.</p>
                <p>Merci d'être cette maman incroyable pour Martin et Mila.</p>
                <p>Merci d'être mon roc, de me soutenir dans tous mes projets fous et mes heures de code.</p>
                <p className="font-bold text-2xl text-white pt-4">Tu es le pilier de cette maison.</p>
              </div>
              <div className="flex justify-center mt-10">
                <button onClick={nextStep} className="px-10 py-4 bg-rose-500 hover:bg-rose-400 rounded-full font-bold transition">Découvrir la suite</button>
              </div>
            </motion.div>
          )}

          {/* ÉTAPE 7 : PHOTO 4 */}
          {step === 7 && (
            <motion.div key="step7" initial={{ x: -500, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 500, opacity: 0 }} className="flex flex-col items-center">
              <h2 className="text-4xl font-serif mb-8 text-rose-300">Chapitre 4 : La Beauté</h2>
              <Tilt tiltMaxAngleX={10} tiltMaxAngleY={10}>
                <CustomScratchCard imageSrc="/photos/photo4.jpg" title="Sublime" onComplete={handleScratchSuccess} />
              </Tilt>
              {scratchDone && (
                <motion.button initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} onClick={nextStep} className="mt-8 px-8 py-3 bg-white/10 backdrop-blur-md rounded-full font-bold flex items-center gap-2">
                  Suivant <ArrowRight size={20} />
                </motion.button>
              )}
            </motion.div>
          )}

          {/* ÉTAPE 8 : QUIZZ COUPLE */}
          {step === 8 && (
             <motion.div key="step8" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} className="w-full max-w-lg bg-white/10 backdrop-blur-xl p-10 rounded-3xl border border-white/20 shadow-2xl text-center">
             <h2 className="text-3xl font-bold mb-8 text-rose-300">Notre Secret 🔐</h2>
             <p className="text-xl mb-6">Qu'est-ce qui rend notre couple si fort depuis 5 ans ?</p>
             <div className="flex flex-col gap-4">
               <button onClick={nextStep} className="p-4 bg-white/5 hover:bg-rose-600/50 rounded-xl transition border border-white/10 font-medium">L'amour inconditionnel ❤️</button>
               <button onClick={nextStep} className="p-4 bg-white/5 hover:bg-rose-600/50 rounded-xl transition border border-white/10 font-medium">Notre humour à la con 🤪</button>
               <button onClick={nextStep} className="p-4 bg-white/5 hover:bg-rose-600/50 rounded-xl transition border border-white/10 font-medium">Ta patience (surtout) 🧘‍♀️</button>
               <button onClick={nextStep} className="p-4 bg-rose-600/80 hover:bg-rose-500 rounded-xl transition border border-rose-400 shadow-[0_0_15px_rgba(225,29,72,0.5)] font-bold">Tout ça à la fois ✨</button>
             </div>
           </motion.div>
          )}

          {/* ÉTAPE 9 : PHOTO 5 */}
          {step === 9 && (
            <motion.div key="step9" initial={{ opacity: 0, y: -100 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-col items-center">
              <h2 className="text-4xl font-serif mb-8 text-rose-300">Chapitre 5 : Inébranlables</h2>
              <Tilt tiltMaxAngleX={10} tiltMaxAngleY={10}>
                <CustomScratchCard imageSrc="/photos/photo5.jpeg" title="Nous." onComplete={handleScratchSuccess} />
              </Tilt>
              {scratchDone && (
                <motion.button initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} onClick={nextStep} className="mt-8 px-8 py-3 bg-white/10 backdrop-blur-md rounded-full font-bold flex items-center gap-2">
                  Presque à la fin... <ArrowRight size={20} />
                </motion.button>
              )}
            </motion.div>
          )}

          {/* ÉTAPE 10 : POÈME 2 (L'Avenir) */}
          {step === 10 && (
            <motion.div key="step10" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} className="max-w-2xl text-center">
              <h2 className="text-4xl font-serif text-rose-400 mb-10">L'Avenir</h2>
              <div className="space-y-6 text-2xl font-light leading-relaxed">
                <motion.p initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}>Le temps file à une vitesse folle,</motion.p>
                <motion.p initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 2 }}>Mais dans tes bras, je m'envole.</motion.p>
                <motion.p initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 4 }} className="font-bold text-rose-200 mt-8">Prête pour les 50 prochaines années ?</motion.p>
              </div>
              <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 6 }} onClick={nextStep} className="mt-12 px-8 py-3 bg-rose-600 rounded-full font-bold">
                OUI !
              </motion.button>
            </motion.div>
          )}

          {/* ÉTAPE 11 : PHOTO 6 (Le dernier souvenir) */}
          {step === 11 && (
            <motion.div key="step11" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 2, opacity: 0 }} className="flex flex-col items-center">
              <h2 className="text-4xl font-serif mb-8 text-rose-300">Chapitre Final</h2>
              <Tilt tiltMaxAngleX={10} tiltMaxAngleY={10}>
                <CustomScratchCard imageSrc="/photos/photo6.jpg" title="Le Meilleur Reste À Venir" onComplete={handleScratchSuccess} />
              </Tilt>
              {scratchDone && (
                <motion.button initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} onClick={nextStep} className="mt-8 px-12 py-4 bg-gradient-to-r from-rose-500 via-pink-500 to-purple-500 text-white rounded-full font-black text-xl shadow-[0_0_40px_rgba(236,72,153,0.8)] animate-pulse">
                  DÉVOILER LA SURPRISE 🎆
                </motion.button>
              )}
            </motion.div>
          )}

          {/* ÉTAPE 12 : LE GRAND FINAL EXPLOSIF */}
          {step === 12 && (
            <motion.div key="step12" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", bounce: 0.5, duration: 1.5 }} className="text-center relative z-50 bg-black/40 p-16 rounded-[4rem] backdrop-blur-sm border border-rose-500/50">
              <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 2 }}>
                <Heart className="w-32 h-32 text-rose-500 mx-auto mb-6 drop-shadow-[0_0_50px_rgba(244,63,94,1)]" fill="currentColor" />
              </motion.div>
              <h1 className="text-7xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-b from-rose-200 via-rose-400 to-rose-600 mb-6 drop-shadow-2xl uppercase tracking-tighter">
                Je t'aime Krys
              </h1>
              <div className="bg-white/10 inline-block px-8 py-3 rounded-full border border-white/20 backdrop-blur-md mt-4">
                <p className="text-3xl font-serif text-white">Joyeux Anniversaire de nous ❤️</p>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* Bouton Audio Fixe (Design premium) */}
      <button onClick={() => setIsPlaying(!isPlaying)} className="fixed bottom-8 right-8 z-50 p-5 bg-white/5 backdrop-blur-xl rounded-full border border-white/20 hover:bg-white/10 hover:scale-110 transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)]">
        {isPlaying ? <Volume2 size={28} className="text-rose-400" /> : <VolumeX size={28} className="text-white/50" />}
      </button>

      {isPlaying && (
        <audio autoPlay loop>
          <source src="/audio/musique.mp3" type="audio/mpeg" />
        </audio>
      )}
    </main>
  );
}