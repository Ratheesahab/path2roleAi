import React, { useEffect, useState } from 'react';
import { LuPlus, LuActivity, LuBookOpen, LuTrophy, LuCircleCheck, LuTarget } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
import moment from 'moment';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

import DashboardLayout from '../../components/layouts/DashboardLayout';
import SummaryCard from '../../components/cards/SummaryCard';
import Modal from '../../components/Modal';
import DeleteAlertContent from '../../components/DeleteAlertContent';

import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPath';
import { CARD_BG } from '../../utils/data';
import CreateSessionForm from './CreateSessionForm';

// ─── Custom Pie label ─────────────────────────────────────────────────────────
const PieLabel = ({ cx, cy, percentage }) => (
  <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central">
    <tspan x={cx} dy="-0.3em" fontSize="22" fontWeight="700" fill="#1f2937">
      {percentage}%
    </tspan>
    <tspan x={cx} dy="1.4em" fontSize="11" fill="#6b7280">
      complete
    </tspan>
  </text>
);

// ─── Stat Card ────────────────────────────────────────────────────────────────
const StatCard = ({ icon, label, value, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.92, y: 10 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    transition={{ delay, duration: 0.4, type: 'spring', stiffness: 120 }}
    className="bg-white dark:bg-[#1a1c23] p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex items-center gap-4"
  >
    <div className={`p-3 rounded-xl ${color}`}>{icon}</div>
    <div>
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
      <h3 className="text-2xl font-bold text-gray-800 dark:text-white">{value}</h3>
    </div>
  </motion.div>
);

const Dashboard = () => {
  const navigate = useNavigate();

  const [openCreateModal, setOpenCreateModal] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [openDeleteAlert, setOpenDeleteAlert] = useState({ open: false, data: null });

  // ─── Fetch sessions ──────────────────────────────────────────────────────
  const fetchAllSessions = async () => {
    try {
      const response = await axiosInstance.get(API_PATHS.SESSION.GET_ALL);
      setSessions(response.data || []);
    } catch (error) {
      console.error('Error while fetching sessions', error);
    }
  };

  const deleteSession = async (sessionData) => {
    try {
      await axiosInstance.delete(API_PATHS.SESSION.DELETE(sessionData?._id));
      toast.success('Session Deleted Successfully');
      setOpenDeleteAlert({ open: false, data: null });
      fetchAllSessions();
    } catch (error) {
      console.error('Error deleting session:', error);
    }
  };

  useEffect(() => {
    fetchAllSessions();
  }, []);

  // ─── Compute aggregate stats ─────────────────────────────────────────────
  const totalSessions = sessions.length;
  let totalQuestions = 0;
  let totalCompleted = 0;
  const topicCounts = {};
  const timelineData = [];

  const sortedSessions = [...sessions].sort(
    (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
  );

  sortedSessions.forEach((s) => {
    const qs = s.questions || [];
    totalQuestions += qs.length;
    totalCompleted += qs.filter((q) => q.isCompleted).length;

    // Topic aggregation
    const topic = s.topicsToFocus || 'General';
    topicCounts[topic] = (topicCounts[topic] || 0) + 1;

    // Timeline aggregation
    const dateStr = moment(s.createdAt).format('MMM DD');
    const existing = timelineData.find((d) => d.date === dateStr);
    if (existing) {
      existing.sessions += 1;
      existing.questions += qs.length;
    } else {
      timelineData.push({ date: dateStr, sessions: 1, questions: qs.length });
    }
  });

  const totalRemaining = totalQuestions - totalCompleted;
  const overallPct = totalQuestions > 0 ? Math.round((totalCompleted / totalQuestions) * 100) : 0;
  const avgQuestions = totalSessions ? Math.round(totalQuestions / totalSessions) : 0;

  const barChartData = Object.keys(topicCounts)
    .map((key) => ({
      topic: key.length > 12 ? key.substring(0, 12) + '…' : key,
      count: topicCounts[key],
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Pie chart data
  const pieData = [
    { name: 'Completed', value: totalCompleted, color: '#10b981' },
    { name: 'Remaining', value: totalRemaining, color: '#e5e7eb' },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto pt-8 pb-20 px-4 md:px-6 text-gray-800 min-h-screen">

        {/* ── Header ──────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-8"
        >
          <div>
            <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-orange-500 to-red-500">
              Overview
            </h1>
            <p className="text-gray-500 text-sm mt-1">Track your interview preparation progress</p>
          </div>
        </motion.div>

        {/* ── Stat Cards ───────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard
            delay={0.05}
            icon={<LuActivity size={22} className="text-blue-600" />}
            label="Total Sessions"
            value={totalSessions}
            color="bg-blue-50 text-blue-600"
          />
          <StatCard
            delay={0.1}
            icon={<LuBookOpen size={22} className="text-purple-600" />}
            label="Total Questions"
            value={totalQuestions}
            color="bg-purple-50 text-purple-600"
          />
          <StatCard
            delay={0.15}
            icon={<LuCircleCheck size={22} className="text-emerald-600" />}
            label="Completed"
            value={totalCompleted}
            color="bg-emerald-50 text-emerald-600"
          />
          <StatCard
            delay={0.2}
            icon={<LuTarget size={22} className="text-orange-500" />}
            label="Remaining"
            value={totalRemaining}
            color="bg-orange-50 text-orange-500"
          />
        </div>

        {/* ── Charts Section ───────────────────────────────────────────── */}
        {totalSessions > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-10">

            {/* Progress Ring (Pie) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col items-center justify-center"
            >
              <h3 className="text-base font-semibold text-gray-700 mb-1 self-start">
                Completion Progress
              </h3>
              <p className="text-xs text-gray-400 mb-4 self-start">
                Across all sessions
              </p>

              {totalQuestions > 0 ? (
                <div className="relative w-full h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={62}
                        outerRadius={88}
                        paddingAngle={2}
                        dataKey="value"
                        startAngle={90}
                        endAngle={-270}
                        strokeWidth={0}
                      >
                        {pieData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value, name) => [value, name]}
                        contentStyle={{
                          backgroundColor: '#1f2937',
                          borderColor: '#374151',
                          borderRadius: '8px',
                          color: '#fff',
                          fontSize: '12px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  {/* Centre label rendered on top of SVG */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-2xl font-bold text-gray-800">{overallPct}%</span>
                    <span className="text-xs text-gray-400">complete</span>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
                  No questions tracked yet
                </div>
              )}

              {/* Legend */}
              {totalQuestions > 0 && (
                <div className="flex gap-4 mt-2">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-emerald-400" />
                    <span className="text-xs text-gray-500">Done ({totalCompleted})</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-gray-200" />
                    <span className="text-xs text-gray-500">Left ({totalRemaining})</span>
                  </div>
                </div>
              )}

              {/* Progress bar */}
              {totalQuestions > 0 && (
                <div className="w-full mt-4">
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-emerald-500 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${overallPct}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                    />
                  </div>
                  <p className="text-xs text-gray-400 text-center mt-1">
                    {totalCompleted} of {totalQuestions} questions completed
                  </p>
                </div>
              )}
            </motion.div>

            {/* Timeline Line Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
            >
              <h3 className="text-base font-semibold text-gray-700 mb-1">Session Timeline</h3>
              <p className="text-xs text-gray-400 mb-4">Sessions created over time</p>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={timelineData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.6} />
                    <XAxis dataKey="date" stroke="#9ca3af" fontSize={11} tickLine={false} />
                    <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1f2937',
                        borderColor: '#374151',
                        borderRadius: '8px',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="sessions"
                      stroke="#f97316"
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: '#f97316' }}
                      activeDot={{ r: 5 }}
                      name="Sessions"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Top Topics Bar Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
            >
              <h3 className="text-base font-semibold text-gray-700 mb-1">Top Topics</h3>
              <p className="text-xs text-gray-400 mb-4">Most practiced topics</p>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barChartData} layout="vertical" margin={{ left: 10, right: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e5e7eb" opacity={0.6} />
                    <XAxis type="number" stroke="#9ca3af" fontSize={11} tickLine={false} allowDecimals={false} />
                    <YAxis dataKey="topic" type="category" stroke="#9ca3af" fontSize={11} tickLine={false} width={60} />
                    <Tooltip
                      cursor={{ fill: 'rgba(249,115,22,0.05)' }}
                      contentStyle={{
                        backgroundColor: '#1f2937',
                        borderColor: '#374151',
                        borderRadius: '8px',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="count" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={16} name="Sessions" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>
        )}

        {/* ── Sessions Grid ────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center justify-between mb-5 border-b border-gray-100 pb-3">
            <h3 className="text-lg font-bold text-gray-800">Recent Sessions</h3>
            <span className="text-sm text-gray-400">{totalSessions} session{totalSessions !== 1 ? 's' : ''}</span>
          </div>

          {sessions.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200 shadow-sm">
              <LuBookOpen className="mx-auto text-gray-200 mb-4" size={48} />
              <p className="text-gray-400 text-sm">No sessions yet. Start your interview prep!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <AnimatePresence>
                {sessions.map((data, index) => {
                  const qs = data.questions || [];
                  const done = qs.filter((q) => q.isCompleted).length;
                  const pct = qs.length > 0 ? Math.round((done / qs.length) * 100) : 0;
                  return (
                    <motion.div
                      key={data._id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ y: -4 }}
                    >
                      <SummaryCard
                        colors={CARD_BG[index % CARD_BG.length]}
                        role={data?.role || ''}
                        topicsToFocus={data?.topicsToFocus || ''}
                        experience={data?.experience || '-'}
                        questions={qs.length || '-'}
                        description={data?.description || ''}
                        lastUpdated={
                          data?.updatedAt
                            ? moment(data.updatedAt).format('DD MMM YYYY')
                            : ''
                        }
                        completedCount={done}
                        totalCount={qs.length}
                        progressPct={pct}
                        onSelect={() => navigate(`/interview-prep/${data?._id}`)}
                        onDelete={() => setOpenDeleteAlert({ open: true, data })}
                      />
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </div>

      {/* ── Floating New Session Button ──────────────────────────────────── */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        id="new-session-btn"
        className="z-50 h-14 flex items-center justify-center gap-2 bg-gradient-to-r from-[#FF9324] to-[#f97316] text-sm font-bold text-white px-6 rounded-full shadow-xl shadow-orange-400/30 fixed bottom-10 right-10 cursor-pointer"
        onClick={() => setOpenCreateModal(true)}
      >
        <LuPlus className="text-xl" />
        <span>New Session</span>
      </motion.button>

      <Modal isOpen={openCreateModal} onClose={() => setOpenCreateModal(false)} hideHeader>
        <CreateSessionForm />
      </Modal>

      <Modal
        isOpen={openDeleteAlert?.open}
        onClose={() => setOpenDeleteAlert({ open: false, data: null })}
        title="Delete Session"
      >
        <div className="w-[30vw] min-w-[280px]">
          <DeleteAlertContent
            content="Are you sure you want to delete this session? This action cannot be undone."
            onDelete={() => deleteSession(openDeleteAlert?.data)}
          />
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default Dashboard;