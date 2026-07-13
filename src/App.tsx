import { useState } from "react";
import { LoginPage } from "./pages/LoginPage";
import { WaiterApp } from "./components/waiter/WaiterApp";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  console.log("📊 App - isAuthenticated:", isAuthenticated);

  if (!isAuthenticated) {
    return <LoginPage onLogin={() => {
      console.log("✅ onLogin appelé !");
      setIsAuthenticated(true);
    }} />;
  }

  console.log("🌴 Affichage WaiterApp");
  return <WaiterApp onBack={() => {
    console.log("🔙 Déconnexion");
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
  }} />;
}

export default App;