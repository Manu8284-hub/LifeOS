import React from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { useLifeOS } from '../../context/LifeOSContext';
import { Trophy, Sparkles } from 'lucide-react';

export default function LevelUpModal() {
  const { levelUpModal, setLevelUpModal } = useLifeOS();

  if (!levelUpModal) return null;

  return (
    <Modal
      isOpen={Boolean(levelUpModal)}
      onClose={() => setLevelUpModal(null)}
      maxWidth="max-w-sm"
      className="text-center"
    >
      <div className="py-4 flex flex-col items-center">
        <div className="relative mb-5">
          <div className="h-24 w-24 rounded-full bg-gradient-to-tr from-primary via-purple-500 to-secondary p-1 shadow-glow animate-pulse">
            <div className="h-full w-full rounded-full bg-surface-elevated flex items-center justify-center">
              <Trophy className="h-12 w-12 text-warm" />
            </div>
          </div>
          <Sparkles className="absolute -top-1 -right-1 h-7 w-7 text-secondary animate-bounce" />
        </div>

        <span className="text-xs font-mono uppercase tracking-widest text-primary font-bold">
          Level Ascended!
        </span>
        <h3 className="text-3xl font-extrabold font-heading text-text mt-1">
          Level {levelUpModal.newLevel}
        </h3>
        <p className="text-xs text-muted mt-2 max-w-xs leading-relaxed">
          Your daily discipline and consistency just paid off. You have crossed the XP threshold into higher cognitive stamina!
        </p>

        <div className="mt-6 w-full">
          <Button
            variant="primary"
            className="w-full"
            onClick={() => setLevelUpModal(null)}
          >
            Claim & Continue
          </Button>
        </div>
      </div>
    </Modal>
  );
}
