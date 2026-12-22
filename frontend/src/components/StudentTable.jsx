import { Eye, Pencil, Trash2, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function StudentTable({ students, onDeleteClick, onToggleStatus }) {
  if (!students || students.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
          <Users className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-sm font-semibold text-slate-900">
          No students found
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Try adjusting your search or filter, or add a new student record.
        </p>
        <Link
          to="/students/new"
          className="mt-5 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
        >
          Add Student
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th scope="col" className="px-6 py-3.5">
                Student
              </th>
              <th scope="col" className="px-6 py-3.5">
                Course
              </th>
              <th scope="col" className="px-6 py-3.5">
                Enrollment Date
              </th>
              <th scope="col" className="px-6 py-3.5">
                Status
              </th>
              <th scope="col" className="px-6 py-3.5 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {students.map((student) => {
              const initials = `${student.firstName?.[0] || ''}${
                student.lastName?.[0] || ''
              }`.toUpperCase();
              const formattedDate = student.enrollmentDate
                ? new Date(student.enrollmentDate).toLocaleDateString()
                : '—';

              return (
                <tr
                  key={student.id}
                  className="transition-colors hover:bg-slate-50/80"
                >
                  <td className="whitespace-nowrap px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                        {initials}
                      </div>
                      <div>
                        <Link
                          to={`/students/${student.id}`}
                          className="font-medium text-slate-900 hover:text-indigo-600"
                        >
                          {student.firstName} {student.lastName}
                        </Link>
                        <div className="text-xs text-slate-500">
                          {student.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-slate-700">
                    {student.course}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                    {formattedDate}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <button
                      type="button"
                      onClick={() => onToggleStatus?.(student)}
                      title="Click to toggle status"
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${
                        student.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20 hover:bg-emerald-100'
                          : 'bg-slate-100 text-slate-600 ring-1 ring-slate-500/20 hover:bg-slate-200'
                      }`}
                    >
                      {student.status}
                    </button>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Link
                        to={`/students/${student.id}`}
                        className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-indigo-600"
                        aria-label={`View ${student.firstName} ${student.lastName}`}
                        title="View details"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <Link
                        to={`/students/${student.id}/edit`}
                        className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-amber-600"
                        aria-label={`Edit ${student.firstName} ${student.lastName}`}
                        title="Edit student"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => onDeleteClick(student)}
                        className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
                        aria-label={`Delete ${student.firstName} ${student.lastName}`}
                        title="Delete student"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
