'use client';

import React from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Search,
  ExternalLink,
  Trash2,
  ShieldCheck,
} from 'lucide-react';
import { VacancyItem, LanguageMode } from '../types';
import { AdSection } from './AdSection';
import { AdSlotWrapper } from './AdSlotWrapper';
import { formatDisplayDate, compareVacanciesNewestFirst } from '../utils/dateUtils';
import { filterVacanciesByCategory, matchesVacancyCategory } from '../utils/categoryFilter';

interface CategoryArchiveViewProps {
  categoryKey: string;
  categoryTitle: string;
  categoryTitleHi: string;
  vacancies: VacancyItem[];
  allVacancies: VacancyItem[];
  lang: LanguageMode;
  onSelectVacancy: (item: VacancyItem) => void;
  onClearCategory: () => void;
  onSelectCategory: (catKey: string) => void;
  searchQuery?: string;
  setSearchQuery?: (q: string) => void;
  isAdmin?: boolean;
  onDeleteVacancy?: (id: string) => void;
}

const ALL_CATEGORY_DEFINITIONS = [
  { key: 'latest_job', title: 'Latest Jobs', titleHi: 'सरकारी भर्तियां' },
  { key: 'admit_card', title: 'Admit Card', titleHi: 'प्रवेश पत्र' },
  { key: 'result', title: 'Results', titleHi: 'रिजल्ट' },
  { key: 'exam_date', title: 'Exam Date', titleHi: 'परीक्षा तिथि' },
  { key: 'news', title: 'Latest News', titleHi: 'लेटेस्ट न्यूज़' },
  { key: 'scheme', title: 'Sarkari Yojana', titleHi: 'सरकारी योजनाएं' },
  { key: 'answer_key', title: 'Answer Key', titleHi: 'उत्तर कुंजी' },
  { key: 'syllabus', title: 'Syllabus', titleHi: 'सिलेबस' },
] as const;

export const CategoryArchiveView: React.FC<CategoryArchiveViewProps> = ({
  categoryKey,
  categoryTitle,
  categoryTitleHi,
  vacancies,
  allVacancies,
  lang,
  onSelectVacancy,
  onClearCategory,
  onSelectCategory,
  searchQuery = '',
  setSearchQuery,
  isAdmin = false,
  onDeleteVacancy,
}) => {
  const isHi = lang === 'hi';

  const strictCategoryVacancies = vacancies.filter((item) =>
    matchesVacancyCategory(item, categoryKey)
  );

  // Only list categories that currently have published posts so users & crawlers never hit empty archives
  const activeSections = ALL_CATEGORY_DEFINITIONS.filter(
    (sec) => sec.key === categoryKey || filterVacanciesByCategory(allVacancies, sec.key).length > 0
  );

  const recentPosts = [...allVacancies]
    .sort(compareVacanciesNewestFirst)
    .slice(0, 10);

  return (
    <div className="w-full space-y-6">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500 flex items-center gap-1.5 flex-wrap">
        <button
          type="button"
          onClick={onClearCategory}
          className="text-[#15803d] hover:underline font-bold flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isHi ? 'मुख्य पृष्ठ (होम)' : 'Home'}</span>
        </button>
        <ChevronRight className="w-3 h-3 text-slate-400" aria-hidden="true" />
        <span className="text-slate-400">{isHi ? 'श्रेणी' : 'Category'}</span>
        <ChevronRight className="w-3 h-3 text-slate-400" aria-hidden="true" />
        <span className="text-slate-800 font-bold headlight">
          {isHi ? categoryTitleHi : categoryTitle}
        </span>
      </nav>

      {/* Category Archive Header Card */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#15803d] mb-1">
            <span>
              {categoryKey === 'scheme'
                ? (isHi ? 'सरकारी योजना अभिलेखागार' : 'Sarkari Yojana Archive')
                : (isHi ? 'श्रेणी अभिलेखागार' : 'Category Archive')}
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="text-slate-500 font-medium tabular-nums">
              {strictCategoryVacancies.length} {categoryKey === 'scheme' ? (isHi ? 'योजनाएं उपलब्ध' : 'Schemes found') : (isHi ? 'पोस्ट उपलब्ध' : 'Posts found')}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 headlight">
            {isHi ? categoryTitleHi : categoryTitle}
          </h1>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
            {categoryKey === 'scheme'
              ? (isHi
                  ? 'राजस्थान एवं केंद्र सरकार की सभी जनकल्याणकारी योजनाओं, छात्रवृत्ति, लोन सब्सिडी, पात्रता शर्तें, आवश्यक दस्तावेज व ऑनलाइन आवेदन की संपूर्ण जानकारी।'
                  : 'Complete details of Rajasthan & Central Government welfare schemes, scholarships, subsidies, eligibility, documents, and online apply portals.')
              : (isHi
                  ? `${categoryTitleHi} से संबंधित सभी सत्यापित सूचनाएं, पात्रता विवरण, महत्वपूर्ण तिथियां एवं आधिकारिक पोर्टल लिंक्स।`
                  : `All verified notifications, eligibility summaries, important dates, and official portal links under ${categoryTitle}.`)}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-center flex-wrap shrink-0">
          <button
            type="button"
            onClick={onClearCategory}
            className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isHi ? 'सभी अपडेट्स देखें' : 'View All Updates'}</span>
          </button>
        </div>
      </div>

      {/* 2-Column Desktop Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Posts Archive List */}
        <div className="lg:col-span-8 space-y-4">
          {strictCategoryVacancies.length > 0 ? (
            <div className="space-y-4">
              {strictCategoryVacancies.map((item) => {
                const title = isHi ? (item.titleHi || item.title) : item.title;
                const excerpt = isHi
                  ? (item.briefSummaryHi || item.briefSummary || '')
                  : (item.briefSummary || item.briefSummaryHi || '');
                const date = formatDisplayDate(item.updatedAt || item.importantDates?.notificationDate || item.createdAt);

                return (
                  <article
                    key={item.id}
                    className="inside-article job-archive-card bg-white p-4 sm:p-5 border border-slate-200 shadow-xs rounded-md hover:border-slate-300 transition-all min-w-0 max-w-full overflow-hidden"
                  >
                    <header className="entry-header">
                      {isAdmin && (
                        <div className="mb-2 p-2 bg-amber-50 border border-amber-200 rounded flex items-center justify-between text-xs">
                          <span className="font-bold text-amber-900 flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                            <span>एडमिन कंट्रोल्स</span>
                          </span>
                          <div className="flex items-center gap-2">
                            {onDeleteVacancy && (
                              <button
                                type="button"
                                onClick={() => onDeleteVacancy(item.id)}
                                className="px-2 py-0.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded flex items-center gap-1 transition cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" aria-hidden="true" />
                                <span>डिलीट करें</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}

                      <h2 className="entry-title leading-snug mb-2">
                        <a
                          href={`/?vacancy=${encodeURIComponent(item.id)}`}
                          onClick={(e) => {
                            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                            e.preventDefault();
                            onSelectVacancy(item);
                          }}
                          className="post-title-link transition cursor-pointer inline-block no-underline"
                          style={{ color: '#0066cc', textDecoration: 'none' }}
                        >
                          {title}
                        </a>
                      </h2>

                      <div className="entry-meta text-xs text-[#575760] flex items-center gap-2 flex-wrap mb-2">
                        <span className="posted-on">
                          <time className="entry-date published">{date}</time>
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="byline">
                          by{' '}
                          <a
                            href="/?policy=about"
                            className="font-bold text-[#0056b3] hover:underline"
                          >
                            Rajasthan Vacancy Editorial
                          </a>
                        </span>
                        {item.organization && (
                          <>
                            <span className="text-slate-300">•</span>
                            <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-bold text-[11px]">
                              {item.organization}
                            </span>
                          </>
                        )}
                        {item.totalPosts && (
                          <>
                            <span className="text-slate-300">•</span>
                            <span className="bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded font-semibold text-[11px]">
                              {typeof item.totalPosts === 'number' ? `${item.totalPosts} पद` : item.totalPosts}
                            </span>
                          </>
                        )}
                      </div>
                    </header>

                    {excerpt && (
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                        {excerpt}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-xl p-8 border border-slate-200 text-center space-y-3">
              <p className="text-sm text-slate-600">
                {isHi ? 'इस श्रेणी में वर्तमान में कोई पोस्ट उपलब्ध नहीं है।' : 'No posts found in this category.'}
              </p>
              <button
                type="button"
                onClick={onClearCategory}
                className="px-4 py-2 rounded-lg bg-[#15803d] text-white text-xs font-bold hover:bg-[#166534] transition cursor-pointer"
              >
                {isHi ? 'सभी सरकारी भर्तियां एवं परिणाम देखें' : 'View All Vacancies & Updates'}
              </button>
            </div>
          )}

          {/* Only serve ads when meaningful publisher content exists (never on empty/thin archives) */}
          {strictCategoryVacancies.length >= 2 && (
            <div className="pt-2">
              <AdSlotWrapper
                height={130}
                ariaLabel={isHi ? 'विज्ञापन (Advertisement)' : 'Advertisement'}
                skeletonLabel={isHi ? 'विज्ञापन (Advertisement)' : 'Advertisement'}
              >
                <AdSection slot="3785509362" minHeight={90} embedded />
              </AdSlotWrapper>
            </div>
          )}
        </div>

        {/* Right Column: Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          {/* 1. Sidebar Search Widget */}
          <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-2 mb-3 headlight">
              {categoryKey === 'scheme'
                ? (isHi ? 'सरकारी योजना खोजें' : 'Search Schemes')
                : (isHi ? 'भर्ती या सूचना खोजें' : 'Search Posts')}
            </h3>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
                placeholder={categoryKey === 'scheme' ? (isHi ? 'योजना का नाम खोजें...' : 'Search scheme...') : (isHi ? 'यहाँ सर्च करें...' : 'Search here...')}
                className="w-full bg-slate-50 focus:bg-white text-slate-900 text-xs pl-8 pr-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-[#15803d]"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            </div>
          </div>

          {/* 2. Active Category Sections Filter */}
          <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-2 mb-3 headlight">
              {isHi ? 'मुख्य सेक्शंस' : 'Important Sections'}
            </h3>
            <div className="space-y-1.5">
              {activeSections.map((sec) => {
                const isCurrent = categoryKey === sec.key;
                return (
                  <a
                    key={sec.key}
                    href={`/?category=${encodeURIComponent(sec.key)}`}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      onSelectCategory(sec.key);
                    }}
                    className={`no-link-color w-full text-left px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      isCurrent
                        ? 'bg-[#15803d] !text-white shadow-xs'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-[#15803d]'
                    }`}
                  >
                    <span>{isHi ? sec.titleHi : sec.title}</span>
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* 3. Social Media Communities */}
          <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-2 headlight">
              {isHi ? 'सोशल मीडिया से जुड़ें' : 'Join Our Communities'}
            </h3>
            <p className="text-xs text-slate-600">
              {isHi
                ? 'सरकारी नौकरी, एडमिट कार्ड और रिजल्ट की सबसे तेज अपडेट सीधे अपने फोन पर पाएं।'
                : 'Get fastest job and result updates directly on WhatsApp & Telegram.'}
            </p>
            <div className="space-y-2">
              <a
                href="https://whatsapp.com/channel/0029VbEOVh74dTnTUUmjcS0j"
                target="_blank"
                rel="noopener noreferrer"
                className="no-link-color w-full bg-[#15803d] hover:bg-[#166534] !text-white text-xs font-black py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 transition shadow-xs"
              >
                <span>Join WhatsApp Channel</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <a
                href="https://t.me/rajsthan_vacancy"
                target="_blank"
                rel="noopener noreferrer"
                className="no-link-color w-full bg-[#0369a1] hover:bg-[#075985] !text-white text-xs font-black py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 transition shadow-xs"
              >
                <span>Join Telegram Channel</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* 4. Recent Posts Widget */}
          <div className="bg-white rounded-xl p-4 border border-blue-100 shadow-xs">
            <h3
              className="text-xs font-extrabold uppercase tracking-wider text-[#0056b3] border-b border-blue-200 pb-2 mb-3 flex items-center gap-1.5"
              style={{ color: '#0056b3' }}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#0056b3] inline-block shrink-0" aria-hidden="true" />
              <span className="text-[#0056b3]">{isHi ? 'हाल ही की पोस्ट (Recent Posts)' : 'Recent Posts'}</span>
            </h3>
            <ul className="divide-y divide-blue-50">
              {recentPosts.map((post) => (
                <li key={post.id} className="py-2.5 first:pt-0 last:pb-0">
                  <a
                    href={`/?vacancy=${encodeURIComponent(post.id)}`}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      onSelectVacancy(post);
                    }}
                    className="text-left text-xs font-bold text-[#0056b3] hover:text-blue-900 hover:underline transition line-clamp-2 cursor-pointer block leading-snug group"
                    style={{ color: '#0056b3' }}
                    title={isHi ? post.titleHi : post.title}
                  >
                    <span className="text-[#0056b3] group-hover:text-blue-900 group-hover:underline">
                      {isHi ? (post.titleHi || post.title) : post.title}
                    </span>
                  </a>
                  <span className="text-[10px] text-blue-700/80 mt-1 block font-medium">
                    {formatDisplayDate(post.updatedAt || post.importantDates?.notificationDate || post.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};
