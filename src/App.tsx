import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { auth, db } from './lib/firebase';
import { UserProfile, Group, OperationType } from './types';
import { handleFirestoreError } from './lib/errorHandler';
import { ChefHat, LogOut, Users, BookOpen, PlusCircle, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import RecipeFeed from './components/RecipeFeed';
import AiChef from './components/AiChef';
import GroupSetup from './components/GroupSetup';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [group, setGroup] = useState<Group | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'feed' | 'chef'>('feed');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      if (firebaseUser) {
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          let profile: UserProfile;

          if (userDoc.exists()) {
            profile = { id: firebaseUser.uid, ...userDoc.data() } as UserProfile;
          } else {
            profile = {
              id: firebaseUser.uid,
              displayName: firebaseUser.displayName || 'Anonymous Chef',
              photoURL: firebaseUser.photoURL || '',
              email: firebaseUser.email || '',
            };
            await setDoc(doc(db, 'users', firebaseUser.uid), {
              displayName: profile.displayName,
              photoURL: profile.photoURL,
              email: profile.email,
            });
          }
          setUser(profile);

          // If user has a group, subscribe to it
          if (profile.groupId) {
            onSnapshot(doc(db, 'groups', profile.groupId), (doc) => {
              if (doc.exists()) {
                setGroup({ id: doc.id, ...doc.data() } as Group);
              }
            }, (error) => handleFirestoreError(error, OperationType.GET, `groups/${profile.groupId}`));
          } else {
            setGroup(null);
          }
        } catch (error) {
          console.error("Auth initialization error:", error);
        }
      } else {
        setUser(null);
        setGroup(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const handleLogout = () => signOut(auth);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-cream">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
        >
          <ChefHat className="w-12 h-12 text-brand-sage opacity-50" />
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-brand-cream relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-sage rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-brand-sage rounded-full blur-3xl opacity-50" />
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center z-10 max-w-md"
        >
          <div className="mb-8 flex justify-center">
            <div className="w-20 h-20 bg-brand-sage rounded-2xl flex items-center justify-center shadow-xl shadow-brand-sage/20">
              <ChefHat className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-6xl mb-4 font-serif font-bold italic tracking-tight text-brand-text">Culinary Atelier</h1>
          <p className="text-brand-muted mb-12 text-lg leading-relaxed italic">
            Your group's private cookbook. Collaborate, discover, and let the AI Chef inspire your next meal.
          </p>
          <button
            onClick={handleLogin}
            className="w-full bg-brand-sage text-white px-8 py-4 rounded-xl font-bold shadow-lg shadow-brand-sage/10 hover:bg-brand-sage/90 transition-all flex items-center justify-center gap-3 active:scale-95"
          >
            <Users className="w-5 h-5" />
            Continue with Google
          </button>
        </motion.div>
      </div>
    );
  }

  if (!group) {
    return <GroupSetup user={user} onGroupJoined={() => window.location.reload()} />;
  }

  return (
    <div className="min-h-screen bg-brand-cream text-brand-text pb-20 md:pb-0 md:pl-64 flex">
      {/* Sidebar navigation */}
      <nav className="fixed bottom-0 left-0 w-full md:w-64 md:h-full bg-brand-sand border-t md:border-t-0 md:border-r border-brand-border z-50 flex md:flex-col items-stretch p-6 gap-6">
        <div className="hidden md:flex items-center gap-2 mb-8">
          <div className="w-8 h-8 bg-brand-sage rounded-lg flex items-center justify-center text-white font-serif italic font-bold">A</div>
          <h1 className="text-xl font-serif font-bold italic tracking-tight">The Atelier</h1>
        </div>
        
        <div className="flex-1 flex md:flex-col items-center md:items-stretch justify-around md:justify-start gap-2">
          <div className="hidden md:block text-[10px] uppercase font-bold tracking-widest text-brand-muted px-2 mb-2">Explore</div>
          <NavItem 
            active={activeTab === 'feed'} 
            onClick={() => setActiveTab('feed')} 
            icon={<BookOpen className="w-5 h-5" />}
            label="Cookbook"
          />
          
          <NavItem 
            active={activeTab === 'chef'} 
            onClick={() => setActiveTab('chef')} 
            icon={<Sparkles className="w-5 h-5" />}
            label="AI Chef"
          />
        </div>

        <div className="md:mt-auto space-y-4">
          <div className="hidden md:block p-4 bg-brand-border/40 rounded-xl border border-brand-border">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-xs font-bold border border-brand-border">
                {user.displayName[0]}
              </div>
              <div className="text-sm font-bold truncate">{user.displayName}</div>
            </div>
            <button 
              onClick={handleLogout}
              className="text-[10px] uppercase font-heavy tracking-tighter text-brand-muted hover:text-red-500 cursor-pointer flex items-center gap-1 font-bold"
            >
              Sign Out <LogOut className="w-3 h-3" />
            </button>
          </div>
          <button className="md:hidden p-3 text-brand-muted" onClick={handleLogout}><LogOut className="w-6 h-6" /></button>
        </div>
      </nav>

      <main className="flex-1 flex flex-col min-h-screen">
        <header className="sticky top-0 h-16 border-b border-brand-border px-8 flex items-center justify-between bg-white/5 backdrop-blur-md z-40">
          <h2 className="text-lg font-serif italic">{group.name}</h2>
          <div className="flex gap-4">
            <button className="text-xs font-bold uppercase tracking-tight px-4 py-2 border border-brand-border rounded-full hover:bg-white transition-colors">
              Invite
            </button> 
            <button 
              onClick={() => setActiveTab('chef')}
              className="text-xs font-bold uppercase tracking-tight px-4 py-2 bg-brand-accent text-white rounded-full shadow-sm shadow-amber-900/10 active:scale-95"
            >
              New Recipe
            </button>
          </div>
        </header>

        <div className="p-4 md:p-12 max-w-6xl mx-auto w-full">
          <AnimatePresence mode="wait">
            {activeTab === 'feed' ? (
              <motion.div
                key="feed"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <RecipeFeed group={group} user={user} />
              </motion.div>
            ) : (
              <motion.div
                key="chef"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <AiChef group={group} user={user} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function NavItem({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode, label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all group ${
        active ? 'bg-brand-border text-brand-text' : 'text-brand-text/70 hover:bg-brand-border/50'
      }`}
    >
      <span className={active ? 'text-brand-sage' : 'text-brand-muted'}>{icon}</span>
      <span className="md:block">{label}</span>
    </button>
  );
}
