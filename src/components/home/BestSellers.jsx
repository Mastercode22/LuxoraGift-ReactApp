import { useState, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Container from "../ui/Container";
import SectionTitle from "../ui/SectionTitle";
import ProductCard from "./ProductCard";
import { ProductCardSkeleton } from "../ui/Skeleton";
import { useHomeData } from "../../context/HomeContext";

export default function BestSellers() {
  const { bestSellers: productList = [], loading } = useHomeData();
  const scrollRef = useRef(null);

  const handleScroll = (direction) => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const offset = direction === "left" ? -clientWidth : clientWidth;
      scrollRef.current.scrollTo({
        left: scrollLeft + offset,
        behavior: "smooth"
      });
    }
  };

  return (
    <section className="section-pad bg-surface">
      <Container className="flex flex-col gap-12 md:gap-14">
        <SectionTitle
          eyebrow="Most Popular"
          title="Trending Products"

        />

        {/* Outer scroll stage wrapper to position arrows on the edges */}
        <div className="relative group/arrows">
          {/* Edge Left Arrow Button */}
          <button
            onClick={() => handleScroll("left")}
            className="absolute -left-3 sm:-left-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-black/50 hover:bg-[#6C4DFF] text-white border border-white/10 flex items-center justify-center backdrop-blur-md transition-all shadow-xl active:scale-95 opacity-0 group-hover/arrows:opacity-100 max-lg:opacity-100"
            aria-label="Scroll left"
          >
            <ChevronLeft size={20} />
          </button>

          {/* Edge Right Arrow Button */}
          <button
            onClick={() => handleScroll("right")}
            className="absolute -right-3 sm:-right-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white flex items-center justify-center transition-all shadow-xl active:scale-95 opacity-0 group-hover/arrows:opacity-100 max-lg:opacity-100"
            aria-label="Scroll right"
          >
            <ChevronRight size={20} />
          </button>

          {/* Scrollable Container
              - Maintained in exactly one row (flex-row flex-nowrap) on all devices
              - Mobile: w-[calc((100%-16px)/2)] displays exactly 2 products
              - Tablet: sm:w-[calc((100%-32px)/3)] displays exactly 3 products
              - Desktop: lg:w-[calc((100%-120px)/6)] displays exactly 6 products */}
          <div
            ref={scrollRef}
            className="flex flex-row flex-nowrap overflow-x-auto gap-4 lg:gap-6 pb-6 scrollbar-none snap-x snap-mandatory scroll-smooth"
          >
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-[calc((100%-16px)/2)] sm:w-[calc((100%-32px)/3)] lg:w-[calc((100%-120px)/6)] shrink-0 snap-start"
                  >
                    <ProductCardSkeleton />
                  </div>
                ))
              : productList.map((p, i) => (
                  <div
                    key={p.id}
                    className="w-[calc((100%-16px)/2)] sm:w-[calc((100%-32px)/3)] lg:w-[calc((100%-120px)/6)] shrink-0 snap-start"
                  >
                    <ProductCard product={p} index={i} />
                  </div>
                ))}
          </div>
        </div>
      </Container>
    </section>
  );
}