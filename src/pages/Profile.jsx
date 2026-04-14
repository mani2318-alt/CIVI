import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, LogOut, Moon, Sun, Shield, Lock, Calendar, Phone, MapPin, Users, History, CheckCircle, XCircle, MinusCircle } from 'lucide-react';
import { db } from '../firebase';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import './Profile.css';

const Profile = () => {
    const { user, logoutUser, votesHistory, setVotesHistory } = useAuth();
    const [theme, setTheme] = useState(localStorage.getItem('civic_theme') || 'light');
    const [loadingVotes, setLoadingVotes] = useState(!votesHistory);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('civic_theme', theme);
    }, [theme]);

    useEffect(() => {
        const fetchVotingHistory = async () => {
            if (!user?.uid) return;
            if (votesHistory !== null) {
                setLoadingVotes(false);
                return;
            }
            try {
                const votesSnap = await getDocs(collection(db, 'users', user.uid, 'votes'));
                const history = [];

                for (const voteDoc of votesSnap.docs) {
                    const voteData = voteDoc.data();
                    let billTitle = "Unknown Bill";

                    try {
                        const billSnap = await getDoc(doc(db, 'bills', voteData.billId));
                        if (billSnap.exists()) {
                            billTitle = billSnap.data().title;
                        }
                    } catch (e) {
                        console.error("Could not fetch bill details", e);
                    }

                    history.push({
                        id: voteDoc.id,
                        billTitle,
                        vote: voteData.vote,
                        timestamp: voteData.timestamp
                    });
                }

                // Sort by most recent
                history.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
                setVotesHistory(history);
            } catch (err) {
                console.error("Error fetching voting history:", err);
            } finally {
                setLoadingVotes(false);
            }
        };

        if (votesHistory === null) {
            fetchVotingHistory();
        }
    }, [user, votesHistory, setVotesHistory]);

    const toggleTheme = () => {
        setTheme(theme === 'light' ? 'dark' : 'light');
    };

    const getMaskedAadhaar = (aadhaar) => {
        if (!aadhaar) return 'Not Linked';
        const str = aadhaar.toString();
        if (str.length === 12) {
            return `XXXX-XXXX-${str.substring(8)}`;
        }
        return 'XXXX-XXXX-XXXX';
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Today';
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    return (
        <div className="page pb-20">
            <div className="profile-header flex-center flex-column mb-6">
                <div className="profile-avatar mb-3">
                    <User size={40} className="text-white" />
                    <div className="verified-badge">
                        <Shield size={12} className="text-white" />
                    </div>
                </div>
                <h3>{user?.name}</h3>
                <p className="text-muted text-sm">{user?.constituency}, {user?.state}</p>
                <div className="mt-2">
                    <span className="badge badge-success">Verified Citizen</span>
                </div>
            </div>

            <div className="settings-list mb-6">
                <h5 className="mb-3 text-muted px-2">Secure Account Details</h5>

                <div className="settings-item card mb-2 flex-between">
                    <div className="flex align-items-center gap-3">
                        <Lock size={20} className="text-primary" />
                        <div>
                            <span className="block text-sm font-semibold">Aadhaar (Govt ID)</span>
                            <span className="block text-xs text-muted font-mono">{getMaskedAadhaar(user?.aadhaar)}</span>
                        </div>
                    </div>
                </div>

                <div className="settings-item card mb-2 flex-between">
                    <div className="flex align-items-center gap-3">
                        <Phone size={20} className="text-primary" />
                        <div>
                            <span className="block text-sm font-semibold">Mobile</span>
                            <span className="block text-xs text-muted">{user?.mobile || '+91 XXXX XXXX'}</span>
                        </div>
                    </div>
                </div>

                <div className="settings-item card mb-2 flex-between">
                    <div className="flex align-items-center gap-3">
                        <Calendar size={20} className="text-primary" />
                        <div>
                            <span className="block text-sm font-semibold">Account Created On</span>
                            <span className="block text-xs text-muted">{formatDate(user?.createdAt)}</span>
                        </div>
                    </div>
                </div>

                <div className="settings-item card mb-2 flex-between">
                    <div className="flex align-items-center gap-3">
                        <Users size={20} className="text-primary" />
                        <div>
                            <span className="block text-sm font-semibold">Linked Representatives</span>
                            <span className="block text-xs text-muted">MP / MLA from {user?.constituency}</span>
                        </div>
                    </div>
                </div>

                <h5 className="mb-3 mt-4 text-muted px-2">App Preferences</h5>

                <div className="settings-item card mb-2 flex-between cursor-pointer" onClick={toggleTheme}>
                    <div className="flex align-items-center gap-3">
                        {theme === 'light' ? <Moon size={20} className="text-primary" /> : <Sun size={20} className="text-warning" />}
                        <span className="text-sm font-semibold">{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
                    </div>
                    <div className={`theme-toggle ${theme}`}>
                        <div className="toggle-knob"></div>
                    </div>
                </div>
            </div>

            <div className="voting-history-section mb-6">
                <h5 className="mb-3 px-2 flex align-items-center gap-2 text-muted"><History size={18} /> Secure Voting History</h5>

                {loadingVotes ? (
                    <div className="text-center p-4 text-muted border rounded">
                        <div className="spinner mb-2" style={{ width: '20px', height: '20px' }}></div>
                        <p className="text-sm">Decrypting history...</p>
                    </div>
                ) : (!votesHistory || votesHistory.length === 0) ? (
                    <div className="card text-center p-6 bg-gray-50">
                        <p className="text-muted text-sm">No voting history found.</p>
                        <p className="text-xs mt-2">Your cast votes will appear here.</p>
                    </div>
                ) : (
                    <div className="history-list">
                        {votesHistory && votesHistory.length > 0 ? votesHistory.map((v) => (
                            <div key={v.id} className="card history-card mb-2 flex-between align-items-center">
                                <div className="history-info">
                                    <h6 className="text-sm font-semibold mb-1">{v.billTitle}</h6>
                                    <span className="text-xs text-muted">{new Date(v.timestamp).toLocaleDateString()}</span>
                                </div>
                                <div className={`vote-badge vote-${v.vote}`}>
                                    {v.vote === 'support' && <><CheckCircle size={14} /> Supported</>}
                                    {v.vote === 'oppose' && <><XCircle size={14} /> Opposed</>}
                                    {v.vote === 'neutral' && <><MinusCircle size={14} /> Neutral</>}
                                </div>
                            </div>
                        )) : null}
                    </div>
                )}
            </div>

            <button onClick={logoutUser} className="btn btn-outline text-danger border-danger mt-4">
                <LogOut size={18} /> Sign Out
            </button>

            <div className="text-center mt-8 text-xs text-muted">
                <p>CIVIC v2.0.0</p>
                <p>Your voting and identity data is completely private.</p>
            </div>
        </div>
    );
};

export default Profile;
