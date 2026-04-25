import React, { useEffect, useState } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Group, Recipe, UserProfile, OperationType } from '@/types';
import { handleFirestoreError } from '@/lib/errorHandler';
import { motion, AnimatePresence } from 'motion/react';
import { ChefHat, Search, Filter } from 'lucide-react';
import RecipeCard from './RecipeCard';

export default function RecipeFeed({ group, user }: { group: Group; user: UserProfile }) {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const q = query(
      collection(db, 'groups', group.id, 'recipes'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Recipe));
      setRecipes(docs);
      setLoading(false);
    }, (error) => handleFirestoreError(error, OperationType.LIST, `groups/${group.id}/recipes`));

    return () => unsubscribe();
  }, [group.id]);

  const filteredRecipes = recipes.filter(r => 
    r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.ingredients.some(i => i.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-brand-paper rounded-[40px] h-[400px] animate-pulse p-8 border border-zinc-100">
            <div className="w-full h-48 bg-zinc-100 rounded-3xl mb-6" />
            <div className="w-3/4 h-8 bg-zinc-100 rounded-lg mb-4" />
            <div className="w-1/2 h-6 bg-zinc-100 rounded-lg" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-brand-border">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-muted" />
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search ingredients or recipes..."
            className="w-full bg-brand-cream/50 border border-brand-border py-2 pl-10 pr-4 rounded-lg outline-none focus:ring-2 ring-brand-sage/20 text-sm italic"
          />
        </div>
        <div className="flex gap-2">
           <div className="px-4 py-2 bg-brand-sand rounded-lg flex items-center gap-2 text-brand-muted text-[10px] uppercase font-bold tracking-widest border border-brand-border">
              Join Code: <span className="font-bold font-mono text-brand-text">{group.inviteCode}</span>
           </div>
        </div>
      </div>

      {filteredRecipes.length === 0 ? (
        <div className="text-center py-24 bg-white/50 rounded-[40px] border border-dashed border-brand-border">
          <ChefHat className="w-12 h-12 text-brand-muted opacity-30 mx-auto mb-4" />
          <h3 className="text-xl font-serif italic font-bold text-brand-muted">Your cookbook is empty</h3>
          <p className="text-brand-muted mt-2 text-sm italic">Ask the AI Chef to cook up something special for the group.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-12">
          <AnimatePresence>
            {filteredRecipes.map((recipe, index) => (
              <motion.div
                key={recipe.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <RecipeCard recipe={recipe} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
