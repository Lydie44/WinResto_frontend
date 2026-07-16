import { useState } from 'react';
import { waiterApi } from '../api/waiterApi';

interface LoginPageProps {
    onLogin: () => void;
}

export const LoginPage = ({ onLogin }: LoginPageProps) => {
    const [isRegister, setIsRegister] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const [loginEmail, setLoginEmail] = useState('garde@gmail.com');
    const [loginPassword, setLoginPassword] = useState('123456');

    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [phone, setPhone] = useState('');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        setLoading(true);

        try {
            const response = await waiterApi.login(loginEmail, loginPassword);
            if (response.success && response.token) {
                localStorage.setItem('token', response.token);
                localStorage.setItem('user', JSON.stringify(response.user));
                onLogin();
            } else {
                setError(response.message || 'Erreur de connexion');
            }
        } catch (err: any) {
            setError(err.message || 'Erreur de connexion');
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        setLoading(true);

        try {
            const response = await waiterApi.register({
                first_name: firstName,
                last_name: lastName,
                email: email,
                password: password,
                phone: phone || ''
            });

            if (response.success && response.token) {
                localStorage.setItem('token', response.token);
                localStorage.setItem('user', JSON.stringify(response.user));
                setSuccessMessage('✅ Inscription réussie !');
                setTimeout(() => onLogin(), 1500);
            } else {
                setError(response.message || 'Erreur d\'inscription');
            }
        } catch (err: any) {
            setError(err.message || 'Erreur d\'inscription');
        } finally {
            setLoading(false);
        }
    };

    // STYLES INLINE
    const styles = {
        container: {
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#0F172A',
            padding: '16px',
        },
        card: {
            backgroundColor: 'white',
            padding: '32px',
            borderRadius: '16px',
            maxWidth: '400px',
            width: '100%',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
        },
        logo: {
            textAlign: 'center' as const,
            marginBottom: '32px',
        },
        logoIcon: {
            width: '64px',
            height: '64px',
            backgroundColor: '#0F172A',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '32px',
            margin: '0 auto 12px',
        },
        title: {
            fontSize: '24px',
            fontWeight: 'bold',
            color: '#0F172A',
        },
        subtitle: {
            color: '#64748B',
            fontSize: '14px',
            marginTop: '4px',
        },
        success: {
            backgroundColor: '#ECFDF5',
            border: '1px solid #A7F3D0',
            color: '#059669',
            padding: '12px',
            borderRadius: '12px',
            fontSize: '14px',
            marginBottom: '16px',
        },
        error: {
            backgroundColor: '#FEF2F2',
            border: '1px solid #FECACA',
            color: '#DC2626',
            padding: '12px',
            borderRadius: '12px',
            fontSize: '14px',
            marginBottom: '16px',
        },
        form: {
            display: 'flex',
            flexDirection: 'column' as const,
            gap: '16px',
        },
        label: {
            display: 'block',
            fontSize: '14px',
            fontWeight: '500',
            color: '#0F172A',
            marginBottom: '6px',
        },
        input: {
            width: '100%',
            padding: '10px 16px',
            backgroundColor: '#F1F5F9',
            border: '1px solid #E5E7EB',
            borderRadius: '12px',
            fontSize: '14px',
            outline: 'none',
        },
        inputFocus: {
            ring: '2px solid #2563EB',
        },
        grid2: {
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
        },
        btnPrimary: {
            width: '100%',
            padding: '12px',
            backgroundColor: '#2563EB',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: '500',
            cursor: 'pointer',
            transition: 'background-color 0.2s',
        },
        btnSuccess: {
            width: '100%',
            padding: '12px',
            backgroundColor: '#10B981',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: '500',
            cursor: 'pointer',
            transition: 'background-color 0.2s',
        },
        btnText: {
            background: 'none',
            border: 'none',
            color: '#2563EB',
            fontSize: '14px',
            cursor: 'pointer',
            textDecoration: 'underline',
            width: '100%',
            textAlign: 'center' as const,
        },
        footer: {
            textAlign: 'center' as const,
            color: '#94A3B8',
            fontSize: '12px',
            marginTop: '24px',
        },
        disabled: {
            opacity: 0.5,
            cursor: 'not-allowed',
        },
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <div style={styles.logo}>
                    <div style={styles.logoIcon}>🌴</div>
                    <h1 style={styles.title}>WinResto</h1>
                    <p style={styles.subtitle}>
                        {isRegister ? 'Créer un compte serveur' : 'Interface Serveur'}
                    </p>
                </div>

                {successMessage && <div style={styles.success}>{successMessage}</div>}
                {error && <div style={styles.error}>{error}</div>}

                <form onSubmit={isRegister ? handleRegister : handleLogin} style={styles.form}>
                    {isRegister ? (
                        // INSCRIPTION
                        <>
                            <div style={styles.grid2}>
                                <div>
                                    <label style={styles.label}>Prénom</label>
                                    <input
                                        type="text"
                                        value={firstName}
                                        onChange={(e) => setFirstName(e.target.value)}
                                        style={styles.input}
                                        placeholder="Prenom"
                                        required
                                    />
                                </div>
                                <div>
                                    <label style={styles.label}>Nom</label>
                                    <input
                                        type="text"
                                        value={lastName}
                                        onChange={(e) => setLastName(e.target.value)}
                                        style={styles.input}
                                        placeholder="Nom"
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label style={styles.label}>Email</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    style={styles.input}
                                    placeholder="serveur@restaurant.com"
                                    required
                                />
                            </div>
                            <div>
                                <label style={styles.label}>Téléphone</label>
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    style={styles.input}
                                    placeholder="0612345678"
                                />
                            </div>
                            <div>
                                <label style={styles.label}>Mot de passe</label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    style={styles.input}
                                    placeholder="••••••••"
                                    required
                                    minLength={6}
                                />
                                <p style={{ color: '#94A3B8', fontSize: '12px', marginTop: '4px' }}>Minimum 6 caractères</p>
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                style={{ ...styles.btnSuccess, ...(loading ? styles.disabled : {}) }}
                            >
                                {loading ? 'Inscription...' : "S'inscrire"}
                            </button>
                            <button type="button" style={styles.btnText} onClick={() => setIsRegister(false)}>
                                Déjà un compte ? Se connecter
                            </button>
                        </>
                    ) : (
                        // CONNEXION
                        <>
                            <div>
                                <label style={styles.label}>Email</label>
                                <input
                                    type="email"
                                    value={loginEmail}
                                    onChange={(e) => setLoginEmail(e.target.value)}
                                    style={styles.input}
                                    placeholder="waiter@restaurant.com"
                                    required
                                />
                            </div>
                            <div>
                                <label style={styles.label}>Mot de passe</label>
                                <input
                                    type="password"
                                    value={loginPassword}
                                    onChange={(e) => setLoginPassword(e.target.value)}
                                    style={styles.input}
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                style={{ ...styles.btnPrimary, ...(loading ? styles.disabled : {}) }}
                            >
                                {loading ? 'Connexion...' : 'Se connecter'}
                            </button>
                            <button type="button" style={styles.btnText} onClick={() => setIsRegister(true)}>
                                Pas de compte ? S'inscrire
                            </button>
                        </>
                    )}
                </form>

                <p style={styles.footer}>Service réservé aux serveurs</p>
            </div>
        </div>
    );
};