interface LogoutModalProps {
  onConfirm: () => void;
  onCancel: () => void;
}

export default function LogoutModal({ onConfirm, onCancel }: LogoutModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full mx-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-stone-900 font-display mb-2">Confirm Logout</h2>
        <p className="text-stone-500 text-sm mb-1">
          Are you sure you want to log out of the <span className="font-semibold text-amber-600">Beverages</span> Admin Portal?
        </p>
        <p className="text-stone-400 text-xs mb-6">You will need to log in again to access the system.</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 border border-stone-200 text-stone-700 hover:bg-stone-50 font-bold py-3 rounded-xl transition-all font-display"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-3 rounded-xl transition-all font-display shadow-sm"
          >
            Log Out
          </button>
        </div>
        <p className="text-xs text-stone-400 mt-4">Drymunch — Beverages Admin Portal</p>
      </div>
    </div>
  );
}
