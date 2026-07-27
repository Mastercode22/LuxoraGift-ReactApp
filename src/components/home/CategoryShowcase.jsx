import { motion } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";
import Container from "../ui/Container";
import SectionTitle from "../ui/SectionTitle";
import { categories } from "../../data/categories";

const ease = [0.22, 1, 0.36, 1];

export default function CategoryShowcase() {
  return (
    <section id="categories" className="section-pad bg-surface dark:bg-[#0B0B12] text-ink dark:text-white transition-colors duration-500">
      <Container className="flex flex-col gap-6 md:gap-8">
        <SectionTitle 
          eyebrow="Browse Categories" 
          title="Shop by Category" 
          description="From cutting-edge electronics to timeless fashion — explore our full universe of premium products." 
        />

        {/* Category grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
          {categories.map((cat, i) => (
            <CategoryCard key={cat.id} category={cat} index={i} />
          ))}
        </div>
      </Container>
    </section>
  );
}

function CategoryCard({ category, index }) {
  return (
    <motion.a
      href="#shop"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ duration: 0.5, delay: index * 0.05, ease }}
      className="group relative flex flex-col overflow-hidden cursor-pointer neumorphic-card border border-line dark:border-white/10"
      style={{
        borderRadius: 20,
        aspectRatio: "4 / 3",
        textDecoration: "none"
      }}
    >
      {/* Image */}
      <div className="absolute inset-0 overflow-hidden bg-black/5 dark:bg-black/40">
        <img
          src={category.image}
          alt={category.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        />
      </div>

      {/* Gradient overlays */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.25) 60%, rgba(0,0,0,0.05) 100%)"
        }}
      />
      {/* Purple glow on hover */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: "linear-gradient(to top, rgba(108,77,255,0.45) 0%, transparent 60%)"
        }}
      />

      {/* Glass top badge */}
      <div className="relative p-2.5 flex justify-end z-10">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[9.5px] font-extrabold uppercase tracking-wider text-white shadow-md">
          {category.count}
        </span>
      </div>

      {/* Bottom content */}
      <div className="absolute bottom-0 left-0 right-0 p-3.5 flex flex-col gap-1 z-10">
        <h3 className="text-sm font-bold text-white tracking-tight line-clamp-1 group-hover:text-[#FFD166] transition-colors">
          {category.name}
        </h3>

        {/* Explore link */}
        <div className="flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#A855F7] group-hover:text-white transition-colors">
          <span>Explore</span>
          <FiArrowRight size={11} className="group-hover:translate-x-1 transition-transform" />
        </div>
      </div>

      {/* Purple accent border glow on hover */}
      <div
        className="absolute inset-0 rounded-[20px] opacity-0 group-hover:opacity-100 transition-opacity duration-400 pointer-events-none"
        style={{
          boxShadow: "inset 0 0 0 1.5px rgba(108,77,255,0.60)"
        }}
      />
    </motion.a>
  );
}