
import { useEffect, useRef, useState } from 'react';
import ScrollExpandMedia from './ui/scroll-expansion-hero';
import { motion, stagger, useAnimate, useInView, AnimatePresence } from "framer-motion";
import Floating, { FloatingElement } from "@/components/ui/parallax-floating";
import ParallaxGallery from './ui/parallax-gallery';
import Carousel3D from './ui/carousel-3d';
import UnicornStudioWrapper from './ui/unicorn-studio';
import { cn } from "@/lib/utils";

interface MediaAbout {
  overview: string;
  conclusion: string;
}

interface MediaContent {
  src: string;
  poster?: string;
  background: string;
  title: string;
  date: string;
  scrollToExpand: string;
  about: MediaAbout;
}

interface MediaContentCollection {
  [key: string]: MediaContent;
}

const sampleMediaContent: MediaContentCollection = {
  video: {
    // Using a reliable Pexels video link for nature/ocean
    src: 'https://videos.pexels.com/video-files/855564/855564-hd_1920_1080_25fps.mp4', 
    poster:
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?q=80&w=1920&auto=format&fit=crop',
    background:
      'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=1920&auto=format&fit=crop',
    title: 'CONGRATULATIONS PAPA AND MA',
    date: 'New Beginnings',
    scrollToExpand: 'Scroll to Explore',
    about: {
      overview: '',
      conclusion: '',
    },
  },
  image: {
    src: 'https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0029.jpg',
    background:
      'https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0014.jpg',
    title: 'CONGRATULATIONS PAPA AND MA',
    date: 'New Beginnings',
    scrollToExpand: 'Scroll to Expand',
    about: {
      overview:
        'This is a demonstration of the ScrollExpandMedia component with an image. The same smooth expansion effect works beautifully with static images, allowing you to create engaging visual experiences without video content.',
      conclusion:
        'The ScrollExpandMedia component works equally well with images and videos. This flexibility allows you to choose the media type that best suits your content while maintaining the same engaging user experience.',
    },
  },
};

const exampleImages = [
  {
    url: "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0008.jpg",
    author: "Family",
    link: "#",
    title: "Memories",
  },
  {
    url: "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0010.jpg",
    link: "#",
    title: "Memories",
    author: "Family",
  },
  {
    url: "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0011.jpg",
    link: "#",
    author: "Family",
    title: "Memories",
  },
  {
    url: "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0012.jpg",
    link: "#",
    author: "Family",
    title: "Memories",
  },
  {
    url: "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0013.jpg",
    link: "#",
    author: "Family",
    title: "Memories",
  },
  {
    url: "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0014.jpg",
    link: "#",
    author: "Family",
    title: "Memories",
  },
  {
    url: "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0015.jpg",
    title: "Memories",
    author: "Family",
    link: "#",
  },
  {
    url: "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0029.jpg",
    author: "Family",
    link: "#",
    title: "Memories",
  },
]

const MediaContent = ({ mediaType }: { mediaType: 'video' | 'image' }) => {
  return (
    <div className='max-w-4xl mx-auto'>
      <h2 className='text-3xl font-bold mb-6 text-white'>
        A Milestone to Remember
      </h2>
      <p className='text-lg mb-8 text-gray-200'>
        Yesterday marked a special milestone in our family's journey – the day you brought home your new car. This moment represents more than just a purchase; it's a symbol of all your hard work, dreams, and the adventures that lie ahead.
      </p>

      <p className='text-lg mb-8 text-gray-200'>
        As you scroll through this gallery, watch as each memory expands, just like the joy and excitement we felt sharing this moment with you. Every photo and video here captures the pride in your eyes and the beginning of countless road trips, family outings, and cherished moments yet to come.
      </p>

      <p className='text-lg mb-8 text-gray-200'>
        This interactive gallery is designed to grow with your story – scroll down to relive the excitement of that first day, the gleam of the new paint, and the promise of many miles of happiness together. Here's to new beginnings and the open road ahead!
      </p>
      <div className="h-40"></div>
    </div>
  );
};

// Extracted DraggableImage to handle drag vs click logic cleanly
const DraggableImage = ({ 
  src, 
  onClick, 
  onDragStart,
  onDragEnd,
  className 
}: { 
  src: string; 
  onClick: () => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  className?: string;
}) => {
  const isDragging = useRef(false);

  return (
    <motion.img
      drag
      dragMomentum={true}
      whileDrag={{ scale: 1.1, cursor: 'grabbing' }}
      whileHover={{ scale: 1.05 }}
      initial={{ opacity: 0 }}
      onDragStart={() => {
        isDragging.current = true;
        onDragStart();
      }}
      onDragEnd={() => {
        // Small delay to prevent click firing immediately after drag
        setTimeout(() => {
          isDragging.current = false;
          onDragEnd();
        }, 100);
      }}
      onClick={() => {
        if (!isDragging.current) {
          onClick();
        }
      }}
      src={src}
      className={cn("object-cover duration-200 cursor-grab active:cursor-grabbing transition-transform rounded-xl border border-white/10 shadow-lg", className)}
    />
  );
};

const ParallaxMemories = () => {
  const [scope, animate] = useAnimate()
  const ref = useRef(null)
  const isInView = useInView(ref)
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);

  const floatingImages = [
    { src: exampleImages[0].url, depth: 0.5, className: "top-[8%] left-[11%]", size: "w-16 h-16 md:w-24 md:h-24" },
    { src: exampleImages[1].url, depth: 1, className: "top-[10%] left-[32%]", size: "w-20 h-20 md:w-28 md:h-28" },
    { src: exampleImages[2].url, depth: 2, className: "top-[2%] left-[53%]", size: "w-28 h-40 md:w-40 md:h-52" },
    { src: exampleImages[3].url, depth: 1, className: "top-[0%] left-[83%]", size: "w-24 h-24 md:w-32 md:h-32" },
    { src: exampleImages[4].url, depth: 1, className: "top-[40%] left-[2%]", size: "w-28 h-28 md:w-36 md:h-36" },
    { src: exampleImages[7].url, depth: 2, className: "top-[70%] left-[77%]", size: "w-28 h-28 md:w-36 md:h-48" },
    { src: exampleImages[5].url, depth: 4, className: "top-[73%] left-[15%]", size: "w-40 md:w-52 h-full" },
    { src: exampleImages[6].url, depth: 1, className: "top-[80%] left-[50%]", size: "w-24 h-24 md:w-32 md:h-32" },
  ];

  useEffect(() => {
    if (isInView) {
      animate("img", { opacity: [0, 1] }, { duration: 0.5, delay: stagger(0.15) })
    }
  }, [isInView])

  return (
    <>
      <div
        ref={ref}
        className="relative flex w-full h-[800px] justify-center items-center bg-black overflow-hidden border-t border-white/10"
      >
        <div ref={scope} className="absolute inset-0 w-full h-full">
          <Floating sensitivity={-1} className="overflow-hidden">
            {floatingImages.map((img, index) => (
              <FloatingElement 
                key={index} 
                depth={img.depth} 
                className={cn(
                  img.className,
                  // Elevate z-index when this specific element is being dragged
                  draggingIndex === index ? "z-50" : "z-auto"
                )}
              >
                <DraggableImage
                  src={img.src}
                  className={img.size}
                  onClick={() => setSelectedImage(img.src)}
                  onDragStart={() => setDraggingIndex(index)}
                  onDragEnd={() => setDraggingIndex(null)}
                />
              </FloatingElement>
            ))}
          </Floating>
        </div>

        <motion.div
          className="z-50 text-center space-y-4 items-center flex flex-col pointer-events-none"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.88, delay: 0.5 }}
        >
          <p className="text-5xl md:text-7xl z-50 text-white font-cyrene italic">
            memories.
          </p>
          <p className="text-xs z-50 bg-white text-black rounded-full py-2 px-6 font-medium pointer-events-auto cursor-pointer hover:bg-gray-200 transition-colors">
            View Gallery
          </p>
        </motion.div>
      </div>

      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedImage(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 md:p-10 backdrop-blur-sm cursor-zoom-out"
          >
            <motion.div
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               transition={{ type: "spring", damping: 25, stiffness: 300 }}
               className="relative max-w-[90vw] max-h-[90vh] cursor-default"
               onClick={(e) => e.stopPropagation()} 
            >
               <img
                src={selectedImage}
                alt="Memory"
                className="max-w-full max-h-[90vh] object-contain rounded-md shadow-2xl border border-white/10"
               />
               <button
                  onClick={() => setSelectedImage(null)}
                  className="absolute -top-12 right-0 md:-right-12 text-white/70 hover:text-white transition-colors p-2"
                  aria-label="Close"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
               </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

const Demo = () => {
  // Fix: cast to union type to prevent TS from narrowing to literal 'image', allowing comparison with 'video'
  const mediaType = 'image' as 'image' | 'video';
  const currentMedia = sampleMediaContent[mediaType];

  useEffect(() => {
    window.scrollTo(0, 0);

    const resetEvent = new Event('resetSection');
    window.dispatchEvent(resetEvent);
  }, []);

  return (
    <div className='min-h-screen bg-black'>
      <ScrollExpandMedia
        mediaType={mediaType}
        mediaSrc={currentMedia.src}
        posterSrc={mediaType === 'video' ? currentMedia.poster : undefined}
        bgImageSrc={currentMedia.background}
        title={currentMedia.title}
        date={currentMedia.date}
        scrollToExpand={currentMedia.scrollToExpand}
      >
        <MediaContent mediaType={mediaType} />
      </ScrollExpandMedia>
      
      <ParallaxMemories />
      
      <ParallaxGallery />

      <Carousel3D />

      <UnicornStudioWrapper />
    </div>
  );
};

export default Demo;
