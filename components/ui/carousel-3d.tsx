
"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import React, { useRef } from "react";
import {
  Autoplay,
  EffectCoverflow,
  Navigation,
  Pagination,
} from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { cn } from "@/lib/utils";

const Carousel3D = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const yText = useTransform(scrollYProgress, [0, 1], ["50%", "-50%"]);
  const opacity = useTransform(scrollYProgress, [0.2, 0.5, 0.8], [0, 1, 0]);

  const images = [
    {
      src: "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0008.jpg",
      alt: "Family Moment 1",
    },
    {
      src: "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0010.jpg",
      alt: "Family Moment 2",
    },
    {
      src: "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0011.jpg",
      alt: "Family Moment 3",
    },
    {
      src: "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0012.jpg",
      alt: "Family Moment 4",
    },
    {
      src: "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0013.jpg",
      alt: "Family Moment 5",
    },
    {
      src: "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0014.jpg",
      alt: "Family Moment 6",
    },
    {
      src: "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0015.jpg",
      alt: "Family Moment 7",
    },
    {
      src: "https://western-bronze-erczx6r6kg-ybmiequ9kp.edgeone.app/IMG-20251201-WA0029.jpg",
      alt: "Family Moment 8",
    },
  ];

  return (
    <div
      ref={containerRef}
      className="flex flex-col h-screen w-full items-center justify-center overflow-hidden bg-black py-20 relative"
    >
      <motion.div
        style={{ y: yText, opacity }}
        className="relative z-10 text-center mb-10 pointer-events-none"
      >
        <h2 className="text-3xl md:text-5xl font-cyrene text-white mb-4">
          Gallery Highlights
        </h2>
        <p className="text-white/50">Swipe to explore more moments</p>
      </motion.div>
      <CarouselImpl className="" images={images} showPagination loop autoplay />
    </div>
  );
};

export default Carousel3D;

const CarouselImpl = ({
  images,
  className,
  showPagination = false,
  showNavigation = false,
  loop = true,
  autoplay = false,
  spaceBetween = 0,
}: {
  images: { src: string; alt: string }[];
  className?: string;
  showPagination?: boolean;
  showNavigation?: boolean;
  loop?: boolean;
  autoplay?: boolean;
  spaceBetween?: number;
}) => {
  const css = `
  .Carousal_003 {
    width: 100%;
    height: 450px;
    padding-bottom: 50px !important;
  }
  
  .Carousal_003 .swiper-slide {
    background-position: center;
    background-size: cover;
    width: 300px;
    border-radius: 16px;
    overflow: hidden;
    border: 1px solid rgba(255,255,255,0.1);
  }

  .swiper-pagination-bullet {
    background-color: #fff !important;
    opacity: 0.3;
  }
  
  .swiper-pagination-bullet-active {
    opacity: 1;
    background-color: #fff !important;
  }
`;
  return (
    <motion.div
      initial={{ opacity: 0, translateY: 20 }}
      whileInView={{ opacity: 1, translateY: 0 }}
      viewport={{ once: true }}
      transition={{
        duration: 0.5,
        delay: 0.2,
      }}
      className={cn("relative w-full max-w-6xl px-5", className)}
    >
      <style>{css}</style>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full"
      >
        <Swiper
          spaceBetween={spaceBetween}
          autoplay={
            autoplay
              ? {
                  delay: 2000,
                  disableOnInteraction: false,
                  pauseOnMouseEnter: true,
                }
              : false
          }
          effect="coverflow"
          grabCursor={true}
          slidesPerView="auto"
          centeredSlides={true}
          loop={loop}
          coverflowEffect={{
            rotate: 35,
            stretch: 0,
            depth: 100,
            modifier: 1,
            slideShadows: true,
          }}
          pagination={
            showPagination
              ? {
                  clickable: true,
                }
              : false
          }
          navigation={
            showNavigation
              ? {
                  nextEl: ".swiper-button-next",
                  prevEl: ".swiper-button-prev",
                }
              : false
          }
          className="Carousal_003"
          modules={[EffectCoverflow, Autoplay, Pagination, Navigation]}
        >
          {images.map((image, index) => (
            <SwiperSlide key={index} className="">
              <img
                className="h-full w-full object-cover"
                src={image.src}
                alt={image.alt}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
            </SwiperSlide>
          ))}
          {showNavigation && (
            <div>
              <div className="swiper-button-next after:hidden">
                <ChevronRightIcon className="h-6 w-6 text-white" />
              </div>
              <div className="swiper-button-prev after:hidden">
                <ChevronLeftIcon className="h-6 w-6 text-white" />
              </div>
            </div>
          )}
        </Swiper>
      </motion.div>
    </motion.div>
  );
};
