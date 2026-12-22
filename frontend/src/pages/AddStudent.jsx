import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { studentService } from '../services/studentService';
import StudentForm from '../components/StudentForm';

export default function AddStudent() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState(null);

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setServerErrors(null);
    try {
      await studentService.create(formData);
      toast.success('Student added successfully!');
      navigate('/students');
    } catch (err) {
      if (err.errors) {
        setServerErrors(err.errors);
      }
      toast.error(err.message || 'Failed to add student.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Add New Student
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Create a new student record in the MongoDB Atlas database.
        </p>
      </div>

      <StudentForm
        submitting={submitting}
        serverErrors={serverErrors}
        submitLabel="Create Student"
        onSubmit={handleSubmit}
        onCancel={() => navigate('/students')}
      />
    </div>
  );
}
