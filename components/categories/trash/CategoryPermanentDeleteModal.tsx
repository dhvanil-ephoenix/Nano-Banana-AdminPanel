'use client';

import { Icons } from '@/config/icons';
import { useEffect, useRef, useState } from 'react';

interface CategoryPermanentDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  categoryName: string;
  deleting?: boolean;
}

export default function CategoryPermanentDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  categoryName,
  deleting = false,
}: CategoryPermanentDeleteModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [confirmText, setConfirmText] = useState('');
  const isConfirmValid = confirmText === categoryName;

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !deleting) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
      if (!deleting) {
        setConfirmText('');
      }
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (modalRef.current && !modalRef.current.contains(e.target as Node) && !deleting) {
      onClose();
    }
  };

  const handleConfirm = () => {
    if (isConfirmValid) {
      onConfirm();
      // setConfirmText(''); // Don't clear - keep text visible during deletion
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-primary/50 backdrop-blur-sm"
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4 max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-primary/10">
          <h2 className="text-xl font-bold text-primary font-heading">
            Permanently Delete Category
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-background transition-colors cursor-pointer"
          >
            <Icons.close size={20} className="text-primary" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="space-y-4">
            <p className="text-primary font-body">
              Are you sure you want to permanently delete <br/> "<strong>{categoryName}</strong>" ?
            </p>
            <p className="text-sm text-secondary">
              This is a permanent action and cannot be reversed. The category and all its data will be completely removed from the system.
            </p>

            {/* Confirmation Input */}
            <div className="mt-3">
              <label className="block text-sm font-medium text-primary mb-2">
                Type the category name to confirm:
              </label>
              <input
                type="text"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="Type category name here"
                disabled={deleting}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all font-normal disabled:opacity-60 disabled:cursor-not-allowed ${
                  confirmText && !isConfirmValid
                    ? 'border-secondary focus:ring-secondary/50 focus:border-secondary'
                    : confirmText && isConfirmValid
                      ? 'border-accent focus:ring-accent/50 focus:border-accent'
                      : 'border-primary/20 focus:ring-accent focus:border-transparent'
                }`}
                autoComplete="off"
              />
              {!confirmText && (
                <p className="text-xs text-secondary mt-2 flex items-center gap-1">
                  <Icons.alert size={12} />
                  Please enter the category name to confirm deletion.
                </p>
              )}
              {confirmText && !isConfirmValid && (
                <p className="text-xs text-secondary mt-2 flex items-center gap-1">
                  <Icons.alert size={12} />
                  Category name does not match
                </p>
              )}
              {confirmText && isConfirmValid && (
                <p className="text-xs text-accent mt-2 flex items-center gap-1">
                  <Icons.check size={12} />
                  Verified
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-primary/10 bg-background/50">
          <div className="flex items-center justify-end gap-3">
            <button
              onClick={onClose}
              disabled={deleting}
              className="px-4 py-2 text-sm font-medium text-primary bg-background hover:bg-primary/5 rounded-lg transition-all border border-primary/10 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={!isConfirmValid || deleting}
              className="px-4 py-2 text-sm font-medium text-white bg-secondary hover:bg-secondary/90 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {deleting ? <span className="flex items-center gap-2"><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>Deleting...</span> : 'Permanently Delete'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
