import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams } from 'react-router-dom';
import moment from 'moment';
import { AnimatePresence, motion } from 'framer-motion';
import { LuCircleAlert, LuListCollapse, LuRefreshCw, LuChevronLeft, LuChevronRight } from 'react-icons/lu';
import { toast } from 'react-hot-toast';

import SpinnerLoader from '../../components/Loader/SpinnerLoader';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import RoleInfoHeader from './components/RoleInfoHeader';
import QuestionCard from '../../components/cards/QuestionCard';
import AIResponsePreview from './components/AIResponsePreview';
import Drawer from '../../components/Drawer';
import SkeletonLoader from '../../components/Loader/SkeletonLoader';
import SessionKnowledgePanel from './components/SessionKnowledgePanel';

import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPath';

const QUESTIONS_PER_PAGE = 10;

const InterviewPrep = () => {
  const { sessionId } = useParams();

  const [sessionData, setSessionData] = useState(null);
  const [allQuestions, setAllQuestions] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  const [openLearnMoreDrawer, setOpenLearnMoreDrawer] = useState(false);
  const [openKnowledgeDrawer, setOpenKnowledgeDrawer] = useState(false);
  const [explanation, setExplanation] = useState(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isUpdateLoader, setIsUpdateLoader] = useState(false);
  const [isFetchingSession, setIsFetchingSession] = useState(true);

  // Refresh button — visible only after "Load More" succeeds
  const [showRefresh, setShowRefresh] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);

  // Track newly added question IDs for visual highlight
  const [newQuestionIds, setNewQuestionIds] = useState(new Set());

  // Ref for scrolling to new questions
  const newQuestionsRef = useRef(null);

  // ─── Computed pagination ───────────────────────────────────────────────────
  const totalPages = Math.ceil(allQuestions.length / QUESTIONS_PER_PAGE);
  const paginatedQuestions = allQuestions.slice(
    (currentPage - 1) * QUESTIONS_PER_PAGE,
    currentPage * QUESTIONS_PER_PAGE
  );

  // ─── Fetch session data ────────────────────────────────────────────────────
  const fetchSessionDetailsById = useCallback(async () => {
    try {
      setIsFetchingSession(true);
      const response = await axiosInstance.get(API_PATHS.SESSION.GET_ONE(sessionId));
      if (response.data?.session) {
        setSessionData(response.data.session);
        setAllQuestions(response.data.session.questions || []);
      }
    } catch (error) {
      console.error('Error fetching session:', error);
    } finally {
      setIsFetchingSession(false);
    }
  }, [sessionId]);

  // ─── Generate concept explanation ─────────────────────────────────────────
  const generateConceptExplanation = async (question) => {
    try {
      setErrorMsg('');
      setExplanation(null);
      setIsLoading(true);
      setOpenLearnMoreDrawer(true);

      const response = await axiosInstance.post(API_PATHS.AI.GENERATE_EXPLANATION, { question });
      if (response.data) setExplanation(response.data);
    } catch (error) {
      setExplanation(null);
      setErrorMsg('Failed to generate explanation. Try again later.');
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Pin question ──────────────────────────────────────────────────────────
  const toggleQuestionPinStatus = async (questionId) => {
    try {
      const response = await axiosInstance.post(API_PATHS.QUESTION.PIN(questionId));
      if (response.data?.question) {
        toast.success('Pin status updated');
        // Update locally
        setAllQuestions((prev) =>
          prev.map((q) =>
            q._id === questionId ? { ...q, isPinned: response.data.question.isPinned } : q
          )
        );
      }
    } catch (error) {
      console.error('Error toggling pin:', error);
    }
  };

  // ─── Toggle question completion (checkbox) ────────────────────────────────
  const toggleQuestionCompleted = async (questionId) => {
    // Optimistic update already done in QuestionCard; sync with server
    try {
      const response = await axiosInstance.post(API_PATHS.QUESTION.TOGGLE_COMPLETE(questionId));
      if (response.data?.question) {
        setAllQuestions((prev) =>
          prev.map((q) =>
            q._id === questionId
              ? { ...q, isCompleted: response.data.question.isCompleted }
              : q
          )
        );
      }
    } catch (error) {
      // Revert optimistic update on failure
      setAllQuestions((prev) =>
        prev.map((q) =>
          q._id === questionId ? { ...q, isCompleted: !q.isCompleted } : q
        )
      );
      toast.error('Failed to update completion status');
      console.error('Error toggling complete:', error);
    }
  };

  // ─── Load More (always visible) ───────────────────────────────────────────
  const uploadMoreQuestions = async () => {
    try {
      setIsUpdateLoader(true);
      setErrorMsg('');

      // Step 1: Generate new questions via AI
      const aiResponse = await axiosInstance.post(API_PATHS.AI.GENERATE_QUESTIONS, {
        role: sessionData?.role,
        experience: sessionData?.experience,
        topicsToFocus: sessionData?.topicsToFocus,
        difficulty: sessionData?.difficulty,
        sessionId,
        numberOfQuestions: 10,
      });

      const generatedQuestions = aiResponse.data;

      // Step 2: Save to DB — appended, not replaced
      const response = await axiosInstance.post(API_PATHS.QUESTION.ADD_TO_SESSION, {
        sessionId,
        questions: generatedQuestions,
      });

      if (response.data?.questions) {
        const added = response.data.questions;
        const addedIds = new Set(added.map((q) => q._id));

        // Append new questions to local state (preserves order, no refetch)
        setAllQuestions((prev) => [...prev, ...added]);
        setNewQuestionIds(addedIds);

        // Show Refresh button
        setShowRefresh(true);

        // Navigate to last page so user sees new questions
        const newTotal = allQuestions.length + added.length;
        const newLastPage = Math.ceil(newTotal / QUESTIONS_PER_PAGE);
        setCurrentPage(newLastPage);

        toast.success(`Added ${added.length} new questions!`);
      }
    } catch (error) {
      const msg =
        error.response?.data?.message || 'Something went wrong. Please try again.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setIsUpdateLoader(false);
    }
  };

  // ─── Refresh button handler ────────────────────────────────────────────────
  const handleRefresh = () => {
    setShowRefresh(false);
    setNewQuestionIds(new Set());
    // Scroll to new questions area if ref set
    if (newQuestionsRef.current) {
      newQuestionsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // ─── Pagination helpers ────────────────────────────────────────────────────
  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const getPageNumbers = () => {
    const pages = [];
    const delta = 2; // pages around current
    const left = Math.max(1, currentPage - delta);
    const right = Math.min(totalPages, currentPage + delta);

    if (left > 1) {
      pages.push(1);
      if (left > 2) pages.push('...');
    }
    for (let i = left; i <= right; i++) pages.push(i);
    if (right < totalPages) {
      if (right < totalPages - 1) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  // ─── Progress stats ────────────────────────────────────────────────────────
  const totalQCount = allQuestions.length;
  const completedCount = allQuestions.filter((q) => q.isCompleted).length;
  const progressPct = totalQCount > 0 ? Math.round((completedCount / totalQCount) * 100) : 0;

  useEffect(() => {
    if (sessionId) fetchSessionDetailsById();
  }, [sessionId]);

  // Disappear refresh button if no new questions are pending
  useEffect(() => {
    if (newQuestionIds.size === 0) setShowRefresh(false);
  }, [newQuestionIds]);

  return (
    <DashboardLayout>
      <RoleInfoHeader
        role={sessionData?.role || ''}
        topicsToFocus={sessionData?.topicsToFocus || ''}
        experience={sessionData?.experience || '--'}
        questions={totalQCount || '--'}
        description={sessionData?.description || ''}
        lastUpdated={
          sessionData?.updatedAt
            ? moment(sessionData.updatedAt).format('Do MMM YYYY')
            : ''
        }
      />

      <div className="max-w-5xl mx-auto pt-6 pb-16 px-4 md:px-6">

        {/* ── Section Header ──────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Interview Q &amp; A</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {totalQCount} questions &bull; {completedCount} completed
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Progress bar badge */}
            {totalQCount > 0 && (
              <div className="flex items-center gap-2 bg-white border border-gray-100 rounded-lg px-3 py-1.5 shadow-sm">
                <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-emerald-600">{progressPct}%</span>
              </div>
            )}

            {/* Refresh button — temporary, appears after Load More */}
            <AnimatePresence>
              {showRefresh && (
                <motion.button
                  key="refresh-btn"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.2 }}
                  onClick={handleRefresh}
                  className="flex items-center gap-2 text-sm font-medium text-white bg-emerald-500 hover:bg-emerald-600 px-4 py-2 rounded-lg shadow-sm shadow-emerald-200 cursor-pointer transition-colors"
                >
                  <LuRefreshCw size={14} />
                  View New Questions
                </motion.button>
              )}
            </AnimatePresence>

            {/* Session Knowledge & Notes */}
            <button
              onClick={() => setOpenKnowledgeDrawer(true)}
              className="flex items-center gap-2 text-sm font-medium text-white bg-gray-900 hover:bg-gray-700 px-4 py-2 rounded-lg cursor-pointer transition-colors"
            >
              Session Knowledge &amp; Notes
            </button>
          </div>
        </div>

        {/* ── Error Message ────────────────────────────────────────────── */}
        {errorMsg && (
          <div className="flex items-start gap-2 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 mb-5">
            <LuCircleAlert className="mt-0.5 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* ── Main Content Grid ────────────────────────────────────────── */}
        <div className="grid grid-cols-12 gap-5">
          <div className={`col-span-12 ${openLearnMoreDrawer ? 'md:col-span-7' : 'md:col-span-12'}`}>

            {/* Loading skeleton */}
            {isFetchingSession && (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="bg-white rounded-xl border border-gray-100 p-5 animate-pulse">
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full bg-gray-200" />
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Questions list */}
            {!isFetchingSession && (
              <>
                <AnimatePresence mode="popLayout">
                  {paginatedQuestions.map((data, index) => {
                    const globalIndex = (currentPage - 1) * QUESTIONS_PER_PAGE + index + 1;
                    const isNew = newQuestionIds.has(data._id);
                    return (
                      <motion.div
                        key={data._id || index}
                        initial={{ opacity: 0, y: -16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{
                          duration: 0.35,
                          type: 'spring',
                          stiffness: 120,
                          delay: Math.min(index * 0.05, 0.4),
                          damping: 18,
                        }}
                        layout
                        layoutId={`question-${data._id || index}`}
                        ref={isNew && index === 0 ? newQuestionsRef : null}
                      >
                        <div className={isNew ? 'ring-2 ring-emerald-300 ring-offset-1 rounded-xl mb-1' : ''}>
                          <QuestionCard
                            question={data?.question}
                            answer={data?.answer}
                            onLearnMore={() => generateConceptExplanation(data.question)}
                            isPinned={data?.isPinned}
                            onTogglePin={() => toggleQuestionPinStatus(data._id)}
                            isCompleted={data?.isCompleted}
                            onToggleComplete={() => toggleQuestionCompleted(data._id)}
                            questionNumber={globalIndex}
                          />
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>

                {/* Empty state */}
                {allQuestions.length === 0 && (
                  <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-200">
                    <p className="text-gray-400 text-sm">No questions yet. Use "Load More" to generate questions.</p>
                  </div>
                )}

                {/* ── Pagination ─────────────────────────────────────── */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-8 flex-wrap">
                    {/* Prev */}
                    <button
                      onClick={() => goToPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      <LuChevronLeft size={16} />
                      Prev
                    </button>

                    {/* Page numbers */}
                    {getPageNumbers().map((p, i) =>
                      p === '...' ? (
                        <span key={`ellipsis-${i}`} className="px-2 text-gray-400 text-sm">…</span>
                      ) : (
                        <button
                          key={p}
                          onClick={() => goToPage(p)}
                          className={`w-9 h-9 text-sm font-semibold rounded-lg border transition-colors cursor-pointer
                            ${currentPage === p
                              ? 'bg-orange-500 text-white border-orange-500 shadow-sm shadow-orange-200'
                              : 'bg-white text-gray-600 border-gray-200 hover:bg-orange-50 hover:border-orange-200'
                            }`}
                        >
                          {p}
                        </button>
                      )
                    )}

                    {/* Next */}
                    <button
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      Next
                      <LuChevronRight size={16} />
                    </button>
                  </div>
                )}

                {/* Page info */}
                {totalPages > 1 && (
                  <p className="text-center text-xs text-gray-400 mt-3">
                    Page {currentPage} of {totalPages} &bull; {allQuestions.length} total questions
                  </p>
                )}

                {/* ── Load More ───────────────────────────────────────── */}
                <div className="flex items-center justify-center mt-8">
                  <button
                    type="button"
                    id="load-more-btn"
                    onClick={uploadMoreQuestions}
                    disabled={isUpdateLoader}
                    className="flex items-center gap-2.5 text-sm font-semibold text-white bg-gradient-to-r from-gray-900 to-gray-700 hover:from-orange-600 hover:to-orange-500 px-6 py-2.5 rounded-xl shadow-md hover:shadow-orange-200 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
                  >
                    {isUpdateLoader ? (
                      <>
                        <SpinnerLoader />
                        Generating Questions…
                      </>
                    ) : (
                      <>
                        <LuListCollapse size={16} />
                        Load More Questions
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* ── Drawers ──────────────────────────────────────────────────── */}
        <Drawer
          isOpen={openLearnMoreDrawer}
          onClose={() => setOpenLearnMoreDrawer(false)}
          title={!isLoading && explanation?.title}
        >
          {errorMsg && (
            <p className="flex gap-2 text-sm text-amber-600 font-medium">
              <LuCircleAlert className="mt-0.5" /> {errorMsg}
            </p>
          )}
          {isLoading && <SkeletonLoader />}
          {!isLoading && explanation && (
            <AIResponsePreview content={explanation?.explanation} />
          )}
        </Drawer>

        <Drawer
          isOpen={openKnowledgeDrawer}
          onClose={() => setOpenKnowledgeDrawer(false)}
          title="Session Knowledge Base"
        >
          <SessionKnowledgePanel sessionId={sessionId} />
        </Drawer>
      </div>
    </DashboardLayout>
  );
};

export default InterviewPrep;