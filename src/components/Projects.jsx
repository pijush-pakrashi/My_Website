import React, { useState, useEffect, useCallback } from 'react';

const GITHUB_USERNAME = 'pijush-pakrashi';

const FEATURED_PROJECTS = [
  {
    title: "Mini ATS",
    desc: "A Mini Applicant Tracking System (ATS) built with Python — streamlines recruitment by tracking candidates, managing job pipelines, and parsing resumes automatically.",
    category: "Python",
    github: "https://github.com/pijush-pakrashi/MINI-ATS",
    live: null,
    image: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?q=80&w=400&h=200&fit=crop"
  },
  {
    title: "Board Exam Subject Select",
    desc: "A smart Python-based system that helps students select the right subjects for their board exams — guides through eligibility, subject combinations, and recommendations automatically.",
    category: "Python",
    github: "https://github.com/pijush-pakrashi/BOARD-EXAM-SUBJECT-SELECT",
    live: null,
    image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=400&h=200&fit=crop"
  },
  {
    title: "Quiz Game",
    desc: "An interactive Quiz Game built with Python — features multiple-choice questions, score tracking, timer-based rounds, and a clean game interface for a fun learning experience.",
    category: "Python",
    github: "https://github.com/pijush-pakrashi/-QUIZ-GAME",
    live: null,
    image: "https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?q=80&w=400&h=200&fit=crop"
  },
  {
    title: "Autonomous Drone System",
    desc: "An AI-powered drone navigation application using Python, OpenCV, and machine learning for real-time object detection.",
    category: "AI",
    github: null,
    live: null,
    image: "https://images.unsplash.com/photo-1527977966376-1c8408f9f108?q=80&w=400&h=200&fit=crop"
  },
  {
    title: "AI Self-Driving Car",
    desc: "An AI-based autonomous RC car simulation using Python and Computer Vision — lane detection, obstacle avoidance & autonomous navigation.",
    category: "AI",
    github: "https://github.com/pijush-pakrashi/AI-Car.....git",
    live: null,
    image: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?q=80&w=400&h=200&fit=crop"
  },
  {
    title: "AgriMarket Platform",
    desc: "A full-stack e-commerce web application with real-time delivery tracking and UPI integrations.",
    category: "FullStack",
    github: "https://github.com/pijush-pakrashi/FarmNest",
    live: "https://farmnest.netlify.app/",
    image: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?q=80&w=400&h=200&fit=crop"
  },
  {
    title: "Online Chess Game",
    desc: "A fully interactive online chess game featuring real-time gameplay, move validation, and an engaging interactive UI.",
    category: "FullStack",
    github: "https://github.com/pijush-pakrashi/CHESS-GAME-Online",
    live: null,
    image: "https://images.unsplash.com/photo-1529699211952-734e80c4d42b?q=80&w=400&h=200&fit=crop"
  },
  {
    title: "AROGYA",
    desc: "A comprehensive hospital appointment booking and management system designed to streamline patient scheduling and healthcare workflows.",
    category: "FullStack",
    github: "https://github.com/pijush-pakrashi/AROGYA",
    live: null,
    image: "https://images.unsplash.com/photo-1538108149393-fbbd81895907?q=80&w=400&h=200&fit=crop"
  }
];

const CATEGORY_IMAGES = {
  AI: "https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=400&h=200&fit=crop",
  Python: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=400&h=200&fit=crop",
  Backend: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=400&h=200&fit=crop",
  FullStack: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?q=80&w=400&h=200&fit=crop",
  "React JS": "https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=400&h=200&fit=crop",
  Other: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=400&h=200&fit=crop",
};

function normalizeRepoSlug(url) {
  if (!url) return '';
  const lastPart = url.split('/').pop() || '';
  return lastPart.replace(/\.git$/i, '').replace(/\.+$/, '').toLowerCase();
}

function inferCategory(repo) {
  const text = `${repo.name || ''} ${repo.description || ''} ${(repo.topics || []).join(' ')}`.toLowerCase();
  const lang = (repo.language || '').toLowerCase();

  if (/\b(ai|ml|opencv|vision|neural|llm|drone|car|yolo)\b/.test(text)) return 'AI';
  if (lang === 'python' || /\b(flask|django|python)\b/.test(text)) return 'Python';
  if (/\b(react|vite|next)\b/.test(text)) return 'React JS';
  if (/\b(api|backend|server|sql|express|node)\b/.test(text)) return 'Backend';
  if (['javascript', 'typescript', 'html', 'css'].includes(lang)) return 'FullStack';
  return 'Other';
}

function formatRepoTitle(name) {
  return name.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function formatUpdatedDate(isoDate) {
  if (!isoDate) return null;
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function Projects() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [projects, setProjects] = useState(FEATURED_PROJECTS);
  const [syncState, setSyncState] = useState({
    loading: true,
    synced: false,
    publicRepos: null,
    error: false,
  });

  const filters = ['All', 'Python', 'AI', 'Backend', 'FullStack', 'React JS', 'Other'];

  const syncWithGitHub = useCallback(async () => {
    setSyncState(prev => ({ ...prev, loading: true, error: false }));

    try {
      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, { cache: 'no-store' }),
        fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`, { cache: 'no-store' }),
      ]);

      if (!reposRes.ok) {
        throw new Error(`GitHub API returned ${reposRes.status}`);
      }

      const userData = userRes.ok ? await userRes.json() : null;
      const repos = await reposRes.json();

      if (!Array.isArray(repos)) {
        throw new Error('Unexpected GitHub response');
      }

      const repoMap = new Map();
      repos.forEach(repo => {
        repoMap.set(normalizeRepoSlug(repo.html_url || repo.name), repo);
      });

      const matchedSlugs = new Set();

      const enrichedFeatured = FEATURED_PROJECTS.map(proj => {
        const slug = normalizeRepoSlug(proj.github);
        const liveRepo = slug ? repoMap.get(slug) : null;
        if (liveRepo) {
          matchedSlugs.add(slug);
        }
        return {
          ...proj,
          stars: liveRepo ? liveRepo.stargazers_count : null,
          language: liveRepo ? liveRepo.language : null,
          updatedAt: liveRepo ? formatUpdatedDate(liveRepo.pushed_at || liveRepo.updated_at) : null,
          live: proj.live || (liveRepo?.homepage ? liveRepo.homepage : null),
          isLiveSynced: Boolean(liveRepo),
        };
      });

      const additionalRepos = repos
        .filter(repo => !matchedSlugs.has(normalizeRepoSlug(repo.html_url || repo.name)))
        .map(repo => {
          const category = inferCategory(repo);
          const liveUrl = repo.homepage && /^https?:\/\//i.test(repo.homepage) ? repo.homepage : null;
          return {
            title: formatRepoTitle(repo.name),
            desc: repo.description || `Open-source repository on GitHub${repo.language ? ` built with ${repo.language}` : ''}.`,
            category,
            github: repo.html_url,
            live: liveUrl,
            image: CATEGORY_IMAGES[category] || CATEGORY_IMAGES.Other,
            stars: repo.stargazers_count,
            language: repo.language,
            updatedAt: formatUpdatedDate(repo.pushed_at || repo.updated_at),
            isLiveSynced: true,
          };
        });

      setProjects([...enrichedFeatured, ...additionalRepos]);
      setSyncState({
        loading: false,
        synced: true,
        publicRepos: userData?.public_repos ?? repos.length,
        error: false,
      });
    } catch {
      setProjects(FEATURED_PROJECTS);
      setSyncState({
        loading: false,
        synced: false,
        publicRepos: null,
        error: true,
      });
    }
  }, []);

  useEffect(() => {
    syncWithGitHub();
  }, [syncWithGitHub]);

  const filteredProjects = activeFilter === 'All'
    ? projects
    : projects.filter(p => p.category === activeFilter);

  return (
    <section id="work" className="py-16 px-6 lg:px-16">
      <div className="max-w-6xl mx-auto">

        {/* Section Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-mono font-bold text-white tracking-wide">
              My <span className="text-primary">Work</span>
            </h2>
            <p className="text-gray-500 font-mono text-sm mt-2">
              Click any project link to explore the source code or live demo.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <span className="px-3 py-1.5 rounded-full bg-[#121212] border border-[#262626] text-gray-300 flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${syncState.loading ? 'bg-yellow-400 animate-pulse' : syncState.synced ? 'bg-primary' : 'bg-gray-500'}`}></span>
              {syncState.loading
                ? 'Syncing GitHub...'
                : syncState.synced
                  ? `Live GitHub: ${syncState.publicRepos} Public Repos`
                  : 'Featured Projects (Offline Fallback)'}
            </span>
            <button
              type="button"
              onClick={syncWithGitHub}
              disabled={syncState.loading}
              className="px-3 py-1.5 rounded-full border border-[#262626] text-gray-300 hover:text-primary hover:border-primary/40 transition-colors disabled:opacity-50"
            >
              <i className={`fas fa-sync-alt mr-1 ${syncState.loading ? 'animate-spin' : ''}`}></i> Refresh
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-12">
          {filters.map(f => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-5 py-2 rounded-full font-mono text-sm font-bold transition-colors ${
                activeFilter === f
                  ? 'bg-primary text-black'
                  : 'bg-[#121212] text-white hover:bg-[#262626]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Project Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProjects.map((proj, i) => (
            <div
              key={proj.github || proj.title || i}
              className="service-card p-5 flex flex-col gap-4 group hover:border-primary/40 hover:-translate-y-2 transition-all duration-300 hover:shadow-[0_10px_30px_rgba(16,185,129,0.05)] relative overflow-hidden"
            >
              {/* Animated Background Gradient on Hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>

              {/* Image */}
              <div className="w-full h-48 rounded-xl overflow-hidden bg-[#0a0a0a] z-10">
                <img
                  src={proj.image}
                  alt={proj.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              {/* Category Badge & Live Meta */}
              <div className="flex flex-wrap items-center justify-between gap-2 z-10">
                <span className="px-3 py-1 rounded-full bg-primary/10 text-primary font-mono text-xs border border-primary/20">
                  {proj.category}
                </span>
                <div className="flex items-center gap-2 text-[11px] font-mono text-gray-500">
                  {proj.language && <span>{proj.language}</span>}
                  {typeof proj.stars === 'number' && proj.stars > 0 && (
                    <span>★ {proj.stars}</span>
                  )}
                </div>
              </div>

              <h3 className="text-lg font-bold text-white font-mono z-10">{proj.title}</h3>

              <p className="text-xs text-gray-400 font-mono leading-relaxed flex-1 z-10">
                {proj.desc}
              </p>

              {proj.updatedAt && (
                <p className="text-[11px] text-gray-500 font-mono z-10">
                  Updated: {proj.updatedAt}
                </p>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 mt-2 z-10">
                {/* GitHub Button */}
                {proj.github ? (
                  <a
                    href={proj.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 px-4 py-2 rounded-full border border-[#262626] text-white text-xs font-mono hover:bg-[#262626] hover:border-white/30 transition-all duration-200"
                  >
                    <i className="fab fa-github text-xs"></i> GitHub
                  </a>
                ) : (
                  <span className="flex items-center gap-1 px-4 py-2 rounded-full border border-[#1a1a1a] text-gray-600 text-xs font-mono cursor-not-allowed">
                    <i className="fab fa-github text-xs"></i> Private
                  </span>
                )}

                {/* Live Button */}
                {proj.live ? (
                  <a
                    href={proj.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 px-4 py-2 rounded-full border border-[#262626] text-white text-xs font-mono hover:bg-[#262626] hover:border-white/30 transition-all duration-200"
                  >
                    <i className="fas fa-external-link-alt text-xs"></i> Live
                  </a>
                ) : (
                  <span className="flex items-center gap-1 px-4 py-2 rounded-full border border-[#1a1a1a] text-gray-600 text-xs font-mono cursor-not-allowed">
                    <i className="fas fa-external-link-alt text-xs"></i> No Demo
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
