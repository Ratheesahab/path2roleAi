import React from 'react';
import { LuTrash2, LuCircleCheck } from 'react-icons/lu';
import { getInitials } from '../../utils/helper';

const SummaryCard = ({
  colors,
  role,
  topicsToFocus,
  experience,
  questions,
  description,
  lastUpdated,
  onSelect,
  onDelete,
  completedCount = 0,
  totalCount = 0,
  progressPct = 0,
}) => {
  return (
    <div
      className="bg-white border border-gray-100 rounded-2xl overflow-hidden cursor-pointer hover:shadow-xl shadow-sm transition-all duration-300 relative group"
      onClick={onSelect}
    >
      {/* Colour header band */}
      <div
        className="rounded-t-2xl p-5 relative"
        style={{ background: colors?.bgcolor }}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3.5">
            {/* Avatar */}
            <div className="flex-shrink-0 w-12 h-12 bg-white/90 backdrop-blur-md rounded-xl flex items-center justify-center shadow-sm border border-white/50">
              <span className="text-base font-bold text-gray-800">{getInitials(role)}</span>
            </div>

            {/* Role + topics */}
            <div className="flex-1 min-w-0">
              <h2 className="text-[16px] font-bold text-gray-900 leading-tight truncate">{role}</h2>
              <p className="text-xs text-gray-600 mt-1 line-clamp-1 opacity-80">{topicsToFocus}</p>
            </div>
          </div>

          {/* Delete button — hover only */}
          <button
            className="hidden group-hover:flex items-center gap-1.5 text-xs text-rose-500 font-medium bg-white/80 backdrop-blur-sm px-2.5 py-1.5 rounded-lg border border-rose-100 hover:border-rose-300 cursor-pointer flex-shrink-0 ml-2 transition-all hover:scale-105 active:scale-95"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
          >
            <LuTrash2 size={13} />
          </button>
        </div>

        {/* Per-session progress bar */}
        {totalCount > 0 && (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Progress</span>
              <span className="text-[10px] font-bold text-gray-700">{progressPct}%</span>
            </div>
            <div className="w-full h-2 bg-black/5 rounded-full overflow-hidden border border-white/20">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-700 ease-out shadow-[0_0_8px_rgba(16,185,129,0.4)]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="px-5 py-4 bg-white">
        {/* Tag pills */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span className="text-[10px] font-bold text-gray-600 px-3 py-1 border border-gray-100 rounded-full bg-gray-50/50">
            {experience} {Number(experience) === 1 ? 'YR' : 'YRS'} EXP
          </span>
          <span className="text-[10px] font-bold text-gray-600 px-3 py-1 border border-gray-100 rounded-full bg-gray-50/50">
            {questions} Q&amp;A
          </span>
          {totalCount > 0 && (
            <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 px-3 py-1 border border-emerald-100 rounded-full bg-emerald-50/50">
              <LuCircleCheck size={10} className="stroke-[3]" />
              {completedCount}/{totalCount} DONE
            </span>
          )}
        </div>

        {/* Description */}
        {description && (
          <p className="text-[12px] text-gray-500 font-medium line-clamp-2 mb-3 leading-relaxed">{description}</p>
        )}

        {/* Date */}
        <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-50">
           <p className="text-[10px] text-gray-400 font-medium">Updated {lastUpdated}</p>
           <div className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
        </div>
      </div>
    </div>
  );
};

export default SummaryCard;