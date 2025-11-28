import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';
import {
  Header,
  DateTimeBar,
  Greeting,
  LeavePolicyCards,
  EmployeesTable,
  AddUserModal,
  FloatingActionButton,
} from '../components';
import {
  addEmployeeToFirestore,
  deleteEmployeeFromFirestore,
  subscribeToEmployees,
} from '../utils/firebaseHelpers';
import { formatEmployee, formatEmployees } from '../utils/employeeFormatter';
import { LEAVE_TYPE_ALLOCATION, TOTAL_LEAVE_ALLOCATION } from '../utils/leaveConfig';

function HomePage() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const hydrateEmployees = useCallback((list) => {
    const formatted = formatEmployees(list);
    setEmployees(formatted);
  }, []);

  const buildOptimisticEmployee = useCallback((formData, id) => {
    return formatEmployee({
      id,
      employeeId: formData.employeeId,
      name: formData.name,
      nationality: formData.nationality,
      designation: formData.designation,
      totalLeaves: TOTAL_LEAVE_ALLOCATION,
      leaves: {
        sick: { quota: LEAVE_TYPE_ALLOCATION.sick, taken: 0 },
        casual: { quota: LEAVE_TYPE_ALLOCATION.casual, taken: 0 },
        public: { quota: LEAVE_TYPE_ALLOCATION.public, taken: 0 },
      },
      leaveLogs: [],
    });
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);

    try {
      const unsubscribe = subscribeToEmployees(
        (data) => {
          hydrateEmployees(data);
          setLoading(false);
        },
        () => {
          setError('Failed to load employees. Please check your Firebase configuration.');
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch (err) {
      console.error('Failed to subscribe to employees:', err);
      setError('Failed to load employees. Please check your Firebase configuration.');
      setLoading(false);
    }
  }, [hydrateEmployees]);

  const handleEmployeeRowClick = useCallback(
    (employee) => {
      if (!employee?.id) return;
      navigate(`/employees/${employee.id}`);
    },
    [navigate]
  );

  const handleAddEmployee = useCallback(
    async (formData) => {
      try {
        setError(null);
        const newId = await addEmployeeToFirestore(formData);
        setEmployees((prev) => {
          if (prev.some((employee) => employee.id === newId)) {
            return prev;
          }
          const optimisticEmployee = buildOptimisticEmployee(formData, newId);
          return [...prev, optimisticEmployee];
        });
        setIsModalOpen(false);
      } catch (err) {
        console.error('Failed to add employee:', err);
        const message = err?.message || 'Failed to add employee. Please try again.';
        setError(message);
        throw new Error(message);
      }
    },
    [buildOptimisticEmployee]
  );

  const handleDeleteEmployee = useCallback(
    async (employeeId) => {
      if (!employeeId) return;
      if (!window.confirm('Delete this employee? This action cannot be undone.')) {
        return;
      }

      try {
        setError(null);
        await deleteEmployeeFromFirestore(employeeId);
      } catch (err) {
        console.error('Failed to delete employee:', err);
        setError(err.message || 'Failed to delete employee. Please try again.');
      }
    },
    []
  );

  return (
    <div className="min-h-screen bg-white">
      {error && (
        <div className="fixed top-4 right-4 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg shadow-lg max-w-md z-50">
          {error}
          <button
            onClick={() => setError(null)}
            className="ml-2 text-red-600 hover:text-red-800 font-bold"
          >
            ×
          </button>
        </div>
      )}

      <Header onAddClick={() => setIsModalOpen(true)} onSearchChange={setSearchTerm} />
      <DateTimeBar />

      <div className="bg-white">
        <Greeting employeeName="Welcome" />
        <LeavePolicyCards />
        {loading ? (
          <div className="px-6 py-8 bg-white">
            <div className="max-w-7xl mx-auto">
              <div className="text-center py-12">
                <div className="inline-block w-8 h-8 border-4 border-gray-200 border-t-gray-900 rounded-full animate-spin" />
                <p className="mt-4 text-gray-600">Loading employees...</p>
              </div>
            </div>
          </div>
        ) : (
          <EmployeesTable
            employees={employees}
            onRowClick={handleEmployeeRowClick}
            searchTerm={searchTerm}
            onDelete={handleDeleteEmployee}
          />
        )}
      </div>

      <AddUserModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddEmployee}
      />
      <FloatingActionButton onClick={() => setIsModalOpen(true)} />
    </div>
  );
}

export default HomePage;
