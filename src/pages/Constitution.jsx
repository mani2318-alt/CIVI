import React, { useState } from 'react';
import { Search, BookOpen, Bookmark, ChevronRight, X } from 'lucide-react';
import './Constitution.css';

import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';

const Constitution = () => {
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [articles, setArticles] = useState([]);
    const [categories, setCategories] = useState(['All']);

    React.useEffect(() => {
        const fetchArticles = async () => {
            try {
                const querySnapshot = await getDocs(collection(db, "constitution"));
                const fetchedArticles = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data(),
                    saved: false // Could be fetched from user subcollection similar to votes if desired
                }));

                // Extract unique categories
                const uniqueCategories = ['All'];
                fetchedArticles.forEach(article => {
                    if (article.category && !uniqueCategories.includes(article.category)) {
                        uniqueCategories.push(article.category);
                    }
                });

                fetchedArticles.sort((a, b) => {
                    if (a.number && b.number) return a.number.localeCompare(b.number, undefined, { numeric: true });
                    return 0;
                });
                setArticles(fetchedArticles);
                setCategories(uniqueCategories);
            } catch (err) {
                console.error("Error fetching constitution articles:", err);
            }
        };
        fetchArticles();
    }, []);
    const [viewingArticle, setViewingArticle] = useState(null);

    const filteredArticles = articles.filter(a => {
        const matchesSearch =
            (a.title && a.title.toLowerCase().includes(search.toLowerCase())) ||
            (a.number && a.number.toLowerCase().includes(search.toLowerCase())) ||
            (a.description && a.description.toLowerCase().includes(search.toLowerCase()));

        const matchesCategory = selectedCategory === 'All' || a.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const toggleSave = (e, id) => {
        e.stopPropagation();
        setArticles(articles.map(a => a.id === id ? { ...a, saved: !a.saved } : a));
        // If viewing currently toggled article, update state
        if (viewingArticle && viewingArticle.id === id) {
            setViewingArticle({ ...viewingArticle, saved: !viewingArticle.saved });
        }
    };

    return (
        <div className="page pb-20">
            {!viewingArticle ? (
                <>
                    <div className="search-header mb-4">
                        <h3 className="section-title mb-3">Explore Constitution</h3>
                        <div className="search-bar">
                            <Search size={20} className="text-muted" />
                            <input
                                type="text"
                                placeholder="Search Article 14, Freedom, Duties..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="categories-scroll mb-4">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                className={`category-chip ${selectedCategory === cat ? 'active' : ''}`}
                                onClick={() => setSelectedCategory(cat)}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    <div>
                        <p className="text-sm text-muted mb-3">Showing {filteredArticles.length} results</p>
                        <div className="articles-list">
                            {filteredArticles.map(article => (
                                <div key={article.id} className="article-card card cursor-pointer" onClick={() => setViewingArticle(article)}>
                                    <div className="flex-between mb-2">
                                        <span className="text-xs font-semibold text-primary uppercase">{article.category}</span>
                                        <button onClick={(e) => toggleSave(e, article.id)} className="icon-btn-small">
                                            <Bookmark size={18} fill={article.saved ? "var(--primary)" : "none"} color={article.saved ? "var(--primary)" : "currentColor"} />
                                        </button>
                                    </div>
                                    <h4 className="article-title">{article.title}</h4>
                                    <p className="article-simple mt-2">{article.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </>
            ) : (
                <div className="article-detail-view animation-slide-in">
                    <button className="back-btn mb-4" onClick={() => setViewingArticle(null)}>
                        <ChevronRight size={20} className="rotate-180" /> Back to Explorer
                    </button>

                    <div className="card article-detail-card">
                        <div className="flex-between mb-3 border-b pb-3">
                            <span className="badge badge-primary">{viewingArticle.category}</span>
                            <button onClick={(e) => toggleSave(e, viewingArticle.id)} className="icon-btn-small">
                                <Bookmark size={22} fill={viewingArticle.saved ? "var(--primary)" : "none"} color={viewingArticle.saved ? "var(--primary)" : "CURRENTCOLOR"} />
                            </button>
                        </div>

                        <h2 className="detail-title mb-4"><span className="text-primary">{viewingArticle.title}</span></h2>



                        <div className="legal-text">
                            <h5 className="mb-2 text-muted flex gap-2 align-items-center"><BookOpen size={16} /> Full Legal Text</h5>
                            <p className="font-serif leading-relaxed text-sm bg-gray-50 p-4 rounded border border-gray whitespace-pre-wrap">
                                {viewingArticle.content}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Constitution;
