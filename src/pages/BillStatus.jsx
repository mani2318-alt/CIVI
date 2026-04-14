import React, { useState, useEffect } from 'react';
import { FileText, CheckCircle, Clock, Check, Users, ShieldAlert, Star, ThumbsUp, ThumbsDown, Minus } from 'lucide-react';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';
import './BillStatus.css';


const BillStatus = () => {
    const [tab, setTab] = useState('Parliament');
    const [viewingBill, setViewingBill] = useState(null);
    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBills = async () => {
            try {
                const querySnapshot = await getDocs(collection(db, "bills"));
                const fetchedBills = querySnapshot.docs.map((doc, index) => {
                    const data = doc.data();

                    // Generate UI enhancements for tracking that might not be in the basic DB model
                    // Using index to keep it deterministic
                    const isStateAssembly = index % 3 === 0;
                    const isNew = index % 4 === 0;

                    return {
                        id: doc.id,
                        title: data.title,
                        description: data.summary || "Description unavailable.",
                        category: isStateAssembly ? 'State Assembly' : 'Parliament',
                        isHighlighted: index % 5 === 0,
                        isNew: isNew,
                        status: isNew ? 'Introduced' : (index % 2 === 0 ? 'In Committee' : 'General Debate'),
                        timeline: [
                            { stage: 'Introduced', date: data.date || '01 Jan 2025', status: 'completed' },
                            { stage: 'Committee Review', date: isNew ? 'Pending' : 'In Progress', status: isNew ? 'pending' : 'active' },
                            { stage: 'General Debate', date: 'Pending', status: 'pending' },
                            { stage: 'Final Vote', date: 'Pending', status: 'pending' }
                        ]
                    };
                });

                // Limit to 4 bills to prevent clutter
                setBills(fetchedBills.slice(0, 4));
            } catch (err) {
                console.error("Error fetching bills:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchBills();
    }, []);

    const filteredBills = bills.filter(b => b.category === tab);
    const newBills = filteredBills.filter(b => b.isNew);
    const otherBills = filteredBills.filter(b => !b.isNew);

    const getStatusBadge = (status) => {
        switch (status.toLowerCase()) {
            case 'passed': return <span className="badge badge-success">Passed</span>;
            case 'rejected': return <span className="badge badge-danger">Rejected</span>;
            case 'introduced': return <span className="badge badge-primary">Introduced</span>;
            default: return <span className="badge badge-warning">{status}</span>;
        }
    };

    const BillCard = ({ bill }) => (
        <div className="card bill-tracking-card" onClick={() => setViewingBill(bill)}>
            <div className="flex-between align-items-center mb-3">
                {bill.isHighlighted ? (
                    <span className="flex-center gap-1 text-xs font-semibold text-warning tracking-wider uppercase"><Star size={14} fill="currentColor" /> Highlighted</span>
                ) : (
                    <span className="text-xs font-semibold text-primary tracking-wider uppercase">Legislative Bill</span>
                )}
                {getStatusBadge(bill.status)}
            </div>

            <h4 className="bill-title mb-2">{bill.title}</h4>
            <p className="bill-description mb-4 text-sm text-muted">{bill.description}</p>

            <div className="timeline-container mt-2 pt-3 border-t">
                <h6 className="text-sm mb-3 text-muted">Progress Timeline</h6>
                <div className="timeline">
                    {bill.timeline.map((step, idx) => (
                        <div key={idx} className={`timeline-step ${step.status}`}>
                            <div className="timeline-icon flex-center">
                                {step.status === 'completed' && <Check size={10} strokeWidth={3} />}
                                {step.status === 'active' && <div className="active-dot"></div>}
                            </div>
                            <div className="timeline-content">
                                <p className="step-title">{step.stage}</p>
                                <p className="step-date text-xs text-muted">{step.date}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="mt-4 pt-3 border-t">
                <button
                    onClick={() => setViewingBill(bill)}
                    className="btn btn-outline w-100"
                >
                    View Full Details
                </button>
            </div>
        </div>
    );

    return (
        <div className="page pb-20">
            <div className="mb-4">
                <h3 className="section-title">Legislative Tracker</h3>
                <p className="text-sm text-muted">Monitor bills moving through the houses.</p>
            </div>

            <div className="tab-container mb-6">
                <button
                    className={`tab flex-center gap-2 ${tab === 'Parliament' ? 'active' : ''}`}
                    onClick={() => setTab('Parliament')}
                >
                    <FileText size={18} /> Parliament
                </button>
                <button
                    className={`tab flex-center gap-2 ${tab === 'State Assembly' ? 'active' : ''}`}
                    onClick={() => setTab('State Assembly')}
                >
                    <Users size={18} /> State Assembly
                </button>
            </div>

            <div className="bills-status-list">
                {loading ? (
                    <div className="text-center p-8 text-muted">
                        <div className="spinner mb-3"></div>
                        <p>Loading active legislation from secure database...</p>
                    </div>
                ) : (
                    <>
                        {newBills.length > 0 && (
                            <div className="mb-6">
                                <h5 className="mb-3 flex-center gap-2" style={{ justifyContent: 'flex-start' }}><ShieldAlert size={18} className="text-secondary" /> Newly Introduced</h5>
                                <div className="status-grid">
                                    {newBills.map(bill => <BillCard key={bill.id} bill={bill} />)}
                                </div>
                            </div>
                        )}

                        <div>
                            <h5 className="mb-3">Ongoing Discussions</h5>
                            <div className="status-grid">
                                {otherBills.map(bill => <BillCard key={bill.id} bill={bill} />)}
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Bill Details Modal */}
            {viewingBill && (
                <div className="modal-overlay flex-center" onClick={() => setViewingBill(null)}>
                    <div className="modal-content card" onClick={e => e.stopPropagation()}>
                        <div className="flex-between mb-4 pb-3 border-b">
                            <h3 className="section-title">{viewingBill.title}</h3>
                            <button className="icon-btn-small" onClick={() => setViewingBill(null)}>✕</button>
                        </div>

                        <div className="mb-4">
                            <span className="badge badge-primary mb-2 display-inline-block">{viewingBill.category}</span>
                            <p className="text-muted mt-2">{viewingBill.description}</p>
                        </div>

                        <div className="timeline-container mt-4 pt-4 border-t">
                            <h6 className="text-sm mb-3 text-main font-semibold">Detailed Progress</h6>
                            <div className="timeline">
                                {viewingBill.timeline.map((step, idx) => (
                                    <div key={idx} className={`timeline-step ${step.status}`}>
                                        <div className="timeline-icon flex-center">
                                            {step.status === 'completed' && <Check size={10} strokeWidth={3} />}
                                            {step.status === 'active' && <div className="active-dot"></div>}
                                        </div>
                                        <div className="timeline-content">
                                            <p className="step-title">{step.stage}</p>
                                            <p className="step-date text-xs text-muted">{step.date}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="mt-6 flex gap-3">
                            <button className="btn btn-primary flex-1" onClick={() => setViewingBill(null)}>Close</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BillStatus;
