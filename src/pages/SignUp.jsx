import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus } from 'lucide-react';
import './Auth.css';

const SignUp = () => {
    const [formData, setFormData] = useState({
        name: '',
        mobile: '',
        state: '',
        constituency: '',
        aadhaar: '',
        password: ''
    });
    const [error, setError] = useState('');
    const { loginUser, registerUser } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSignUp = async (e) => {
        e.preventDefault();
        setError('');

        // Basic validation
        if (formData.aadhaar.length < 12) {
            setError("Please enter a valid 12-digit Aadhaar number");
            return;
        }

        try {
            // Firebase authentication
            const dummyEmail = `aadhaar_${formData.aadhaar}@civicapp.local`; // Use aadhaar as unique email identifier internally if email not provided

            const user = await registerUser({
                email: dummyEmail,
                name: formData.name,
                aadhaar: formData.aadhaar,
                mobile: formData.mobile,
                state: formData.state,
                constituency: formData.constituency,
                password: formData.password
            });

            // We do not need to call login(), onAuthStateChanged handles it automatically
            navigate('/');
        } catch (err) {
            const errorMsg = (err?.message || "").toString();
            if (errorMsg.includes('email-already-in-use')) {
                setError("This Aadhaar number is already registered. Please click 'Login Here' below to sign in.");
            } else if (errorMsg.includes('auth/invalid-credential')) {
                setError("Invalid credentials. Please make sure they are correct.");
            } else if (errorMsg.includes('auth/weak-password')) {
                setError("Password should be at least 6 characters.");
            } else {
                setError(errorMsg.replace('Firebase:', '').replace(/Error \([^)]+\)\./, '').trim() || "An unknown error occurred.");
            }
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="text-center mb-6">
                    <div className="auth-logo">
                        <UserPlus size={40} color="var(--primary)" />
                    </div>
                    <h2>CIVI</h2>
                    <p className="text-muted text-sm font-semibold mb-1" style={{color: 'var(--primary)'}}>Digital Democracy</p>
                    <p className="text-muted">Citizen Registration</p>
                </div>

                {error && <div className="text-danger text-center text-sm mb-4 font-semibold">{error}</div>}

                <form onSubmit={handleSignUp} className="auth-form">
                    <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input
                            type="text"
                            name="name"
                            className="input-field"
                            placeholder="e.g. Priya Singh"
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Aadhaar Number (Secure)</label>
                        <input
                            type="password"
                            name="aadhaar"
                            className="input-field"
                            placeholder="12-digit Aadhaar Number"
                            onChange={handleChange}
                            maxLength="12"
                            required
                        />
                        <small className="text-muted block mt-1">Encrypted and masked. One account per Aadhaar.</small>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Mobile Number</label>
                        <input
                            type="tel"
                            name="mobile"
                            className="input-field"
                            placeholder="10-digit Mobile Number"
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            name="password"
                            className="input-field"
                            placeholder="Create a password"
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">State</label>
                        <select name="state" className="input-field" onChange={handleChange} required defaultValue="">
                            <option value="" disabled>Select State</option>
                            <option value="Andaman and Nicobar Islands">Andaman and Nicobar Islands</option>
                            <option value="Andhra Pradesh">Andhra Pradesh</option>
                            <option value="Arunachal Pradesh">Arunachal Pradesh</option>
                            <option value="Assam">Assam</option>
                            <option value="Bihar">Bihar</option>
                            <option value="Chandigarh">Chandigarh</option>
                            <option value="Chhattisgarh">Chhattisgarh</option>
                            <option value="Dadra and Nagar Haveli and Daman and Diu">Dadra and Nagar Haveli and Daman and Diu</option>
                            <option value="Delhi">Delhi</option>
                            <option value="Goa">Goa</option>
                            <option value="Gujarat">Gujarat</option>
                            <option value="Haryana">Haryana</option>
                            <option value="Himachal Pradesh">Himachal Pradesh</option>
                            <option value="Jammu and Kashmir">Jammu and Kashmir</option>
                            <option value="Jharkhand">Jharkhand</option>
                            <option value="Karnataka">Karnataka</option>
                            <option value="Kerala">Kerala</option>
                            <option value="Ladakh">Ladakh</option>
                            <option value="Lakshadweep">Lakshadweep</option>
                            <option value="Madhya Pradesh">Madhya Pradesh</option>
                            <option value="Maharashtra">Maharashtra</option>
                            <option value="Manipur">Manipur</option>
                            <option value="Meghalaya">Meghalaya</option>
                            <option value="Mizoram">Mizoram</option>
                            <option value="Nagaland">Nagaland</option>
                            <option value="Odisha">Odisha</option>
                            <option value="Puducherry">Puducherry</option>
                            <option value="Punjab">Punjab</option>
                            <option value="Rajasthan">Rajasthan</option>
                            <option value="Sikkim">Sikkim</option>
                            <option value="Tamil Nadu">Tamil Nadu</option>
                            <option value="Telangana">Telangana</option>
                            <option value="Tripura">Tripura</option>
                            <option value="Uttar Pradesh">Uttar Pradesh</option>
                            <option value="Uttarakhand">Uttarakhand</option>
                            <option value="West Bengal">West Bengal</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Constituency</label>
                        <input
                            type="text"
                            name="constituency"
                            className="input-field"
                            placeholder="e.g. New Delhi"
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary mt-2">
                        Create Account
                    </button>
                </form>

                <div className="text-center mt-6 pt-4 border-t border-color">
                    <p className="text-muted text-sm">Already registered?</p>
                    <Link to="/login" className="text-primary font-semibold">Login Here</Link>
                </div>
            </div>
        </div>
    );
};

export default SignUp;
