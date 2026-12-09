import { Icons } from '@/config/icons';

interface TemplatePermanentDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  templateName: string;
  deleting: boolean;
}

export default function TemplatePermanentDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  templateName,
  deleting,
}: TemplatePermanentDeleteModalProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4"
        onClick={onClose}
      >
        {/* Modal */}
        <div 
          className="bg-white rounded-lg shadow-xl max-w-md w-full"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-primary/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center">
                <Icons.trash size={20} className="text-secondary" />
              </div>
              <h3 className="text-lg font-bold text-primary font-heading">
                Permanently Delete Template
              </h3>
            </div>
            <button
              onClick={onClose}
              disabled={deleting}
              className="p-1 hover:bg-background rounded-lg transition-colors disabled:opacity-50"
            >
              <Icons.close size={20} className="text-secondary" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            <div className="bg-secondary/10 border border-secondary/20 rounded-lg p-4 mb-4">
              <div className="flex items-start gap-3">
                <Icons.alert size={20} className="text-secondary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-secondary mb-1">
                    Warning: This action cannot be undone
                  </p>
                  <p className="text-sm text-secondary">
                    This will permanently delete the template from the database.
                  </p>
                </div>
              </div>
            </div>

            <p className="text-sm text-primary font-body">
              Are you sure you want to permanently delete <span className="font-semibold">"{templateName}"</span>?
            </p>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 p-6 border-t border-primary/10">
            <button
              onClick={onClose}
              disabled={deleting}
              className="px-6 py-3 text-sm font-medium text-primary bg-background hover:bg-primary/5 rounded-lg transition-all border border-primary/10 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={deleting}
              className="flex items-center gap-2 px-6 py-3 bg-secondary text-white rounded-lg font-semibold hover:bg-secondary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {deleting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Deleting...</span>
                </>
              ) : (
                <>
                  <Icons.trash size={20} />
                  <span>Delete Permanently</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
