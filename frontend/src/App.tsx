import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Layout from './components/Layout';
import MobileVerification from './components/MobileVerification';
import VisitForm from './components/VisitForm';
import VisitHistory from './components/VisitHistory';

const queryClient = new QueryClient();

function AppContent() {
  const [verifiedMobile, setVerifiedMobile] = useState<string | null>(null);
  const [clientName, setClientName] = useState<string>('');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleVerificationSuccess = (mobile: string, name: string) => {
    setVerifiedMobile(mobile);
    setClientName(name);
  };

  const handleLogout = () => {
    setVerifiedMobile(null);
    setClientName('');
    setRefreshTrigger(0);
  };

  const handleVisitAdded = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <Layout onLogout={verifiedMobile ? handleLogout : undefined} clientName={clientName}>
      {!verifiedMobile ? (
        <MobileVerification onSuccess={handleVerificationSuccess} />
      ) : (
        <div className="space-y-8">
          <VisitForm mobileNumber={verifiedMobile} onVisitAdded={handleVisitAdded} />
          <VisitHistory mobileNumber={verifiedMobile} refreshTrigger={refreshTrigger} />
        </div>
      )}
    </Layout>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}

