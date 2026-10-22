import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { HomeDashboard } from './components/HomeDashboard';
import { ChallengeCatalog } from './components/ChallengeCatalog';
import { AnalyticsView } from './components/AnalyticsView';
import { MuraqabaToolbox } from './components/MuraqabaToolbox';
import { SettingsView } from './components/SettingsView';
import { LanguageModal } from './components/LanguageModal';
import { PillarModal } from './components/PillarModal';
import { MuhasabaWizard } from './components/MuhasabaWizard';
import { NotificationToastContainer } from './components/NotificationToastContainer';
import { PillarType } from './types';

const MainAppContent: React.FC = () => {
  const { direction } = useApp();
  const [currentView, setCurrentView] = useState<'dashboard' | 'catalog' | 'analytics' | 'muraqaba' | 'settings'>('dashboard');

  // Modals state
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);
  const [activePillarModal, setActivePillarModal] = useState<PillarType | null>(null);
  const [pillarTargetDay, setPillarTargetDay] = useState<number | undefined>(undefined);
  const [pillarTargetProgramId, setPillarTargetProgramId] = useState<string | undefined>(undefined);
  const [isMuhasabaWizardOpen, setIsMuhasabaWizardOpen] = useState(false);
  const [muhasabaTargetDay, setMuhasabaTargetDay] = useState<number | undefined>(undefined);
  const [muhasabaTargetProgramId, setMuhasabaTargetProgramId] = useState<string | undefined>(undefined);

  const handleOpenPillar = (pillar: PillarType, dayNumber?: number, programId?: string) => {
    setPillarTargetDay(dayNumber);
    setPillarTargetProgramId(programId);
    setActivePillarModal(pillar);
  };

  const handleClosePillar = () => {
    setActivePillarModal(null);
    setPillarTargetDay(undefined);
    setPillarTargetProgramId(undefined);
  };

  const handleOpenMuhasabaForDay = (dayNumber?: number, programId?: string) => {
    setMuhasabaTargetDay(dayNumber);
    setMuhasabaTargetProgramId(programId);
    setIsMuhasabaWizardOpen(true);
  };

  const handleCloseMuhasabaWizard = () => {
    setIsMuhasabaWizardOpen(false);
    setMuhasabaTargetDay(undefined);
    setMuhasabaTargetProgramId(undefined);
  };

  return (
    <div 
      dir={direction}
      className="min-h-screen bg-[#0D1117] text-slate-100 antialiased selection:bg-emerald-500 selection:text-black flex flex-col justify-between"
    >
      {/* Floating in-app notifications and alarms */}
      <NotificationToastContainer />

      {/* Top Bar Navigation */}
      <Navbar 
        currentView={currentView}
        setCurrentView={setCurrentView}
        onOpenLanguageModal={() => setIsLanguageModalOpen(true)} 
        onOpenMuhasabaWizard={() => handleOpenMuhasabaForDay(undefined, undefined)}
        onOpenSettings={() => setCurrentView('settings')}
      />

      {/* Main View Area - padded at bottom for mobile navigation */}
      <main className="flex-1 pb-24 sm:pb-20 lg:pb-12">
        {currentView === 'dashboard' && (
          <HomeDashboard
            onOpenPillar={(pillar) => handleOpenPillar(pillar)}
            onOpenMuhasabaWizard={() => handleOpenMuhasabaForDay(undefined, undefined)}
            onOpenMuhasabaForDay={(dayNumber, progId) => handleOpenMuhasabaForDay(dayNumber, progId)}
            onNavigateToCatalog={() => setCurrentView('catalog')}
            onNavigateToAnalytics={() => setCurrentView('analytics')}
            onNavigateToMuraqaba={() => setCurrentView('muraqaba')}
          />
        )}

        {currentView === 'catalog' && (
          <ChallengeCatalog 
            onChallengeSelected={() => setCurrentView('dashboard')}
          />
        )}

        {currentView === 'analytics' && (
          <AnalyticsView 
            onOpenMuhasabaForDay={(dayNumber, progId) => handleOpenMuhasabaForDay(dayNumber, progId)}
            onOpenPillarForDay={(pillar, dayNumber, progId) => handleOpenPillar(pillar, dayNumber, progId)}
          />
        )}

        {currentView === 'muraqaba' && (
          <MuraqabaToolbox />
        )}

        {currentView === 'settings' && (
          <SettingsView 
            onOpenLanguageModal={() => setIsLanguageModalOpen(true)}
          />
        )}
      </main>

      {/* Modals & Wizards */}
      <LanguageModal
        isOpen={isLanguageModalOpen}
        onClose={() => setIsLanguageModalOpen(false)}
      />

      <PillarModal
        pillar={activePillarModal}
        targetDayNumber={pillarTargetDay}
        targetProgramId={pillarTargetProgramId}
        onClose={handleClosePillar}
        onOpenMuhasabaWizard={(dayNumber, progId) => handleOpenMuhasabaForDay(dayNumber, progId)}
      />

      <MuhasabaWizard
        isOpen={isMuhasabaWizardOpen}
        onClose={handleCloseMuhasabaWizard}
        targetDayNumber={muhasabaTargetDay}
        targetProgramId={muhasabaTargetProgramId}
      />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}

export default App;
