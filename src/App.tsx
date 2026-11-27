import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell, ToastContainer } from './components/AppShell';
import { CreatorDashboard } from './components/CreatorDashboard';
import { LoginView } from './components/LoginView';
import { ManagerAnalyticsView } from './components/ManagerAnalyticsView';
import { MealManagementView } from './components/MealManagementView';
import { RateMealView } from './components/RateMealView';
import { ReviewsView } from './components/ReviewsView';
import { SettingsView } from './components/SettingsView';
import { StudentDashboard } from './components/StudentDashboard';
import { UserManagementView } from './components/UserManagementView';

const ActiveWorkspace: React.FC = () => {
  const { user, activeSection } = useApp();

  if (!user) {
    return <LoginView />;
  }

  const renderSection = () => {
    if (activeSection === 'reviews') {
      return <ReviewsView />;
    }
    if (activeSection === 'settings') {
      return <SettingsView />;
    }

    if (user.role === 'STUDENT') {
      if (activeSection === 'rate') {
        return <RateMealView />;
      }
      return <StudentDashboard />;
    }

    if (user.role === 'MANAGER') {
      if (activeSection === 'analytics') {
        return <ManagerAnalyticsView mode="analytics" />;
      }
      if (activeSection === 'meals') {
        return <MealManagementView />;
      }
      return <ManagerAnalyticsView mode="dashboard" />;
    }

    // CREATOR
    if (activeSection === 'users') {
      return <UserManagementView />;
    }
    if (activeSection === 'meals') {
      return <MealManagementView />;
    }
    if (activeSection === 'analytics') {
      return <ManagerAnalyticsView mode="analytics" />;
    }
    return <CreatorDashboard />;
  };

  return <AppShell>{renderSection()}</AppShell>;
};

export default function App() {
  return (
    <AppProvider>
      <ActiveWorkspace />
      <ToastContainer />
    </AppProvider>
  );
}
