import React, { useState } from 'react';
import { BookOpen, Sparkles, ShieldCheck, HeartHandshake, FlaskConical, Award, ChevronDown, ChevronUp } from 'lucide-react';
import AudioButton from './AudioButton';
import { shastraWisdom } from '../data/shastraWisdom';

const iconMap = {
  FlaskConical:  FlaskConical,
  ShieldCheck:   ShieldCheck,
  HeartHandshake: HeartHandshake,
};

function ShastraCard({ item, t, lang }) {
  const [expanded, setExpanded] = useState(true);
  const Icon  = iconMap[item.icon] || BookOpen;
  const title = t[item.titleKey] || item.id;
  const topic = t[item.topicKey] || '';
  const text  = t[item.textKey]  || '';

  const speech = `${title}. ${topic}. ${text}. Modern scientific proof: ${item.modernBioParallel}`;

  return (
    <div className="bg-white rounded-3xl border border-[#E5E0D8] shadow-sm overflow-hidden">
      {/* Card Header */}
      <div
        className="flex items-start justify-between gap-4 p-6 cursor-pointer select-none"
        onClick={() => setExpanded(e => !e)}
      >
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#2D6A4F] flex items-center justify-center shadow-md shrink-0">
            <Icon className="w-6 h-6 text-amber-300" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-bold uppercase tracking-wider text-[#D97706] block mb-0.5">
              {item.author} · {item.era}
            </span>
            <h3 className="text-lg font-extrabold text-[#1F2937] leading-snug">
              {title}
            </h3>
            <p className="text-xs text-[#2D6A4F] font-semibold mt-0.5">{topic}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 mt-1">
          <AudioButton text={speech} lang={lang} label={t.listenAudio} />
          <div className="text-gray-400">
            {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </div>
        </div>
      </div>

      {/* Collapsible Body */}
      {expanded && (
        <div className="px-6 pb-6 space-y-4 border-t border-gray-100 pt-5">

          {/* Sanskrit Shloka */}
          <div className="bg-[#FAF8F5] border-l-4 border-[#D97706] p-4 rounded-xl space-y-2">
            <p className="font-serif italic text-sm md:text-base text-amber-900 font-bold leading-relaxed">
              "{item.sanskritQuote}"
            </p>
            <p className="text-xs text-gray-600 font-medium leading-relaxed">
              <span className="font-bold text-gray-700">Meaning: </span>
              {item.sanskritMeaning}
            </p>
          </div>

          {/* Plain Explanation */}
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400 block">
              Plain Explanation for Farmers:
            </span>
            <p className="text-sm text-gray-700 leading-relaxed">{text}</p>
          </div>

          {/* Modern Science Callout */}
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl space-y-2">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#2D6A4F]" />
              <span className="text-xs font-extrabold text-[#2D6A4F] uppercase tracking-wider">
                Modern Microbiology Proof:
              </span>
            </div>
            <p className="text-xs text-emerald-900 leading-relaxed font-medium">
              {item.modernBioParallel}
            </p>
            <div className="flex items-center gap-2 text-[11px] text-[#D97706] font-bold pt-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Linked Bio-Input: {item.relatedInput}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ModuleWisdom({ lang, t }) {
  return (
    <div className="space-y-8">

      {/* ── Module Header ─────────────────────────────────────── */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-[#E5E0D8] shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#D97706] bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
              Module 5 · Indigenous Scientific Heritage
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-[#1F2937]">
              {t.wisdomHeader}
            </h2>
            <p className="text-xs md:text-sm text-gray-500 leading-relaxed max-w-2xl">
              {t.wisdomSubhead}
            </p>
          </div>
          <AudioButton
            text={`${t.wisdomHeader}. ${t.wisdomSubhead}`}
            lang={lang}
            label={t.listenAudio}
            className="shrink-0 self-start"
          />
        </div>

        {/* Timeline strip */}
        <div className="flex gap-0 mt-4 overflow-x-auto pb-1">
          {[
            { year: '~1500 BCE', label: 'Atharvaveda' },
            { year: '~400 BCE',  label: 'Krishi-Parashara' },
            { year: '~1000 CE',  label: 'Vrikshayurveda' },
            { year: '2026 CE',   label: 'Modern Science ✓' },
          ].map(({ year, label }, i, arr) => (
            <div key={label} className="flex items-center shrink-0">
              <div className="flex flex-col items-center px-4 py-2">
                <span className="text-[10px] text-gray-400 font-bold">{year}</span>
                <div className="w-2.5 h-2.5 rounded-full bg-[#2D6A4F] mt-1 mb-1" />
                <span className="text-[11px] font-bold text-[#1F2937] text-center">{label}</span>
              </div>
              {i < arr.length - 1 && (
                <div className="h-px w-8 bg-gray-300 self-center" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── Shastra Cards ─────────────────────────────────────── */}
      <div className="space-y-5">
        {shastraWisdom.map(item => (
          <ShastraCard key={item.id} item={item} t={t} lang={lang} />
        ))}
      </div>

      {/* ── Summary Principles Banner ─────────────────────────── */}
      <div className="bg-gradient-to-br from-[#1B4332] to-[#2D6A4F] rounded-3xl p-6 md:p-8 text-white space-y-4">
        <h3 className="text-xl font-extrabold text-amber-300">
          4 Universal Principles of Indian Indigenous Agriculture
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {
              emoji: '🌱',
              title: 'Feed the Soil, Not the Plant',
              desc: 'Jeevamrut multiplies rhizosphere microbes that convert locked minerals into plant-available nutrients — no chemical burn.'
            },
            {
              emoji: '🛡️',
              title: 'Protect Seeds from Birth',
              desc: 'Beejamrut\'s Actinomycetes coat eliminates Fusarium & Pythium before the first root tip emerges — zero fungicide cost.'
            },
            {
              emoji: '💧',
              title: 'Cover & Conserve (Achhadan)',
              desc: 'Dense crop-residue mulching retains 40% more soil moisture and triggers dormant earthworm cocoons — natural drought shield.'
            },
            {
              emoji: '♾️',
              title: 'Return What You Take',
              desc: 'Vedic circular economy: every harvest must return crop residues, ash, and organic matter to maintain perpetual fertility.'
            },
          ].map(({ emoji, title, desc }) => (
            <div key={title} className="bg-white/10 rounded-2xl p-4 space-y-1.5 border border-white/15">
              <div className="text-2xl">{emoji}</div>
              <h4 className="font-bold text-amber-200 text-sm">{title}</h4>
              <p className="text-xs text-emerald-100/80 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
