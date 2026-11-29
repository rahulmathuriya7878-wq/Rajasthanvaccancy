'use client';

import React, { lazy, Suspense, useEffect, useMemo, useRef } from 'react';
import { FileSearch, Home, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getPortalSectionTitle, usePortal, type PolicyViewType } from '../context/PortalContext';
import { INITIAL_VACANCIES } from '../data/mockVacancies';
import { filterVacanciesByCategory, normalizePortalCategory } from '../utils/categoryFilter';
import { FastUpdatesGrid } from './FastUpdatesGrid';
import { HomeEditorialGuide } from './HomeEditorialGuide';
import { PrivacyPolicy } from './PrivacyPolicy';
import { TermsAndConditions } from './TermsAndConditions';
import { ContactUs } from './ContactUs';
import { AboutUs } from './AboutUs';
import { Disclaimer } from './Disclaimer';

const FullPagePostView = lazy(() =>
  import('./FullPagePostView').then((m) => ({ default: m.FullPagePostView }))
);
const CategoryArchiveView = lazy(() =>
  import('./CategoryArchiveView').then((m) => ({ default: m.CategoryArchiveView }))
);
const SitemapPage = lazy(() =>
  import('./SitemapPage').then((m) => ({ default: m.SitemapPage }))
);

interface PortalHomeClientProps {
  initialVacancyId?: string | null;
  initialCategory?: string | null;
  initialPolicy?: string | null;
  initialSearch?: string | null;
}

const VALID_POLICIES: readonly PolicyViewType[] = [
  'privacy',
  'terms',
  'contact',
  'about',
  'disclaimer',
  'sitemap',
];

export const PortalHomeClient: React.FC<PortalHomeClientProps> = ({
  initialVacancyId = null,
  initialCategory = null,
  initialPolicy = null,
  initialSearch = null,
}) => {
  const { isAdmin } = useAuth();
  const {
    lang,
    vacancies,
    filteredVacancies,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    selectedVacancy,
    activePolicyView,
    handleGoHome,
    handleSelectVacancy,
    handleSelectCategory,
    handleSelectPolicy,
    handleDeleteVacancy,
    hydrateInitialParams,
  } = usePortal();

  const hydratedKeyRef = useRef<string | null>(null);
  const routeKey = `${initialVacancyId || ''}|${initialCategory || ''}|${initialPolicy || ''}|${initialSearch || ''}`;

  useEffect(() => {
    if (hydratedKeyRef.current === routeKey) return;
    hydratedKeyRef.current = routeKey;
    hydrateInitialParams({
      vacancy: initialVacancyId,
      category: initialCategory,
      policy: initialPolicy,
      search: initialSearch,
    });
  }, [
    routeKey,
    initialVacancyId,
    initialCategory,
    initialPolicy,
    initialSearch,
    hydrateInitialParams,
  ]);

  const hasHydrated = hydratedKeyRef.current === routeKey;

  const initialResolvedPolicy = useMemo<PolicyViewType | null>(() => {
    const p = initialPolicy?.toLowerCase();
    if (p && (VALID_POLICIES as readonly string[]).includes(p)) {
      return p as PolicyViewType;
    }
    return null;
  }, [initialPolicy]);

  const initialResolvedVacancy = useMemo(() => {
    if (!initialVacancyId) return null;
    const lower = initialVacancyId.toLowerCase();
    return (
      vacancies.find((v) => v.id === initialVacancyId || v.id.toLowerCase() === lower) ||
      INITIAL_VACANCIES.find((v) => v.id === initialVacancyId || v.id.toLowerCase() === lower) ||
      null
    );
  }, [initialVacancyId, vacancies]);

  const initialResolvedCategory = useMemo(
    () => normalizePortalCategory(initialCategory),
    [initialCategory]
  );

  const effectivePolicy = hasHydrated ? activePolicyView : (activePolicyView ?? initialResolvedPolicy);
  const effectiveVacancy = hasHydrated ? selectedVacancy : (selectedVacancy ?? initialResolvedVacancy);
  const effectiveCategory = hasHydrated
    ? selectedCategory
    : (selectedCategory !== 'ALL' ? selectedCategory : initialResolvedCategory);

  const isMissingVacancyRequest = Boolean(
    initialVacancyId &&
      !effectiveVacancy &&
      !effectivePolicy &&
      effectiveCategory === 'ALL'
  );

  const categoryArchiveVacancies = useMemo(
    () => filterVacanciesByCategory(vacancies, effectiveCategory, searchQuery),
    [vacancies, effectiveCategory, searchQuery]
  );

  return (
    <div className="w-full space-y-6">
      {effectivePolicy === 'privacy' ? (
        <PrivacyPolicy lang={lang} onBack={handleGoHome} />
      ) : effectivePolicy === 'terms' ? (
        <TermsAndConditions lang={lang} onBack={handleGoHome} />
      ) : effectivePolicy === 'contact' ? (
        <ContactUs lang={lang} onBack={handleGoHome} />
      ) : effectivePolicy === 'about' ? (
        <AboutUs lang={lang} onBack={handleGoHome} />
      ) : effectivePolicy === 'disclaimer' ? (
        <Disclaimer lang={lang} onBack={handleGoHome} />
      ) : effectivePolicy === 'sitemap' ? (
        <Suspense fallback={<div className="py-12 text-center text-slate-600 text-sm">लोड हो रहा है...</div>}>
          <SitemapPage
            lang={lang}
            vacancies={vacancies}
            onBack={handleGoHome}
            onSelectVacancy={handleSelectVacancy}
            onSelectCategory={(cat) => handleSelectCategory(cat)}
            onSelectPolicy={(policy) => handleSelectPolicy(policy)}
            isAdmin={isAdmin}
          />
        </Suspense>
      ) : effectiveVacancy ? (
        <Suspense fallback={<div className="py-12 text-center text-slate-600 text-sm">पोस्ट विवरण लोड हो रहा है...</div>}>
          <FullPagePostView
            vacancy={effectiveVacancy}
            onBack={handleGoHome}
            lang={lang}
            allVacancies={vacancies}
            onSelectOtherVacancy={handleSelectVacancy}
            isAdmin={isAdmin}
            onSelectCategory={(cat) => handleSelectCategory(cat)}
            onSearchKeyword={(keyword) => {
              handleGoHome();
              setSearchQuery(keyword.replace(/^#/, ''));
            }}
          />
        </Suspense>
      ) : isMissingVacancyRequest ? (
        <div className="max-w-2xl mx-auto my-8 px-5 py-8 bg-white rounded-2xl border border-slate-200 shadow-xs text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-700 mx-auto flex items-center justify-center">
            <FileSearch className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            यह पोस्ट अब उपलब्ध नहीं है
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            मांगी गई भर्ती या सूचना हटा दी गई है या उसकी समय-सीमा समाप्त हो चुकी है। नवीनतम सरकारी नौकरी, एडमिट कार्ड और परिणाम देखने के लिए मुख्य पृष्ठ पर लौटें।
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleGoHome}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803d] hover:bg-[#166534] text-white text-xs font-bold transition cursor-pointer"
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>मुख्य पृष्ठ पर जाएं</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectCategory('latest_job')}
              className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition cursor-pointer"
            >
              लेटेस्ट जॉब्स देखें
            </button>
          </div>
        </div>
      ) : effectiveCategory !== 'ALL' ? (
        <Suspense fallback={<div className="py-12 text-center text-slate-600 text-sm">श्रेणी सूची लोड हो रही है...</div>}>
          <CategoryArchiveView
            categoryKey={effectiveCategory}
            categoryTitle={getPortalSectionTitle(effectiveCategory, lang)}
            categoryTitleHi={getPortalSectionTitle(effectiveCategory, lang)}
            vacancies={categoryArchiveVacancies}
            allVacancies={vacancies}
            lang={lang}
            onSelectVacancy={handleSelectVacancy}
            onClearCategory={handleGoHome}
            onSelectCategory={(catKey) => handleSelectCategory(catKey)}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            isAdmin={isAdmin}
            onDeleteVacancy={handleDeleteVacancy}
          />
        </Suspense>
      ) : (
        <div className="space-y-5">
          <div className="pt-1 pb-1 space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Rajasthan Vacancy 2026
            </h1>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed max-w-4xl">
              सभी प्रमुख नवीनतम भर्ती परीक्षा एवं जनकल्याणकारी सरकारी योजनाओं की सत्यापित हिंदी जानकारी।
            </p>
            <div className="inline-flex items-start sm:items-center gap-2 text-[11px] sm:text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
              <ShieldCheck className="w-4 h-4 text-[#15803d] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              <span>
                <strong>स्वतंत्र सूचना पोर्टल:</strong> यह कोई आधिकारिक सरकारी वेबसाइट नहीं है। आवेदन से पूर्व प्रत्येक पोस्ट में दिए गए मूल सरकारी पोर्टल लिंक से विवरण अवश्य सत्यापित करें।
              </span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-emerald-50/80 border border-emerald-200 rounded-xl px-3.5 py-2.5">
              <div className="flex items-center gap-2 text-xs text-slate-700">
                <span className="inline-block w-2 h-2 rounded-full bg-[#15803d] shrink-0" aria-hidden="true" />
                <span>
                  <strong className="text-slate-900">रियल-टाइम भर्ती अलर्ट:</strong> नई सरकारी नौकरी, एडमिट कार्ड और रिजल्ट की सबसे तेज़ अपडेट सीधे WhatsApp व Telegram पर पाएं।
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href="https://whatsapp.com/channel/0029VbEOVh74dTnTUUmjcS0j"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="no-link-color inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#15803d] hover:bg-[#166534] !text-white text-xs font-extrabold transition whitespace-nowrap shadow-2xs"
                >
                  <span>Join WhatsApp for Updates</span>
                </a>
                <a
                  href="https://t.me/jobalert2027"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="no-link-color inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0088cc] hover:bg-[#0077b5] !text-white text-xs font-extrabold transition whitespace-nowrap shadow-2xs"
                >
                  <span>Join Telegram for Updates</span>
                </a>
              </div>
            </div>
          </div>

          <FastUpdatesGrid
            vacancies={filteredVacancies}
            lang={lang}
            onSelectVacancy={handleSelectVacancy}
            onFilterCategory={(cat) => handleSelectCategory(cat)}
            isAdmin={isAdmin}
            onDeleteVacancy={handleDeleteVacancy}
          />

          <HomeEditorialGuide lang={lang} />
        </div>
      )}
    </div>
  );
};

export default PortalHomeClient;
