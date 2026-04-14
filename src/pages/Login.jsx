import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Fingerprint, Smartphone } from 'lucide-react';
import './Auth.css';

const Login = () => {
    const [authMethod, setAuthMethod] = useState('aadhaar'); // 'aadhaar' or 'mobile'
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { loginUser } = useAuth();
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        try {
            // Firebase uses emails, so map our identifier
            let email = identifier;
            if (authMethod === 'aadhaar') {
                email = `aadhaar_${identifier}@civicapp.local`;
            } else if (authMethod === 'mobile') {
                // If they try to login with mobile, we'd theoretically need to look up their email first.
                // For simplicity in this demo, enforcing Aadhaar login as the primary UID
                email = `aadhaar_${identifier}@civicapp.local`;
            }

            await loginUser(email, password);
            navigate('/');
        } catch (err) {
            const errorMsg = (err?.message || "").toString();
            if (errorMsg.includes('auth/invalid-credential') || errorMsg.includes('auth/user-not-found') || errorMsg.includes('auth/wrong-password')) {
                setError("Invalid Aadhaar number or password. Please try again.");
            } else {
                setError(errorMsg.replace('Firebase:', '').trim() || "An unknown error occurred.");
            }
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="text-center mb-6">
                    <div className="auth-logo">
                        <Shield size={40} color="var(--primary)" />
                    </div>
                    <h2>CIVI</h2>
                    <p className="text-muted text-sm font-semibold mb-1" style={{color: 'var(--primary)'}}>Digital Democracy</p>
                    <p className="text-muted">Secure Citizen Portal</p>
                </div>

                <div className="auth-tabs">
                    <button
                        className={`tab-btn ${authMethod === 'aadhaar' ? 'active' : ''}`}
                        onClick={() => { setAuthMethod('aadhaar'); setError(''); }}
                    >
                        <Fingerprint size={16} /> Aadhaar
                    </button>
                    <button
                        className={`tab-btn ${authMethod === 'mobile' ? 'active' : ''}`}
                        onClick={() => { setAuthMethod('mobile'); setError(''); }}
                    >
                        <Smartphone size={16} /> Mobile
                    </button>
                </div>

                {error && <div className="text-danger text-center text-sm mb-4 font-semibold">{error}</div>}

                <form onSubmit={handleLogin} className="auth-form">
                    <div className="form-group">
                        <label className="form-label">
                            {authMethod === 'aadhaar' ? 'Aadhaar Number' : 'Mobile Number'}
                        </label>
                        <input
                            type={authMethod === 'aadhaar' ? 'text' : 'tel'}
                            className="input-field"
                            placeholder={authMethod === 'aadhaar' ? '12-digit Aadhaar' : '10-digit Mobile'}
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            className="input-field"
                            placeholder="Your secure password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary mt-2">
                        Login
                    </button>
                </form>

                <div className="text-center mt-6 pt-4 border-t border-color">
                    <p className="text-muted text-sm">New citizen?</p>
                    <Link to="/signup" className="text-primary font-semibold">Register Here</Link>
                </div>
            </div>
        </div>
    );
};

export default Login;
