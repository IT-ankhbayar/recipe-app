import React, { useState } from 'react';
import { doc, setDoc, updateDoc, collection, query, where, getDocs, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { UserProfile, OperationType } from '@/types';
import { handleFirestoreError } from '@/lib/errorHandler';
import { motion } from 'motion/react';
import { Users, Plus, Hash, ArrowRight } from 'lucide-react';

export default function GroupSetup({ user, onGroupJoined }: { user: UserProfile; onGroupJoined: () => void }) {
  const [mode, setMode] = useState<'selection' | 'create' | 'join'>('selection');
  const [name, setName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async () => {
    if (!name.trim()) return;
    setLoading(true);
    setError('');
    
    try {
      const gId = crypto.randomUUID();
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      
      const groupData = {
        name,
        inviteCode: code,
        createdBy: user.id,
        createdAt: serverTimestamp(),
      };
      
      await setDoc(doc(db, 'groups', gId), groupData);
      await updateDoc(doc(db, 'users', user.id), {
        groupId: gId
      });
      onGroupJoined();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'groups');
      setError('Failed to create group');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (inviteCode.length !== 6) return;
    setLoading(true);
    setError('');
    
    try {
      const q = query(collection(db, 'groups'), where('inviteCode', '==', inviteCode.toUpperCase()));
      const snap = await getDocs(q);
      
      if (snap.empty) {
        setError('Invalid invite code');
        setLoading(false);
        return;
      }
      
      const groupDoc = snap.docs[0];
      await updateDoc(doc(db, 'users', user.id), {
        groupId: groupDoc.id
      });
      onGroupJoined();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'users');
      setError('Failed to join group');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-brand-cream">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white p-10 rounded-[32px] shadow-sm max-w-md w-full border border-brand-border"
      >
        <div className="mb-10 text-center">
          <div className="w-16 h-16 bg-brand-sage/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-brand-sage">
            <Users className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-serif font-bold italic mb-3 text-brand-text">Welcome, {user.displayName.split(' ')[0]}</h2>
          <p className="text-brand-muted text-sm italic">Every atelier needs a guild. Create one or join an existing group.</p>
        </div>

        {mode === 'selection' && (
          <div className="space-y-4">
            <SelectionCard 
              onClick={() => setMode('create')}
              icon={<Plus className="w-5 h-5" />}
              title="Start a New Atelier"
              description="Create a private space for your friends and family."
            />
            <SelectionCard 
              onClick={() => setMode('join')}
              icon={<Hash className="w-5 h-5" />}
              title="Join via Invite Code"
              description="Enter a 6-digit code to access a shared cookbook."
            />
          </div>
        )}

        {mode === 'create' && (
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-brand-muted font-bold">Group Name</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. The Sunday Supper Club"
                className="w-full bg-brand-sand/50 border border-brand-border p-4 rounded-xl outline-none focus:ring-2 ring-brand-sage/20 transition-all font-serif italic"
              />
            </div>
            <button 
              onClick={handleCreate}
              disabled={loading || !name.trim()}
              className="w-full bg-brand-sage text-white p-4 rounded-xl font-bold uppercase tracking-widest text-xs shadow-md shadow-brand-sage/20 hover:bg-brand-sage/90 transition-all disabled:opacity-50"
            >
              {loading ? 'Establishing...' : 'Establish Atelier'}
            </button>
            <button onClick={() => setMode('selection')} className="w-full text-brand-muted text-[10px] uppercase tracking-widest font-bold">Go Back</button>
          </div>
        )}

        {mode === 'join' && (
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-brand-muted font-bold">Invite Code</label>
              <input 
                type="text" 
                maxLength={6}
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                placeholder="E.G. AB12CD"
                className="w-full bg-brand-sand/50 border border-brand-border p-4 rounded-xl outline-none focus:ring-2 ring-brand-sage/20 transition-all text-center text-2xl font-mono tracking-widest"
              />
            </div>
            {error && <p className="text-red-500 text-xs text-center font-bold bg-red-50 p-3 rounded-xl">{error}</p>}
            <button 
              onClick={handleJoin}
              disabled={loading || inviteCode.length !== 6}
              className="w-full bg-brand-sage text-white p-4 rounded-xl font-bold uppercase tracking-widest text-xs shadow-md shadow-brand-sage/20 hover:bg-brand-sage/90 transition-all disabled:opacity-50"
            >
              {loading ? 'Entering...' : 'Enter Atelier'}
            </button>
            <button onClick={() => setMode('selection')} className="w-full text-brand-muted text-[10px] uppercase tracking-widest font-bold">Go Back</button>
          </div>
        )}
      </motion.div>
    </div>
  );
}

function SelectionCard({ icon, title, description, onClick }: { icon: any, title: string, description: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="w-full p-6 bg-brand-sand/30 hover:bg-brand-sand/60 border border-brand-border/50 rounded-2xl text-left transition-all group active:scale-[0.98]"
    >
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-white border border-brand-border rounded-lg flex items-center justify-center text-brand-text group-hover:text-brand-sage transition-colors">
          {icon}
        </div>
        <div>
          <h4 className="font-serif italic font-bold text-lg mb-1">{title}</h4>
          <p className="text-brand-muted text-xs italic">{description}</p>
        </div>
        <ArrowRight className="w-4 h-4 text-brand-muted ml-auto group-hover:text-brand-sage group-hover:translate-x-1 transition-all" />
      </div>
    </button>
  );
}
