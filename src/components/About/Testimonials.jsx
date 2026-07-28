import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Container from '../ui/Container';
import { FiStar } from 'react-icons/fi';
import { fetchTestimonials } from "../../services/homepageService";

export default function Testimonials() {
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    let isMounted = true;
    fetchTestimonials().then(data => {
      if (isMounted) setReviews(data || []);
    });
    return () => { isMounted = false; };
  }, []);

  return <section className="py-24 bg-deals-banner text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-black/40"></div>
      <Container className="relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-serif italic mb-4">Client Expressi</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {reviews.slice(0,3).map((rev, idx) => <motion.div key={rev.id || rev.name} initial={{
          opacity: 0,
          scale: 0.95
        }} whileInView={{
          opacity: 1,
          scale: 1
        }} viewport={{
          once: true
        }} transition={{
          delay: idx * 0.2,
          duration: 0.6
        }} className="bg-white/10 backdrop-blur-md p-8 rounded-card border border-white/20">
              <div className="flex gap-1 text-accent mb-4">
                {[...Array(5)].map((_, i) => <FiStar key={i} fill="currentColor" />)}
              </div>
              <p className="text-white/90 italic font-serif text-lg leading-relaxed mb-6">"{rev.comment}"</p>
              <p className="font-semibold tracking-wide text-sm uppercase">— {rev.name}</p>
            </motion.div>)}
        </div>
      </Container>
    </section>;
}