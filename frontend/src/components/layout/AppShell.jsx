import React, { useState, useEffect } from 'react';
import AuroraBackground from '../common/AuroraBackground';
import DesktopSidebar from './DesktopSidebar';
import TopBar from './TopBar';
import CommandPalette from './CommandPalette';
import QuickLogModal from '../dashboard/QuickLogModal';
import LevelUpModal from '../common/LevelUpModal';
import ToastContainer from '../common/ToastContainer';
import TerminalOverlay from '../hud/TerminalOverlay';
import MatrixRainOverlay from '../hud/MatrixRainOverlay';
import useEasterEgg from '../../hooks/useEasterEgg';
import { useLifeOS } from '../../context/LifeOSContext';

export default function AppShell({ children }) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);
  const { isMatrixActive, setIsMatrixActive, onLogoClick } = useEasterEgg();
  const { toasts, removeToast } = useLifeOS();

  useEffect(() => {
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
    <AuroraBackground>
        <MatrixRainOverlay
          isActive={isMatrixActive}
          onComplete={() => setIsMatrixActive(false)}
        />

        <div className="flex min-h-screen">
          <DesktopSidebar
            isCollapsed={isSidebarCollapsed}
            setIsCollapsed={setIsSidebarCollapsed}
            isMobileOpen={isMobileSidebarOpen}
            setIsMobileOpen={setIsMobileSidebarOpen}
            onLogoClick={onLogoClick}
          />

          <div className="flex-1 flex flex-col min-w-0">
            <TopBar
              onOpenSidebar={() => setIsMobileSidebarOpen(true)}
              isMatrixActive={isMatrixActive}
              setIsMatrixActive={setIsMatrixActive}
            />

            <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8 animate-in fade-in duration-300">
              {children}
            </main>
          </div>

          <CommandPalette />
          <TerminalOverlay
            isOpen={isTerminalOpen}
            onClose={() => setIsTerminalOpen(false)}
          />
          <QuickLogModal />
          <LevelUpModal />
          <ToastContainer toasts={toasts} removeToast={removeToast} />
        </div>
    </AuroraBackground>
  );
}
