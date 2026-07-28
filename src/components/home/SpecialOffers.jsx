import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import Container from "../ui/Container";
import SectionTitle from "../ui/SectionTitle";
import ProductCard from "./ProductCard";
import { ProductCardSkeleton } from "../ui/Skeleton";
import { useHomeData } from "../../context/HomeContext";

const ease = [0.22, 1, 0.36, 1];

export default function SpecialOffers() {
  const { newArrivals = [], loading } = useHomeData();
  const scrollRef = useRef(null);

  const handleScroll = (direction) => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const offset = direction === "left" ? -clientWidth : clientWidth;
      scrollRef.current.scrollTo({ left: scrollLeft + offset, behavior: "smooth" });
    }
  };

  return (
    <section className="section-pad bg-surface">
      <Container className="flex flex-col gap-12 md:gap-14">
        {/* Header */}
        <div className="flex flex-col items-center gap-6 text-center">
          <SectionTitle
            eyebrow="Just Dropped"
            title="New Arrivals"

          />
          <motion.a
            href="#shop"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease }}
            className="inline-flex items-center gap-2 transition-all duration-300 hover:-translate-y-0.5"
            style={{
              fontSize: 11.5,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "var(--color-primary)",
              textDecoration: "none",
            }}
          >
            View All New
            <span
              style={{
                width: 24,
                height: 24,
                borderRadius: "50%",
                background: "rgba(139,92,246,0.12)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 11,
              }}
            >
              →
            </span>
          </motion.a>
        </div>

        {/* Scroll stage with edge arrows */}
        <div className="relative group/arrows">
          {/* Left Arrow */}
          <button
            onClick={() => handleScroll("left")}
            className="absolute -left-3 sm:-left-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-black/50 hover:bg-[#6C4DFF] text-white border border-white/10 flex items-center justify-center backdrop-blur-md transition-all shadow-xl active:scale-95 opacity-0 group-hover/arrows:opacity-100 max-lg:opacity-100"
            aria-label="Scroll left"
          >
            <ChevronLeft size={20} />
          </button>

          {/* Right Arrow */}
          <button
            onClick={() => handleScroll("right")}
            className="absolute -right-3 sm:-right-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white flex items-center justify-center transition-all shadow-xl active:scale-95 opacity-0 group-hover/arrows:opacity-100 max-lg:opacity-100"
            aria-label="Scroll right"
          >
            <ChevronRight size={20} />
          </button>

          {/* Scrollable single-row track
              Mobile:  w-[calc((100%-16px)/2)]    → 2 cards visible
              Tablet:  sm:w-[calc((100%-32px)/3)] → 3 cards visible
              Desktop: lg:w-[calc((100%-96px)/4)] → 4 cards visible */}
          <div
            ref={scrollRef}
            className="flex flex-row flex-nowrap overflow-x-auto gap-4 lg:gap-8 pb-6 scrollbar-none snap-x snap-mandatory scroll-smooth"
          >
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-[calc((100%-16px)/2)] sm:w-[calc((100%-32px)/3)] lg:w-[calc((100%-96px)/4)] shrink-0 snap-start"
                  >
                    <ProductCardSkeleton />
                  </div>
                ))
              : newArrivals.map((p, i) => (
                  <div
                    key={p.id}
                    className="w-[calc((100%-16px)/2)] sm:w-[calc((100%-32px)/3)] lg:w-[calc((100%-96px)/4)] shrink-0 snap-start"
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