import React, { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

declare global {
  interface Window {
    UnicornStudio: {
      init: () => void;
      isInitialized: boolean;
      [key: string]: any;
    };
  }
}

const UnicornStudioWrapper = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const yBg = useTransform(scrollYProgress, [0, 1], ["-20%", "20%"]);
  const yText = useTransform(scrollYProgress, [0, 1], ["50%", "-50%"]);
  const opacity = useTransform(scrollYProgress, [0.2, 0.5, 0.8], [0, 1, 0]);

  useEffect(() => {
    const scriptUrl = "https://cdn.jsdelivr.net/gh/hiunicornstudio/unicornstudio.js@v1.4.36/dist/unicornStudio.umd.js";
    const scriptId = 'unicorn-studio-script';

    const initUnicorn = () => {
      if (window.UnicornStudio) {
        if (!window.UnicornStudio.isInitialized) {
          window.UnicornStudio.init();
          window.UnicornStudio.isInitialized = true;
        } else {
          window.UnicornStudio.init();
        }
      }
    };

    let script = document.getElementById(scriptId) as HTMLScriptElement;

    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.src = scriptUrl;
      script.async = true;
      script.onload = () => {
        initUnicorn();
      };
      document.body.appendChild(script);
    } else {
      initUnicorn();
    }

    const interval = setInterval(() => {
        if (window.UnicornStudio && !window.UnicornStudio.isInitialized) {
            initUnicorn();
            clearInterval(interval);
        }
    }, 500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div ref={containerRef} className="relative w-full h-[100vh] flex justify-center items-center bg-black overflow-hidden">
      <motion.div 
        style={{ y: yBg }}
        className="absolute inset-0 flex items-center justify-center w-full h-full scale-110 origin-center"
      >
        <div 
          data-us-project="cCytEWs85VKuV1ovl8aG" 
          style={{ width: '100%', height: '100%' }}
        ></div>
      </motion.div>
      
      {/* Overlay Vignette for seamless integration */}
      <div className="absolute inset-0 z-10 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,black_100%)] opacity-80" />
      <div className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-b from-black to-transparent z-10" />

      <motion.div 
        style={{ y: yText, opacity }}
        className="relative z-20 flex flex-col items-center justify-center text-center pointer-events-none mix-blend-screen"
      >
        <h2 className="text-4xl md:text-8xl font-cyrene font-bold text-white tracking-widest uppercase drop-shadow-[0_0_30px_rgba(255,255,255,0.3)]">
           Fin
        </h2>
        <div className="h-px w-32 bg-gradient-to-r from-transparent via-white to-transparent my-8 opacity-50" />
        <p className="text-xs md:text-sm text-white/50 tracking-[0.5em] font-light uppercase">
           Made with love
        </p>
      </motion.div>
    </div>
  );
};

export default UnicornStudioWrapper;