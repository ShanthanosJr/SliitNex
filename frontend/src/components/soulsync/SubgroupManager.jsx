import React, { useState } from 'react';
import { useSoulSync } from '../../hooks/useSoulSync';

const SubgroupManager = ({ communityId, onClose, onCreated }) => {
    const { apiCall } = useSoulSync();
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) return;

        setIsSubmitting(true);
        try {
            const res = await apiCall('/communities/subgroups', 'POST', {
                communityId,
                name: name.trim(),
                description: description.trim()
            });
            if (res.success) {
                onCreated();
            }
        } catch (err) {
            console.error('Failed to create subgroup', err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-background/80 backdrop-blur-md animate-fade-in">
            <div className="bg-surface border border-divider w-full max-w-md p-8 shadow-strong animate-scale-in rounded-[24px]">
                <div className="flex justify-between items-center mb-8 pb-4 border-b border-divider">
                    <h2 className="font-serif text-3xl text-primary">Manifest Subgroup.</h2>
                    <button onClick={onClose} className="text-text-muted hover:text-text transition-colors">✕</button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-2 block">Subgroup Name</label>
                        <input 
                            type="text" 
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="E.g., Research Circle"
                            className="w-full bg-transparent border-b border-divider py-3 focus:outline-none focus:border-primary text-text font-light"
                        />
                    </div>

                    <div>
                        <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-2 block">Vision / Description</label>
                        <textarea 
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Describe the purpose of this subgroup..."
                            className="w-full bg-transparent border-b border-divider py-3 focus:outline-none focus:border-primary text-text font-light resize-none h-24"
                        />
                    </div>

                    <div className="pt-6 flex gap-4">
                        <button 
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 border border-divider text-[10px] font-bold uppercase tracking-widest hover:border-text transition-colors rounded-full"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit"
                            disabled={!name.trim() || isSubmitting}
                            className="flex-1 py-3 bg-primary text-background text-[10px] font-bold uppercase tracking-widest hover:shadow-strong transition-all disabled:opacity-50 rounded-full"
                        >
                            {isSubmitting ? 'Manifesting...' : 'Create Subgroup'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SubgroupManager;
