import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Award, UserCheck, AlertOctagon, BarChart2 } from 'lucide-react';
import './VotePage.css';

const VotePage = () => {
    const { user } = useAuth();

    const mp = {
        name: "Dr. Mahesh Prasad",
        role: "Member of Parliament",
        party: "National Democratic Party",
        attendance: 85,
        transparencyScore: 92,
        votes: [
            { bill: "Digital Data Protection", theirVote: "Support", publicOpinion: "65% Support", match: true },
            { bill: "Urban Startup Subsidy", theirVote: "Oppose", publicOpinion: "45% Support", match: false },
        ]
    };

    return (
        <div className="page pb-20">
            <div className="mb-4">
                <h3>Your Representatives</h3>
                <p className="text-muted text-sm">{user?.constituency}, {user?.state}</p>
            </div>

            <div className="rep-card card">
                <div className="flex-between mb-3 border-b pb-3">
                    <div className="flex gap-3 align-items-center">
                        <div className="rep-avatar">MP</div>
                        <div>
                            <h4 className="rep-name">{mp.name}</h4>
                            <p className="text-xs text-muted">{mp.role} • {mp.party}</p>
                        </div>
                    </div>
                    <div className="transparency-score flex-center flex-column">
                        <span className="score-value text-primary font-semibold">{mp.transparencyScore}%</span>
                        <span className="text-xs text-muted">Transparency</span>
                    </div>
                </div>

                <div className="stats-grid mb-4">
                    <div className="stat-box">
                        <BarChart2 size={16} className="text-primary" />
                        <div>
                            <span className="block text-xs text-muted">Attendance</span>
                            <span className="font-semibold text-sm">{mp.attendance}%</span>
                        </div>
                    </div>
                    <div className="stat-box">
                        <Award size={16} className="text-success" />
                        <div>
                            <span className="block text-xs text-muted">Questions</span>
                            <span className="font-semibold text-sm">42 Asked</span>
                        </div>
                    </div>
                </div>

                <h5 className="mb-3">Recent Voting Record</h5>
                <div className="voting-record">
                    {mp.votes.map((vote, idx) => (
                        <div key={idx} className="vote-item flex-between">
                            <div className="vote-info">
                                <span className="block font-semibold text-sm">{vote.bill}</span>
                                <span className="text-xs text-muted">Public: {vote.publicOpinion}</span>
                            </div>
                            <div className={`vote-badge ${vote.match ? 'match' : 'mismatch'}`}>
                                {vote.match ? <UserCheck size={14} /> : <AlertOctagon size={14} />}
                                <span>{vote.theirVote}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default VotePage;
