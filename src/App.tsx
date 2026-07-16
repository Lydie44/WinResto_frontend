import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { WaiterApp } from './components/waiter/WaiterApp';

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();

  console.log("📊 App - isAuthenticated:", isAuthenticated, "isLoading:", isLoading);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0F172A]">
        <div className="text-white/60">Chargement...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage onLogin={() => window.location.reload()} />;
  }

  return <WaiterApp onBack={() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.reload();
  }} />;
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;