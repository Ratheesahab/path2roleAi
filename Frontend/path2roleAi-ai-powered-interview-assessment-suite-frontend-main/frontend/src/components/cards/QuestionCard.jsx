import React, { useState, useRef, useEffect } from "react";
import { LuChevronDown, LuPin, LuPinOff, LuSparkles, LuCheck } from "react-icons/lu";
import AIResponsePreview from "../../pages/InterviewPrep/components/AIResponsePreview";

const QuestionCard = ({
    question,
    answer,
    onLearnMore,
    isPinned,
    onTogglePin,
    isCompleted,
    onToggleComplete,
    questionNumber,
}) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [height, setHeight] = useState(0);
    const [localCompleted, setLocalCompleted] = useState(isCompleted || false);
    const contentRef = useRef(null);

    // Sync local state when parent updates (e.g. after page reload)
    useEffect(() => {
        setLocalCompleted(isCompleted || false);
    }, [isCompleted]);

    useEffect(() => {
        if (isExpanded && contentRef.current) {
            setHeight(contentRef.current.scrollHeight + 10);
        } else {
            setHeight(0);
        }
    }, [isExpanded]);

    const toggleExpand = () => setIsExpanded((prev) => !prev);

    const handleComplete = () => {
        // Optimistic update
        setLocalCompleted((prev) => !prev);
        onToggleComplete && onToggleComplete();
    };

    return (
        <div
            className={`bg-white rounded-xl mb-3 overflow-hidden shadow-sm border transition-all duration-300 group
                ${localCompleted
                    ? "border-l-4 border-l-emerald-400 border-gray-100/60 bg-emerald-50/30"
                    : "border border-gray-100/80 hover:shadow-md hover:border-orange-100"
                }`}
        >
            <div className="py-4 px-5">
                {/* Top Row: Checkbox + Question + Actions */}
                <div className="flex items-start gap-3">
                    {/* Completion Checkbox */}
                    <button
                        id={`complete-btn-${questionNumber}`}
                        onClick={handleComplete}
                        title={localCompleted ? "Mark as pending" : "Mark as completed"}
                        className={`flex-shrink-0 mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200 cursor-pointer
                            ${localCompleted
                                ? "bg-emerald-500 border-emerald-500 shadow-sm shadow-emerald-200"
                                : "border-gray-300 hover:border-emerald-400 bg-white"
                            }`}
                    >
                        {localCompleted && <LuCheck size={11} className="text-white stroke-[3]" />}
                    </button>

                    {/* Question Number Badge */}
                    <span className="flex-shrink-0 text-xs font-bold text-gray-400 leading-5 min-w-[1.5rem]">
                        {questionNumber != null ? `Q${questionNumber}` : "Q"}
                    </span>

                    {/* Question Text */}
                    <h3
                        className={`flex-1 text-sm font-medium leading-5 cursor-pointer transition-colors duration-200
                            ${localCompleted ? "text-gray-400 line-through decoration-emerald-400" : "text-gray-800"}`}
                        onClick={toggleExpand}
                    >
                        {question}
                    </h3>

                    {/* Action Buttons */}
                    <div className="flex-shrink-0 flex items-center gap-1.5 ml-2">
                        <div className={`flex gap-1.5 ${isExpanded ? "flex" : "hidden group-hover:flex"}`}>
                            <button
                                className="flex items-center gap-1.5 text-xs text-indigo-700 font-medium bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-100 hover:border-indigo-300 hover:bg-indigo-100 cursor-pointer transition-colors"
                                onClick={onTogglePin}
                                title={isPinned ? "Unpin question" : "Pin question"}
                            >
                                {isPinned ? <LuPinOff size={12} /> : <LuPin size={12} />}
                            </button>

                            <button
                                className="flex items-center gap-1.5 text-xs text-cyan-700 font-medium bg-cyan-50 px-2.5 py-1 rounded-md border border-cyan-100 hover:border-cyan-300 hover:bg-cyan-100 cursor-pointer transition-colors"
                                onClick={() => {
                                    setIsExpanded(true);
                                    onLearnMore && onLearnMore();
                                }}
                                title="Get AI explanation"
                            >
                                <LuSparkles size={12} />
                                <span className="hidden md:block">Learn More</span>
                            </button>
                        </div>

                        <button
                            className="text-gray-400 hover:text-gray-600 cursor-pointer p-1 rounded-md hover:bg-gray-100 transition-colors"
                            onClick={toggleExpand}
                        >
                            <LuChevronDown
                                size={18}
                                className={`transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`}
                            />
                        </button>
                    </div>
                </div>

                {/* Expandable Answer Section */}
                <div
                    className="overflow-hidden transition-all duration-300 ease-in-out"
                    style={{ maxHeight: `${height}px` }}
                >
                    <div
                        className="mt-4 ml-14 text-gray-600 bg-gray-50 px-4 py-3 rounded-lg border border-gray-100"
                        ref={contentRef}
                    >
                        <AIResponsePreview content={answer} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default QuestionCard;