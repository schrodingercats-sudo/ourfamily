"use client";

import { motion, MotionValue, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const images = [
  "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0008.jpg",
  "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0010.jpg",
  "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0011.jpg",
  "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0012.jpg",
  "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0013.jpg",
  "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0014.jpg",
  "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0015.jpg",
  "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0029.jpg",
  // Repeat to fill columns
  "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0008.jpg",
  "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0010.jpg",
  "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0011.jpg",
  "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0012.jpg",
  "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0013.jpg",
];

const ParallaxGallery = () => {
  const gallery = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const [dimension, setDimension] = useState({ width: 0, height: 0 });

  const { scrollYProgress } = useScroll({
    target: gallery,
    offset: ["start end", "end start"],
  });

  const { scrollYProgress: footerScrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end start"],
  });

  const { height } = dimension;
  const y = useTransform(scrollYProgress, [0, 1], [0, height * 2]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, height * 3.3]);
  const y3 = useTransform(scrollYProgress, [0, 1], [0, height * 1.25]);
  const y4 = useTransform(scrollYProgress, [0, 1], [0, height * 3]);

  // Parallax for footer text
  const yFooterText = useTransform(footerScrollYProgress, [0, 1], ["50%", "-50%"]);
  const footerOpacity = useTransform(footerScrollYProgress, [0.2, 0.5, 0.8], [0, 1, 0]);

  useEffect(() => {
    const resize = () => {
      setDimension({ width: window.innerWidth, height: window.innerHeight });
    };

    window.addEventListener("resize", resize);
    resize();

    return () => {
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <main className="w-full bg-black text-white">
      <div className="font-cyrene flex h-[50vh] items-center justify-center gap-2">
        <div className="relative grid content-start justify-items-center gap-6 text-center text-white">
          <span className="relative max-w-[12ch] text-xs uppercase leading-tight opacity-40 after:absolute after:left-1/2 after:top-full after:h-16 after:w-px after:bg-gradient-to-b after:from-white after:to-black after:content-['']">
            More Memories
          </span>
        </div>
      </div>

      <div
        ref={gallery}
        className="relative box-border flex h-[175vh] gap-[2vw] overflow-hidden bg-black p-[2vw]"
      >
        <Column images={[images[0], images[1], images[2]]} y={y} />
        <Column images={[images[3], images[4], images[5]]} y={y2} />
        <Column images={[images[6], images[7], images[8]]} y={y3} />
        <Column images={[images[9], images[10], images[11]]} y={y4} />
      </div>

      <div
        ref={footerRef}
        className="font-cyrene relative flex h-screen items-center justify-center gap-2 overflow-hidden"
      >
        <motion.div 
            style={{ y: yFooterText, opacity: footerOpacity }}
            className="relative z-10 flex flex-col items-center justify-center text-center mix-blend-screen"
        >
          <h2 className="text-5xl md:text-8xl font-cyrene font-bold text-white tracking-widest uppercase drop-shadow-[0_0_30px_rgba(255,255,255,0.3)]">
             To Many More
          </h2>
          <div className="h-px w-32 bg-gradient-to-r from-transparent via-white to-transparent my-8 opacity-50" />
          <p className="text-xs md:text-sm text-white/50 tracking-[0.5em] font-light uppercase">
             Memories Forever
          </p>
        </motion.div>
      </div>
    </main>
  );
};

type ColumnProps = {
  images: string[];
  y: MotionValue<number>;
};

const Column = ({ images, y }: ColumnProps) => {
  return (
    <motion.div
      className="relative -top-[45%] flex h-full w-1/4 min-w-[200px] flex-col gap-[2vw] first:top-[-45%] [&:nth-child(2)]:top-[-95%] [&:nth-child(3)]:top-[-45%] [&:nth-child(4)]:top-[-75%]"
      style={{ y }}
    >
      {images.map((src, i) => (
        <div key={i} className="relative h-full w-full overflow-hidden rounded-lg">
          <img
            src={`${src}`}
            alt="gallery image"
            className="h-full w-full object-cover grayscale hover:grayscale-0 transition-all duration-500"
          />
        </div>
      ))}
    </motion.div>
  );
};

export default ParallaxGallery;