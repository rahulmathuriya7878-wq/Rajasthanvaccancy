'use client';

import React from 'react';
import Link from 'next/link';
import { Globe, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOptionalPortal } from '../context/PortalContext';
import { INITIAL_VACANCIES } from '../data/mockVacancies';
import { LanguageMode, VacancyItem } from '../types';

interface FooterProps {
  lang?: LanguageMode;
  onSelectPolicy?: (policy: 'privacy' | 'terms' | 'contact' | 'about' | 'disclaimer' | 'sitemap') => void;
  onSelectVacancy?: (item: VacancyItem) => void;
  isAdmin?: boolean;
}

export const Footer: React.FC<FooterProps> = ({
  lang: langProp,
  onSelectPolicy: onSelectPolicyProp,
  onSelectVacancy: onSelectVacancyProp,
  isAdmin: isAdminProp,
}) => {
  const { isAdmin: authIsAdmin } = useAuth();
  const portal = useOptionalPortal();
  const lang = langProp ?? portal?.lang ?? 'hi';
  const onSelectPolicy = onSelectPolicyProp ?? portal?.handleSelectPolicy ?? (() => {});
  const onSelectVacancy = onSelectVacancyProp ?? portal?.handleSelectVacancy;
  const onSelectCategory = portal?.handleSelectCategory;
  const isAdmin = isAdminProp ?? authIsAdmin;
  const isHi = lang === 'hi';
  const directoryVacancies =
    portal?.vacancies && portal.vacancies.length > 0 ? portal.vacancies : INITIAL_VACANCIES;

  return (
    <footer
      className="w-full bg-slate-50 text-slate-700 pt-8 pb-20 sm:py-10 mt-10 border-t border-slate-200"
      style={{
        fontFamily: "'Mangal', 'Noto Sans Devanagari', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Crawlable Internal Directory of Active Posts for Search Engines & Users */}
        <div className="pb-6 border-b border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-slate-900 font-bold text-sm sm:text-base flex items-center gap-2">
              <Globe className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              <span>
                {isHi
                  ? 'प्रमुख सरकारी भर्ती, एडमिट कार्ड, रिजल्ट एवं योजना डायरेक्टरी (Quick Links)'
                  : 'Rajasthan Govt Jobs, Admit Cards, Results & Schemes Directory'}
              </span>
            </h2>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {directoryVacancies.map((vac) => {
              const postTitle = isHi ? vac.shortTitleHi || vac.titleHi || vac.title : vac.shortTitle || vac.title;
              return (
                <a
                  key={vac.id}
                  href={`/?vacancy=${encodeURIComponent(vac.id)}`}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    if (onSelectVacancy) {
                      e.preventDefault();
                      onSelectVacancy(vac);
                    }
                  }}
                  className="px-2.5 py-1 bg-white hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-300 text-slate-700 border border-slate-200 rounded-md transition text-xs font-medium"
                >
                  {postTitle}
                </a>
              );
            })}
          </div>
        </div>

        {/* Transparent Publisher Info, Quick Sections & Policy Links */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pb-6 border-b border-slate-200 text-xs sm:text-sm">
          {/* Column 1: Brand & Official Non-Government Disclaimer */}
          <div className="md:col-span-5 space-y-2.5">
            <div className="text-base font-black text-slate-900">
              Rajasthan <span className="text-[#15803d]">Vacancy</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {isHi
                ? 'Rajasthan Vacancy (https://rajasthanvacancy.online) — सभी प्रमुख नवीनतम भर्ती परीक्षा एवं जनकल्याणकारी सरकारी योजनाओं की सत्यापित हिंदी जानकारी।'
                : 'Rajasthan Vacancy (https://rajasthanvacancy.online) — Verified information on all major latest recruitment exams and public welfare government schemes.'}
            </p>
            <div className="flex items-start gap-2 text-[11px] text-slate-600 bg-white border border-slate-200 rounded-lg p-2.5">
              <ShieldCheck className="w-4 h-4 text-[#15803d] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                {isHi
                  ? 'अस्वीकरण: हम किसी भी सरकारी विभाग, RPSC या RSSB से संबद्ध नहीं हैं। आवेदन से पूर्व आधिकारिक पोर्टल से अवश्य पुष्टि करें।'
                  : 'Disclaimer: Not affiliated with any government agency, RPSC, or RSSB. Always verify details on official portals.'}
              </span>
            </div>
          </div>

          {/* Column 2: Active Sections & Student Utility */}
          <div className="md:col-span-3 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
              {isHi ? 'प्रमुख श्रेणियां व टूल' : 'Key Sections & Tools'}
            </h3>
            <ul className="space-y-1.5 text-xs">
              {[
                { key: 'latest_job', label: isHi ? 'लेटेस्ट जॉब्स (Latest Jobs)' : 'Latest Jobs' },
                { key: 'admit_card', label: isHi ? 'एडमिट कार्ड (Admit Card)' : 'Admit Card' },
                { key: 'result', label: isHi ? 'परीक्षा परिणाम (Results)' : 'Results' },
                { key: 'exam_date', label: isHi ? 'परीक्षा तिथियां (Exam Date)' : 'Exam Dates' },
                { key: 'news', label: isHi ? 'लेटेस्ट न्यूज़ (Latest News)' : 'Latest News' },
                { key: 'scheme', label: isHi ? 'सरकारी योजनाएं (Sarkari Yojana)' : 'Sarkari Yojana' },
              ].map((sec) => (
                <li key={sec.key}>
                  <a
                    href={`/?category=${encodeURIComponent(sec.key)}`}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      if (onSelectCategory) {
                        e.preventDefault();
                        onSelectCategory(sec.key);
                      }
                    }}
                    className="text-slate-600 hover:text-[#15803d] hover:underline transition"
                  >
                    {sec.label}
                  </a>
                </li>
              ))}
              <li>
                <Link
                  href="/photo-signature-resize-tool"
                  className="text-slate-700 font-semibold hover:text-[#15803d] hover:underline transition"
                >
                  {isHi ? 'फोटो व सिग्नेचर रीसाइज़ टूल (Free Tool)' : 'Photo & Signature Resize Tool'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Important Legal Policies & Contact */}
          <div className="md:col-span-4 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
              {isHi ? 'नीतियां एवं संपर्क (Policies & Contact)' : 'Policies & Contact'}
            </h3>
            <ul className="grid grid-cols-2 gap-y-1.5 gap-x-3 text-xs">
              <li>
                <a
                  href="/?policy=about"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onSelectPolicy('about');
                  }}
                  className="text-slate-600 hover:text-[#15803d] hover:underline transition"
                >
                  {isHi ? 'हमारे बारे में (About Us)' : 'About Us'}
                </a>
              </li>
              <li>
                <a
                  href="/?policy=contact"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onSelectPolicy('contact');
                  }}
                  className="text-slate-600 hover:text-[#15803d] hover:underline transition"
                >
                  {isHi ? 'संपर्क करें (Contact Us)' : 'Contact Us'}
                </a>
              </li>
              <li>
                <a
                  href="/?policy=privacy"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onSelectPolicy('privacy');
                  }}
                  className="text-slate-600 hover:text-[#15803d] hover:underline transition"
                >
                  {isHi ? 'गोपनीयता नीति (Privacy)' : 'Privacy Policy'}
                </a>
              </li>
              <li>
                <a
                  href="/?policy=terms"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onSelectPolicy('terms');
                  }}
                  className="text-slate-600 hover:text-[#15803d] hover:underline transition"
                >
                  {isHi ? 'नियम व शर्तें (Terms)' : 'Terms & Conditions'}
                </a>
              </li>
              <li>
                <a
                  href="/?policy=disclaimer"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onSelectPolicy('disclaimer');
                  }}
                  className="text-slate-600 hover:text-[#15803d] hover:underline transition"
                >
                  {isHi ? 'अस्वीकरण (Disclaimer)' : 'Disclaimer'}
                </a>
              </li>
              <li>
                <a
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-600 hover:text-[#15803d] hover:underline transition"
                >
                  XML Sitemap
                </a>
              </li>
            </ul>
            <div className="pt-2 flex items-center gap-1.5 text-xs text-slate-600">
              <Mail className="w-3.5 h-3.5 text-[#15803d] shrink-0" aria-hidden="true" />
              <a
                href="mailto:rahulmathuriya7878@gmail.com"
                className="font-mono font-semibold text-slate-800 hover:text-[#15803d] hover:underline"
              >
                rahulmathuriya7878@gmail.com
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-600">
          <div>
            © {new Date().getFullYear()} Rajasthan Vacancy (rajasthanvacancy.online) —{' '}
            {isHi ? 'सर्वाधिकार सुरक्षित।' : 'All Rights Reserved.'}
          </div>
          {isAdmin && (
            <a
              href="/?policy=sitemap"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                onSelectPolicy('sitemap');
              }}
              className="hover:text-[#15803d] transition cursor-pointer font-semibold text-slate-700"
            >
              {isHi ? 'HTML साइटमैप (Admin)' : 'HTML Sitemap'}
            </a>
          )}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
