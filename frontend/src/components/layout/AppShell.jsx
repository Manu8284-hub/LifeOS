import React, { useState, useEffect } from 'react';
import AuroraBackground from '../common/AuroraBackground';
import DesktopSidebar from './DesktopSidebar';
import TopBar from './TopBar';
import MobileTabBar from './MobileTabBar';
import CommandPalette from './CommandPalette';
import QuickLogModal from '../dashboard/QuickLogModal';
import LevelUpModal from '../common/LevelUpModal';
import ToastContainer from '../common/ToastContainer';
import ScanlinesOverlay from '../hud/ScanlinesOverlay';
import ReticleCursor from '../hud/ReticleCursor';
import { SpotlightProvider } from '../hud/SpotlightProvider';
import BootSequence from '../hud/BootSequence';
import TerminalOverlay from '../hud/TerminalOverlay';
import MatrixRainOverlay from '../hud/MatrixRainOverlay';
import useEasterEgg from '../../hooks/useEasterEgg';
import { useLifeOS } from '../../context/LifeOSContext';

export default function AppShell({ children }) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [showBoot, setShowBoot] = useState(false);
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);
  const { isMatrixActive, setIsMatrixActive } = useEasterEgg();
  const { toasts, removeToast } = useLifeOS();

  useEffect(() => {
    const hasBooted = sessionStorage.getItem('lifeos_booted');
    if (!hasBooted) {
      setShowBoot(true);
    }

    // Global backtick listener for embedded terminal
    const handleKeyDown = (e) => {
      if (e.key === '`' && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
        e.preventDefault();
        setIsTerminalOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <SpotlightProvider>
      <AuroraBackground>
        {/* Holographic HUD Reticle Cursor (Desktop Only) */}
        <ReticleCursor />

        {/* Cockpit Boot Sequence (First session entry) */}
        {showBoot && <BootSequence onComplete={() => setShowBoot(false)} />}

        {/* Matrix Rain Easter Egg Overlay */}
        <MatrixRainOverlay
          isActive={isMatrixActive}
          onComplete={() => setIsMatrixActive(false)}
        />

        <div className="flex min-h-screen">
          {/* Desktop Collapsible Left Sidebar */}
          <DesktopSidebar
            isCollapsed={isSidebarCollapsed}
            setIsCollapsed={setIsSidebarCollapsed}
          />

          {/* Main Workspace Column */}
          <div className="flex-1 flex flex-col min-w-0">
            <TopBar />

            <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-[1600px] w-full mx-auto animate-in fade-in duration-300">
              {children}
            </main>
          </div>

          {/* Mobile Tab Bar */}
          <MobileTabBar />

          {/* Global Modals & Overlays */}
          <CommandPalette />
          <TerminalOverlay
            isOpen={isTerminalOpen}
            onClose={() => setIsTerminalOpen(false)}
          />
          <QuickLogModal />
          <LevelUpModal />
          <ScanlinesOverlay />
          <ToastContainer toasts={toasts} removeToast={removeToast} />
        </div>
      </AuroraBackground>
    </SpotlightProvider>
  );
}
