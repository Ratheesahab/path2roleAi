import React from 'react'

const RoleInfoHeader = ({
    role,
    topicsToFocus,
    experience,
    questions,
    description,
    lastUpdated
}) => {
  return (
    <div className="bg-white border-b border-gray-100 shadow-sm relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 md:px-6">
            <div className="py-8 flex flex-col justify-center relative z-10">
                <div className="flex-1 min-w-0 pr-0 md:pr-[35%]">
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900 truncate">{role}</h2>
                    <p className="text-sm text-gray-500 mt-1.5 line-clamp-1">{topicsToFocus}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 mt-4">
                    <span className="text-[11px] font-semibold text-white bg-gray-900 px-3 py-1 rounded-full">
                        {experience} {Number(experience) === 1 ? 'yr' : 'yrs'} exp
                    </span>
                    <span className="text-[11px] font-semibold text-white bg-orange-500 px-3 py-1 rounded-full">
                        {questions} Q&amp;A
                    </span>
                    <span className="text-[11px] font-semibold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                        Updated: {lastUpdated}
                    </span>
                </div>
            </div>
        </div>

        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-[35%] h-full hidden md:flex items-center justify-center overflow-hidden pointer-events-none">
            <div className="w-20 h-20 bg-lime-400 blur-[70px] animate-blob1 opacity-70" />
            <div className="w-20 h-20 bg-teal-400 blur-[70px] animate-blob2 opacity-70" />
            <div className="w-20 h-20 bg-cyan-300 blur-[70px] animate-blob3 opacity-70" />
            <div className="w-16 h-16 bg-fuchsia-300 blur-[65px] opacity-60" />
        </div>
    </div>
  )
}

export default RoleInfoHeader