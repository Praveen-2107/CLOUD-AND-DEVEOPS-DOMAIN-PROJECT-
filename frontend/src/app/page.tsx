'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import TopBar from '@/components/TopBar';
import DashboardView from '@/components/views/DashboardView';
import UploadView from '@/components/views/UploadView';
import AuditView from '@/components/views/AuditView';
import DetectionView from '@/components/views/DetectionView';
import PurificationView from '@/components/views/PurificationView';

export type NavSection = 'dashboard' | 'upload' | 'audit' | 'detection' | 'purification';

export default function Home() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [lastDatasetId, setLastDatasetId] = useState<number | null>(null);

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return <DashboardView onNavigate={setActiveSection} />;
      case 'upload':
        return (
          <UploadView
            onUploaded={(id) => {
              setLastDatasetId(id);
              setActiveSection('detection');
            }}
          />
        );
      case 'detection':
        return (
          <DetectionView
            datasetId={lastDatasetId}
            onPurify={() => setActiveSection('purification')}
          />
        );
      case 'purification':
        return <PurificationView datasetId={lastDatasetId} />;
      case 'audit':
        return <AuditView />;
      default:
        return <DashboardView onNavigate={setActiveSection} />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar active={activeSection} onNavigate={setActiveSection} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
