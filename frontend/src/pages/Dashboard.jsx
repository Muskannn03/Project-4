import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  UserX,
  BookOpen,
  ArrowRight,
  Activity,
} from 'lucide-react';
import { studentService } from '../services/studentService';
import StatCard from '../components/StatCard';
import { LoadingSpinner } from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDashboard = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      // Parallel API requests using Promise.all()
      const [statsRes, healthRes] = await Promise.all([
        studentService.getDashboardStats({ signal }),
        studentService.getHealth({ signal }).catch(() => null),
      ]);
      setStats(statsRes.data);
      setHealth(healthRes);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Failed to load dashboard data.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadDashboard(controller.signal);
    return () => controller.abort();
  }, [loadDashboard]);

  if (loading) {
    return <LoadingSpinner label="Loading dashboard statistics..." />;
  }

  if (error) {
    return (
      <ErrorMessage
        title="Unable to load dashboard"
        message={error}
        onRetry={() => loadDashboard()}
      />
    );
  }

  const total = stats?.total_students ?? 0;
  const active = stats?.active_students ?? 0;
  const inactive = stats?.inactive_students ?? 0;
  const recentStudents = stats?.recent_students || [];
  const courseStats = stats?.course_stats || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Real-time student enrollment metrics from MongoDB Atlas.
          </p>
        </div>
        {health && (
          <div className="inline-flex items-center gap-2 self-start rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            <Activity className="h-3.5 w-3.5" />
            <span>API &amp; Database Connected</span>
          </div>
        )}
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Students"
          value={total}
          subtitle="All registered records"
          icon={Users}
          accent="indigo"
        />
        <StatCard
          title="Active Students"
          value={active}
          subtitle={
            total > 0
              ? `${Math.round((active / total) * 100)}% of total`
              : 'No records yet'
          }
          icon={UserCheck}
          accent="emerald"
        />
        <StatCard
          title="Inactive Students"
          value={inactive}
          subtitle={
            total > 0
              ? `${Math.round((inactive / total) * 100)}% of total`
              : 'No records yet'
          }
          icon={UserX}
          accent="amber"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recently Added Students */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h3 className="text-base font-semibold text-slate-900">
              Recently Added Students
            </h3>
            <Link
              to="/students"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentStudents.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No students have been added yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {recentStudents.map((student) => (
                <Link
                  key={student.id}
                  to={`/students/${student.id}`}
                  className="flex items-center justify-between px-6 py-3.5 transition-colors hover:bg-slate-50"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {student.firstName} {student.lastName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {student.course} · {student.email}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      student.status === 'Active'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {student.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Course Registration Statistics */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center gap-2 border-b border-slate-200 px-6 py-4">
            <BookOpen className="h-4 w-4 text-indigo-600" />
            <h3 className="text-base font-semibold text-slate-900">
              Top Courses
            </h3>
          </div>
          <div className="p-6">
            {courseStats.length === 0 ? (
              <p className="text-center text-sm text-slate-500">
                No course data available.
              </p>
            ) : (
              <ul className="space-y-4">
                {courseStats.map((item) => {
                  const pct =
                    total > 0 ? Math.round((item.count / total) * 100) : 0;
                  return (
                    <li key={item.course}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="truncate font-medium text-slate-700">
                          {item.course}
                        </span>
                        <span className="ml-2 shrink-0 text-xs font-semibold text-slate-500">
                          {item.count} ({pct}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
