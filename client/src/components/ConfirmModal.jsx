import { motion } from 'framer-motion';

export default function ConfirmModal({ isOpen, title, message, onConfirm, onCancel }) {
    if (!isOpen) return null;

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={onCancel}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white dark:bg-[#2a2a30] rounded-2xl shadow-2xl w-full max-w-sm p-6"
                onClick={e => e.stopPropagation()}>
                <h3 className="font-heading text-lg font-bold text-on-surface dark:text-white mb-2">
                    {title || 'Confirm Action'}
                </h3>
                <p className="text-sm text-on-surface-variant dark:text-white/60 mb-6">
                    {message || 'Are you sure you want to proceed?'}
                </p>
                <div className="flex gap-3">
                    <button onClick={onCancel}
                        className="flex-1 py-2 px-4 border border-outline-variant dark:border-white/10 rounded-lg text-sm font-medium text-on-surface-variant dark:text-white/60 hover:bg-surface-container dark:hover:bg-white/5 transition">
                        Cancel
                    </button>
                    <button onClick={onConfirm}
                        className="flex-1 py-2 px-4 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-semibold transition shadow-md hover:shadow-lg">
                        Delete
                    </button>
                </div>
            </motion.div>
        </motion.div>
    );
}
