import React, { useState } from 'react';
import { generateRecipe, generateRecipeImage } from '@/services/gemini';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { UserProfile, Group, OperationType } from '@/types';
import { handleFirestoreError } from '@/lib/errorHandler';
import { Sparkles, Loader2, Save, RefreshCw, ChefHat, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';

export default function AiChef({ group, user }: { group: Group; user: UserProfile }) {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [recipe, setRecipe] = useState<any | null>(null);
  const [recipeImage, setRecipeImage] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setRecipe(null);
    setRecipeImage(null);
    setSaved(false);
    
    try {
      const result = await generateRecipe(prompt);
      setRecipe(result);
      
      // Generate image in background
      const img = await generateRecipeImage(result.title);
      setRecipeImage(img);
    } catch (err) {
      console.error("AI Generation error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!recipe) return;
    setSaving(true);
    
    try {
      await addDoc(collection(db, 'groups', group.id, 'recipes'), {
        title: recipe.title,
        ingredients: recipe.ingredients,
        instructions: recipe.instructions,
        imageUrl: recipeImage,
        groupId: group.id,
        createdBy: user.id,
        authorName: user.displayName,
        createdAt: serverTimestamp(),
      });
      setSaved(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `groups/${group.id}/recipes`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-12">
      <section className="bg-brand-sage rounded-3xl p-8 text-white shadow-xl shadow-brand-sage/10 relative overflow-hidden">
        <div className="absolute -top-4 -right-4 w-48 h-48 bg-white/10 rounded-full blur-3xl opacity-50 transition-transform group-hover:scale-110" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-2xl">✨</span>
            <h3 className="text-2xl font-serif italic font-bold">Ask the AI Chef</h3>
          </div>
          <p className="text-base text-white/80 mb-8 leading-relaxed max-w-2xl italic">
            Describe the ingredients you have or a theme (e.g. "Mediterranean Picnic") and I'll craft a unique recipe for your group.
          </p>

          <div className="relative group/input">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="I have: stale sourdough, cherry tomatoes, basil, and a block of feta..."
              className="w-full bg-white/10 border border-white/20 rounded-2xl p-6 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-white/30 transition-all min-h-[140px] text-lg resize-none mb-6"
            />
            <button
              onClick={handleGenerate}
              disabled={loading || !prompt.trim()}
              className="w-full py-4 bg-white text-brand-sage font-bold rounded-2xl hover:bg-brand-cream transition-all shadow-lg shadow-black/5 disabled:opacity-50 active:scale-[0.98] flex items-center justify-center gap-3"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5 font-bold" />}
              {loading ? 'Consulting Chef...' : 'Generate Magic Recipe'}
            </button>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {recipe && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-[40px] overflow-hidden shadow-sm border border-brand-border"
          >
            <div className="grid md:grid-cols-2">
              <div className="relative min-h-[400px] bg-brand-sand flex items-center justify-center">
                {recipeImage ? (
                  <img src={recipeImage} alt={recipe.title} className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <div className="text-center p-8">
                     <ChefHat className="w-16 h-16 text-brand-muted mx-auto mb-4 animate-pulse" />
                     <p className="text-brand-muted font-serif italic">Plating your dish...</p>
                  </div>
                )}
                <div className="absolute top-6 left-6 flex gap-2">
                  <span className="bg-white/90 backdrop-blur px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest text-brand-text shadow-sm border border-brand-border">
                    {recipe.theme}
                  </span>
                </div>
              </div>

              <div className="p-8 md:p-12">
                <div className="flex justify-between items-start mb-8">
                  <h2 className="text-4xl font-serif italic font-bold leading-tight text-brand-text">{recipe.title}</h2>
                  <div className="flex gap-2">
                    {!saved ? (
                      <button 
                        onClick={handleSave}
                        disabled={saving}
                        className="px-6 py-3 bg-brand-accent text-white rounded-full font-bold text-xs uppercase tracking-widest shadow-sm shadow-amber-900/20 active:scale-95 transition-all flex items-center gap-2"
                      >
                        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Save Recipe
                      </button>
                    ) : (
                      <div className="px-6 py-3 bg-brand-sage text-white rounded-full font-bold text-xs uppercase tracking-widest shadow-sm flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        Saved
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-10">
                  <div>
                    <h4 className="text-[10px] uppercase tracking-widest text-brand-muted font-bold mb-6">Ingredients</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {recipe.ingredients.map((ing: string, i: number) => (
                        <div key={i} className="flex items-center gap-3 text-brand-text text-sm bg-brand-sand/50 p-3 rounded-lg border border-brand-border">
                          <div className="w-1.5 h-1.5 rounded-full bg-brand-sage" />
                          {ing}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-[10px] uppercase tracking-widest text-brand-muted font-bold mb-4">The Process</h4>
                    <div className="markdown-body text-brand-text opacity-90 text-sm">
                      <ReactMarkdown>{recipe.instructions}</ReactMarkdown>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
