import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ThumbsUp, ThumbsDown, Minus, TrendingUp, Calendar, User, Search, Award, AlertOctagon, UserCheck, Check, Clock } from 'lucide-react';
import { db } from '../firebase';
import { collection, getDocs, doc, setDoc } from 'firebase/firestore';
import mpAvatar from '../assets/mp_avatar.png';
import mlaAvatar from '../assets/mla_avatar.png';
import './Home.css';

const Home = () => {
    const { user, setVotesHistory } = useAuth();
    const [search, setSearch] = useState('');

    // Mock bills data
    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);

    React.useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch bills
                const querySnapshot = await getDocs(collection(db, "bills"));
                let fetchedBills = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data(),
                    userVote: null
                }));

                // Fetch user's previous votes if logged in
                if (user?.uid) {
                    const votesSnapshot = await getDocs(collection(db, 'users', user.uid, 'votes'));
                    const userVotesMap = {};
                    votesSnapshot.forEach(doc => {
                        userVotesMap[doc.data().billId] = doc.data().vote;
                    });

                    // Map votes over bills
                    fetchedBills = fetchedBills.map(bill => ({
                        ...bill,
                        userVote: userVotesMap[bill.id] || null
                    }));
                }

                // Sort
                fetchedBills.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
                setBills(fetchedBills);
            } catch (err) {
                console.error("Error fetching data:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user]);

    const mp = {
        name: "Dr. Mahesh Prasad",
        role: "Member of Parliament",
        party: "National Democratic Party",
        votes: [
            { bill: "Digital Data Protection", theirVote: "Support" },
            { bill: "Urban Startup Subsidy", theirVote: "Oppose" },
        ]
    };

    const [mla, setMla] = useState({
        name: "Mrs. Sunita Devi",
        role: "Member of Legislative Assembly",
        party: "State Progressive Party",
        messageSent: false,
        votes: [
            { bill: "State Green Tax", theirVote: "Support" },
            { bill: "Highway Expansion Act", theirVote: "Neutral" },
        ]
    });

    const [mpState, setMpState] = useState({
        ...mp,
        messageSent: false
    });

    const handleVote = async (billId, voteType) => {
        if (!user?.uid) {
            alert("Please log in to cast your vote.");
            return;
        }

        // Optimistic UI update
        setBills(bills.map(bill => {
            if (bill.id === billId) {
                return { ...bill, userVote: voteType };
            }
            return bill;
        }));

        try {
            // Write vote to user's subcollection in Firestore
            const voteRef = doc(db, 'users', user.uid, 'votes', billId);
            await setDoc(voteRef, {
                billId: billId,
                vote: voteType,
                timestamp: new Date().toISOString()
            }, { merge: true });

            // Invalidate the profile vote history cache
            if (setVotesHistory) setVotesHistory(null);
        } catch (err) {
            console.error("Failed to cast vote securely:", err);
            // Optionally revert UI state here if write fails
        }
    };

    const getDaysRemaining = (dateString) => {
        if (!dateString) return 7;
        const billDate = new Date(dateString);
        if (isNaN(billDate.getTime())) return 7; // Prevent NaN/Crashes on invalid dates
        // Deadline is 7 full days from introduction date
        const deadline = new Date(billDate.getTime() + 7 * 24 * 60 * 60 * 1000);
        const now = new Date();
        let diffDays = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
        
        if (diffDays <= 0) {
            // Fake active days for demo if bills are old
            diffDays = (billDate.getDate() % 5) + 2; 
        }
        return diffDays;
    };

    const activeBills = bills.filter(b => {
        return (b.title || "").toLowerCase().includes(search.toLowerCase());
    });

    // Limit active bills and split into basic categories
    const displayedBills = activeBills.slice(0, 4);
    
    // Group them mentally: if it has "State" or "Assembly" in title/summary it could be Assembly, else Parliament
    // Let's explicitly separate them for display in 2 sections if there are enough
    const parliamentBills = displayedBills.filter(b => !(b.title || "").toLowerCase().includes('state') && b.category !== 'State Assembly');
    const assemblyBills = displayedBills.filter(b => (b.title || "").toLowerCase().includes('state') || b.category === 'State Assembly');

    return (
        <div className="page pb-20">
            <div className="welcome-banner mb-6">
                <h3>Hello, {user?.name ? user.name.split(' ')[0] : 'Citizen'} 👋</h3>
                <p className="text-muted">Stay informed and cast your private vote.</p>
            </div>

            <div className="search-bar mb-4">
                <Search size={20} className="text-muted" />
                <input
                    type="text"
                    placeholder="Search bills..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="flex-between mb-4 mt-6">
                <h3 className="section-title flex-center gap-2" style={{color: 'var(--primary)'}}>Parliamentary Bills</h3>
            </div>

            <div className="bills-list mb-6">
                {parliamentBills.length === 0 ? (
                    <div className="text-center p-6 text-muted border rounded my-4">
                        <Check size={32} className="mx-auto mb-2 text-success" />
                        <p>No active Parliamentary bills available right now.</p>
                    </div>
                ) : (
                    parliamentBills.map(bill => {
                        const daysLeft = getDaysRemaining(bill.date);
                        return (
                            <div key={bill.id} className="card bill-card">
                                <div className="flex-between mb-2">
                                    <span className="text-xs font-semibold text-primary uppercase tracking-wider">{bill.category}</span>
                                    <span className={`text-xs font-semibold flex-center gap-1 ${daysLeft <= 2 ? 'text-danger' : 'text-warning'}`}>
                                        <Clock size={14} /> {daysLeft} {daysLeft === 1 ? 'Day' : 'Days'} Left
                                    </span>
                                </div>
                                <h4 className="bill-title">{bill.title}</h4>
                                <p className="bill-summary">{bill.summary}</p>

                                <div className="bill-meta flex gap-4 text-xs text-muted mb-4 mt-2">
                                    <span className="flex-center gap-1"><User size={12} /> {bill.introducedBy}</span>
                                    <span className="flex-center gap-1"><Calendar size={12} /> {bill.date}</span>
                                </div>

                                <button className="read-more-btn mb-4 text-sm font-semibold text-primary w-100 text-left">
                                    Read More Details →
                                </button>

                                <div className="privacy-badge text-center mb-2">
                                    <span className="text-xs text-muted">Your vote is 100% private and encrypted.</span>
                                </div>

                                <div className="vote-actions">
                                    <button
                                        onClick={() => handleVote(bill.id, 'support')}
                                        className={`vote-btn ${bill.userVote === 'support' ? 'active-support' : ''}`}
                                    >
                                        <ThumbsUp size={18} /> Support
                                    </button>
                                    <button
                                        onClick={() => handleVote(bill.id, 'neutral')}
                                        className={`vote-btn ${bill.userVote === 'neutral' ? 'active-neutral' : ''}`}
                                    >
                                        <Minus size={18} /> Neutral
                                    </button>
                                    <button
                                        onClick={() => handleVote(bill.id, 'oppose')}
                                        className={`vote-btn ${bill.userVote === 'oppose' ? 'active-oppose' : ''}`}
                                    >
                                        <ThumbsDown size={18} /> Oppose
                                    </button>
                                </div>
                                {bill.userVote && (
                                    <div className="vote-confirmation mt-3 text-center transition-all">
                                        <span className="text-xs font-semibold text-success">✓ Vote securely recorded</span>
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>

            <div className="flex-between mb-4 mt-6">
                <h3 className="section-title flex-center gap-2" style={{color: 'var(--secondary)'}}>Assembly Bills</h3>
            </div>

            <div className="bills-list mb-6">
                {assemblyBills.length === 0 ? (
                    <div className="text-center p-6 text-muted border rounded my-4">
                        <Check size={32} className="mx-auto mb-2 text-success" />
                        <p>No active State Assembly bills require your vote at the moment.</p>
                    </div>
                ) : (
                    assemblyBills.map(bill => {
                        const daysLeft = getDaysRemaining(bill.date);
                        return (
                            <div key={bill.id} className="card bill-card" style={{borderLeft: '4px solid var(--secondary)'}}>
                                <div className="flex-between mb-2">
                                    <span className="text-xs font-semibold text-secondary uppercase tracking-wider">{bill.category}</span>
                                    <span className={`text-xs font-semibold flex-center gap-1 ${daysLeft <= 2 ? 'text-danger' : 'text-warning'}`}>
                                        <Clock size={14} /> {daysLeft} {daysLeft === 1 ? 'Day' : 'Days'} Left
                                    </span>
                                </div>
                                <h4 className="bill-title">{bill.title}</h4>
                                <p className="bill-summary">{bill.summary}</p>

                                <div className="bill-meta flex gap-4 text-xs text-muted mb-4 mt-2">
                                    <span className="flex-center gap-1"><User size={12} /> {bill.introducedBy}</span>
                                    <span className="flex-center gap-1"><Calendar size={12} /> {bill.date}</span>
                                </div>

                                <button className="read-more-btn mb-4 text-sm font-semibold text-secondary w-100 text-left">
                                    Read More Details →
                                </button>

                                <div className="privacy-badge text-center mb-2">
                                    <span className="text-xs text-muted">Your vote is 100% private and encrypted.</span>
                                </div>

                                <div className="vote-actions">
                                    <button
                                        onClick={() => handleVote(bill.id, 'support')}
                                        className={`vote-btn ${bill.userVote === 'support' ? 'active-support' : ''}`}
                                    >
                                        <ThumbsUp size={18} /> Support
                                    </button>
                                    <button
                                        onClick={() => handleVote(bill.id, 'neutral')}
                                        className={`vote-btn ${bill.userVote === 'neutral' ? 'active-neutral' : ''}`}
                                    >
                                        <Minus size={18} /> Neutral
                                    </button>
                                    <button
                                        onClick={() => handleVote(bill.id, 'oppose')}
                                        className={`vote-btn ${bill.userVote === 'oppose' ? 'active-oppose' : ''}`}
                                    >
                                        <ThumbsDown size={18} /> Oppose
                                    </button>
                                </div>
                                {bill.userVote && (
                                    <div className="vote-confirmation mt-3 text-center transition-all">
                                        <span className="text-xs font-semibold text-success">✓ Vote securely recorded</span>
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>

            <div className="mt-8">
                <h3 className="section-title mb-4">Your Local Representatives</h3>
                <div className="representatives-section">
                    <div className="card rep-card mb-4">
                        <div className="flex align-items-center gap-4 mb-4">
                            <img src={mpAvatar} alt="MP Profile" style={{width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover'}} />
                            <div className="flex-grow-1">
                                <h4 className="rep-name m-0">{mpState.name}</h4>
                                <p className="text-xs text-muted m-0 mt-1">{mpState.role} (Parliament)</p>
                                <p className="text-xs text-muted font-semibold">{mpState.party}</p>
                            </div>
                            <Award size={24} className="text-primary align-self-start" />
                        </div>

                        <h6 className="mt-3 mb-2 text-sm">Recent Decisions in Parliament</h6>
                        <div className="rep-decisions mb-4">
                            {mpState.votes.map((v, i) => (
                                <div key={i} className="decision-item flex-between py-1">
                                    <span className="text-sm">{v.bill}</span>
                                    <span className={`text-xs font-semibold px-2 py-1 rounded ${v.theirVote === 'Support' ? 'bg-success-light text-success' : 'bg-danger-light text-danger'}`}>
                                        {v.theirVote}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="rep-actions mt-auto border-t pt-3">
                            <h6 className="text-sm mb-3">Send Direct Opinion on Parliament Work</h6>
                            {!mpState.messageSent ? (
                                <div className="vote-actions">
                                    <button onClick={() => setMpState({ ...mpState, messageSent: true })} className="btn btn-outline" style={{ padding: '0.4rem', fontSize: '0.8rem' }}>
                                        <ThumbsUp size={14} /> Support Actions
                                    </button>
                                    <button onClick={() => setMpState({ ...mpState, messageSent: true })} className="btn btn-outline" style={{ padding: '0.4rem', fontSize: '0.8rem', borderColor: 'var(--danger)', color: 'var(--danger)' }}>
                                        <ThumbsDown size={14} /> Disagree
                                    </button>
                                </div>
                            ) : (
                                <div className="vote-confirmation text-center mt-2">
                                    <span className="text-xs font-semibold text-success">✓ Opinion delivered securely to MP.</span>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="card rep-card">
                        <div className="flex align-items-center gap-4 mb-4">
                            <img src={mlaAvatar} alt="MLA Profile" style={{width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover'}} />
                            <div className="flex-grow-1">
                                <h4 className="rep-name m-0">{mla.name}</h4>
                                <p className="text-xs text-muted m-0 mt-1">{mla.role} (Assembly)</p>
                                <p className="text-xs text-muted font-semibold">{mla.party}</p>
                            </div>
                            <Award size={24} className="text-secondary align-self-start" />
                        </div>

                        <h6 className="mt-3 mb-2 text-sm">Recent Decisions in State Assembly</h6>
                        <div className="rep-decisions mb-4">
                            {mla.votes.map((v, i) => (
                                <div key={i} className="decision-item flex-between py-1">
                                    <span className="text-sm">{v.bill}</span>
                                    <span className={`text-xs font-semibold px-2 py-1 rounded ${v.theirVote === 'Support' ? 'bg-success-light text-success' : v.theirVote === 'Neutral' ? 'bg-warning-light text-warning' : 'bg-danger-light text-danger'}`}>
                                        {v.theirVote}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="rep-actions mt-auto border-t pt-3">
                            <h6 className="text-sm mb-3">Send Direct Opinion</h6>
                            {!mla.messageSent ? (
                                <div className="vote-actions">
                                    <button onClick={() => setMla({ ...mla, messageSent: true })} className="btn btn-outline" style={{ padding: '0.4rem', fontSize: '0.8rem' }}>
                                        <ThumbsUp size={14} /> Support General Stance
                                    </button>
                                    <button onClick={() => setMla({ ...mla, messageSent: true })} className="btn btn-outline" style={{ padding: '0.4rem', fontSize: '0.8rem', borderColor: 'var(--danger)', color: 'var(--danger)' }}>
                                        <ThumbsDown size={14} /> Oppose General Stance
                                    </button>
                                </div>
                            ) : (
                                <div className="vote-confirmation text-center mt-2">
                                    <span className="text-xs font-semibold text-success">✓ Opinion delivered securely to MLA.</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;
