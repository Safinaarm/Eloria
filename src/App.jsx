import React, { useState } from 'react';
import { useStorage } from './context/StorageContext';
import Navbar from './components/layout/Navbar';
import BottomNav from './components/layout/BottomNav';
import Footer from './components/layout/Footer';
import NotificationToast from './components/common/NotificationToast';
import VoteModal from './components/common/VoteModal';
import AuthModal from './components/common/AuthModal';

// User Views
import HomeView from './views/user/HomeView';
import BookVotingView from './views/user/BookVotingView';
import MusicVotingView from './views/user/MusicVotingView';
import ShopBallotView from './views/user/ShopBallotView';
import MyWalletView from './views/user/MyWalletView';
import VotingResultView from './views/user/VotingResultView';

// Admin View
import AdminLayout from './views/admin/AdminLayout';

export default function App() {
  const { viewMode, isLoggedIn, openAuthModal } = useStorage();
  const [currentView, setCurrentView] = useState('home');
  
  // Vote Modal State
  const [voteModalOpen, setVoteModalOpen] = useState(false);
  const [activeNominee, setActiveNominee] = useState(null);
  const [activeType, setActiveType] = useState('book'); // 'book' or 'music'

  const handleOpenVoteModal = (nominee, type) => {
    // If user is guest, trigger auth modal first!
    if (!isLoggedIn) {
      openAuthModal('login', () => {
        setActiveNominee(nominee);
        setActiveType(type);
        setVoteModalOpen(true);
      });
      return;
    }

    setActiveNominee(nominee);
    setActiveType(type);
    setVoteModalOpen(true);
  };

  const handleOpenShop = () => {
    setVoteModalOpen(false);
    setCurrentView('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (viewId) => {
    setCurrentView(viewId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // If Admin Portal is active
  if (viewMode === 'admin') {
    return (
      <div className="min-h-screen bg-[#11192C] text-slate-100">
        <AdminLayout />
        <NotificationToast />
        <AuthModal />
      </div>
    );
  }

  // User Views with Dark & Light Mode support + Mobile App Bottom Navigation
  return (
    <div className="min-h-screen transition-colors duration-300 dark:bg-[#141E33] bg-slate-50 dark:text-slate-100 text-slate-800 flex flex-col justify-between">
      
      {/* Top Navbar */}
      <Navbar currentView={currentView} setCurrentView={handleNavigate} />

      {/* Main Content Router with padding for Mobile Bottom Dock */}
      <main className="flex-1 pb-24 lg:pb-0">
        {currentView === 'home' && (
          <HomeView
            onNavigate={handleNavigate}
            onVoteSelect={handleOpenVoteModal}
          />
        )}

        {currentView === 'books' && (
          <BookVotingView
            onVoteSelect={handleOpenVoteModal}
          />
        )}

        {currentView === 'music' && (
          <MusicVotingView
            onVoteSelect={handleOpenVoteModal}
          />
        )}

        {currentView === 'shop' && (
          <ShopBallotView
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'wallet' && (
          <MyWalletView
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'leaderboard' && (
          <VotingResultView
            onVoteSelect={handleOpenVoteModal}
          />
        )}
      </main>

      {/* Mobile Bottom App Navigation Bar (App-like Dock) */}
      <BottomNav currentView={currentView} setCurrentView={handleNavigate} />

      {/* Global Vote Modal */}
      <VoteModal
        isOpen={voteModalOpen}
        nominee={activeNominee}
        type={activeType}
        onClose={() => setVoteModalOpen(false)}
        onOpenShop={handleOpenShop}
      />

      {/* Global Auth Modal (Login & Register) */}
      <AuthModal />

      {/* Toast Notification */}
      <NotificationToast />

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />

    </div>
  );
}
