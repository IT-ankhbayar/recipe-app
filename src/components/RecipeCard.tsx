import React, { useState } from 'react';
import { Recipe } from '@/types';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, X, Clock, User, ChefHat } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function RecipeCard({ recipe }: { recipe: Recipe }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="group relative bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all border border-brand-border text-left w-full h-full flex flex-col active:scale-[0.98]"
      >
        <div className="relative h-48 overflow-hidden bg-brand-sand flex items-center justify-center">
          {recipe.imageUrl ? (
            <img src={recipe.imageUrl} alt={recipe.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" />
          ) : (
            <ChefHat className="w-10 h-10 text-brand-muted opacity-30" />
          )}
        </div>
        
        <div className="p-6 flex flex-col flex-1">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-serif text-xl italic font-bold leading-none text-brand-text group-hover:text-brand-sage transition-colors line-clamp-2 text-wrap pr-1">
              {recipe.title}
            </h3>
            <span className="text-[10px] text-brand-muted font-mono whitespace-nowrap ml-2">
              {new Date(recipe.createdAt?.seconds * 1000).toLocaleDateString()}
            </span>
          </div>

          <div className="text-[10px] text-brand-muted mb-4 uppercase font-bold tracking-wider">
            Saved by <span className="text-brand-sage">{recipe.authorName}</span>
          </div>
          
          <div className="mt-auto p-3 bg-brand-sand/30 rounded-xl flex items-center justify-between border border-brand-border/30">
            <div className="flex gap-1">
               <span className="px-2 py-1 bg-white border border-brand-border rounded text-[8px] font-bold uppercase tracking-tighter shadow-sm">AI Recipe</span>
            </div>
            <ChevronRight className="w-4 h-4 text-brand-muted group-hover:text-brand-sage group-hover:translate-x-1 transition-all" />
          </div>
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-brand-text/40 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative bg-brand-cream w-full max-w-5xl max-h-[90vh] rounded-[32px] shadow-3xl border border-brand-border overflow-hidden flex flex-col md:flex-row"
            >
              <button 
                onClick={() => setIsOpen(false)}
                className="absolute top-6 right-6 z-10 p-2 bg-brand-cream border border-brand-border rounded-full text-brand-text hover:bg-white transition-all shadow-xl"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-full md:w-5/12 bg-brand-sand relative min-h-[300px]">
                 {recipe.imageUrl ? (
                    <img src={recipe.imageUrl} alt={recipe.title} className="absolute inset-0 w-full h-full object-cover" />
                 ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                       <ChefHat className="w-24 h-24 text-brand-muted opacity-20" />
                    </div>
                 )}
              </div>

              <div className="flex-1 p-8 md:p-14 overflow-y-auto">
                <div className="mb-10">
                  <div className="text-[10px] uppercase tracking-widest text-brand-muted font-bold mb-4 flex items-center gap-2">
                     <span className="w-4 h-px bg-brand-border" />
                     Added by {recipe.authorName}
                  </div>
                  <h3 className="text-5xl font-serif font-bold italic leading-tight text-brand-text mb-2">{recipe.title}</h3>
                </div>

                <div className="space-y-12">
                  <section>
                    <h4 className="text-[10px] uppercase tracking-widest font-black text-brand-sage mb-6 italic">The Essentials</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {recipe.ingredients.map((ing, i) => (
                        <div key={i} className="flex items-center gap-3 p-4 bg-white rounded-xl border border-brand-border text-sm text-brand-text italic">
                          <div className="w-1 h-1 rounded-full bg-brand-sage" />
                          {ing}
                        </div>
                      ))}
                    </div>
                  </section>

                  <section>
                    <h4 className="text-[10px] uppercase tracking-widest font-black text-brand-sage mb-6 italic">The Ritual</h4>
                    <div className="markdown-body text-brand-text text-base leading-relaxed opacity-90">
                      <ReactMarkdown>{recipe.instructions}</ReactMarkdown>
                    </div>
                  </section>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
