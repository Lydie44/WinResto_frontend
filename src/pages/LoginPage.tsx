import { useState } from 'react';
import { waiterApi } from '../api/waiterApi';

interface LoginPageProps {
    onLogin: () => void;
}

export const LoginPage = ({ onLogin }: LoginPageProps) => {
    const [email, setEmail] = useState('garde@gmail.com');
    const [password, setPassword] = useState('123456');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            console.log('🔑 Tentative de connexion avec:', email);
            
            const response = await waiterApi.login(email, password);
            
            console.log('📥 Réponse:', response);

            if (response.success && response.token) {
                localStorage.setItem('token', response.token);
                localStorage.setItem('user', JSON.stringify(response.user));
                console.log('✅ Token stocké, appel onLogin()');
                onLogin();
            } else {
                setError(response.message || 'Erreur de connexion');
            }
        } catch (err: any) {
            console.error('❌ Erreur:', err);
            setError(err.message || 'Erreur de connexion');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#0F172A]">
            <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-2xl">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-[#0F172A] rounded-2xl flex items-center justify-center text-3xl mx-auto mb-3">
                        🌴
                    </div>
                    <h1 className="text-2xl font-bold text-[#0F172A]">WinResto</h1>
                    <p className="text-[#64748B] text-sm mt-1">Interface Serveur</p>
                </div>

                {error && (
                    <div className="bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] p-3 rounded-xl text-sm mb-4">
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-[#0F172A] mb-1.5">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-2.5 bg-[#F1F5F9] border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                            placeholder="waiter@restaurant.com"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-[#0F172A] mb-1.5">Mot de passe</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-2.5 bg-[#F1F5F9] border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                            placeholder="••••••••"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-[#2563EB] text-white py-3 rounded-xl hover:bg-[#1D4ED8] disabled:opacity-50 transition font-medium"
                    >
                        {loading ? 'Connexion...' : 'Se connecter'}
                    </button>
                </form>

                <p className="text-center text-[#94A3B8] text-xs mt-6">
                    Service réservé aux serveurs
                </p>
            </div>
        </div>
    );
};