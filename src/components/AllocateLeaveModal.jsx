import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const leaveOptions = [
  { value: 'sick', label: 'Sick Leave' },
  { value: 'casual', label: 'Casual Leave' },
  { value: 'public', label: 'Public Holiday' },
];

export const AllocateLeaveModal = ({ isOpen, onClose, onSubmit, loading, error }) => {
  const [selectedType, setSelectedType] = useState('sick');

  useEffect(() => {
    if (!isOpen) {
      setSelectedType('sick');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!selectedType) return;
    onSubmit?.(selectedType);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-900 text-white">
          <h2 className="text-lg font-semibold">Allocate Leave</h2>
          <button onClick={onClose} aria-label="Close allocate leave modal" className="p-2 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Leave Type</label>
            <select
              value={selectedType}
              onChange={(event) => setSelectedType(event.target.value)}
              className="input-field"
              disabled={loading}
            >
              {leaveOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2 rounded-lg">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1 disabled:opacity-50"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary flex-1 disabled:opacity-70"
              disabled={loading}
            >
              {loading ? 'Granting...' : 'Grant Leave'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AllocateLeaveModal;
