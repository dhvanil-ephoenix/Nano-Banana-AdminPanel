import { Icons } from '@/config/icons';
import { User } from '@/lib/types/user.types';
import { Timestamp } from 'firebase/firestore';
import { getImageUrl } from '@/lib/utils/image.utils';
import { TableColumn } from '@/lib/types/table.types';
import UserCell from './UserCell';
import ToggleSwitch from '@/components/shared/ToggleSwitch';

interface TableRowProps {
  user: User;
  index: number;
  userCache: Record<string, User>;
  formatTimestamp: (timestamp: Timestamp) => string;
  onView: (user: User) => void;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
  onToggleTestUserClick: (user: User) => void;
  columns: TableColumn[];
}

export default function TableRow({
  user,
  index,
  userCache,
  formatTimestamp,
  onView,
  onEdit,
  onDelete,
  onToggleTestUserClick,
  columns,
}: TableRowProps) {
  const editDisabled = user.role === 'admin';
  const deleteDisabled = user.role === 'admin';

  return (
    <tr
      className={`transition-colors ${
        index % 2 === 0
          ? 'bg-white hover:bg-background/50'
          : 'bg-background hover:bg-background-200'
      }`}
    >
      {columns.filter(col => col.isVisible).map(col => {
        switch (col.id) {
          case 'name':
            return (
              <td key={col.id} className="px-6 py-4 text-sm text-primary font-body">
                <div className="flex items-center gap-3">
                  {getImageUrl(user.image) ? (
                    <img
                      src={getImageUrl(user.image)}
                      alt={user?.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-white font-semibold text-sm">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-primary">{user.name}</p>
                    <p className="text-xs text-secondary">{user.email}</p>
                  </div>
                </div>
              </td>
            );
          case 'isTestUser':
            return (
              <td key={col.id} className="px-6 py-4 text-center">
                <ToggleSwitch
                  checked={!!user.isTestUser}
                  onChange={() => onToggleTestUserClick(user)}
                />
              </td>
            );
          case 'provider':
            return (
              <td key={col.id} className="px-6 py-4 text-sm text-primary font-body">
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium capitalize ${
                    user.provider.toLowerCase() === 'google'
                      ? 'bg-accent-100 text-accent-700'
                      : user.provider.toLowerCase() === 'apple' || user.provider.toLowerCase() === 'ios'
                      ? 'bg-primary-100 text-primary-700'
                      : user.provider.toLowerCase() === 'manual'
                      ? 'bg-secondary-100 text-secondary-700'
                      : 'bg-accent/20 text-primary'
                  }`}
                >
                  {user.provider}
                </span>
              </td>
            );
          case 'role':
            return (
              <td key={col.id} className="px-6 py-4 text-sm text-primary font-body">
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium capitalize ${
                    user.role === 'admin'
                      ? 'bg-secondary/20 text-secondary'
                      : 'bg-accent/20 text-primary'
                  }`}
                >
                  {user.role || 'user'}
                </span>
              </td>
            );
          case 'language':
            return (
              <td key={col.id} className="px-6 py-4 text-sm text-primary font-body">
                <span className="uppercase text-sm font-medium">{user.language}</span>
              </td>
            );
          case 'createdAt':
            return (
              <td key={col.id} className="px-6 py-4 text-sm text-primary font-body">
                <span className="text-sm">{formatTimestamp(user.createdAt)}</span>
              </td>
            );
          case 'createdBy':
            return (
              <td key={col.id} className="px-6 py-4 text-sm text-primary font-body">
                {user.createdBy ? (
                  <UserCell
                    user={userCache[user.createdBy] || null}
                    timestamp={null}
                    formatTimestamp={formatTimestamp}
                  />
                ) : (
                  <span className="text-secondary text-xs">By Login</span>
                )}
              </td>
            );
          case 'lastLogin':
            return (
              <td key={col.id} className="px-6 py-4 text-sm text-primary font-body">
                <span className="text-sm">{formatTimestamp(user.lastLogin)}</span>
              </td>
            );
          case 'actions':
            return (
              <td key={col.id} className="px-6 py-4 text-right">
                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => onView(user)}
                    className="p-2 text-white bg-accent hover:bg-accent/90 rounded-md transition-all cursor-pointer"
                    title="View"
                  >
                    <Icons.eye size={18} />
                  </button>
                  <button
                    onClick={() => !editDisabled && onEdit(user)}
                    disabled={editDisabled}
                    className="p-2 text-primary bg-background hover:bg-accent hover:text-primary rounded-md transition-all border border-primary/10 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-background"
                    title={editDisabled ? 'Cannot edit admin users' : 'Edit'}
                  >
                    <Icons.edit size={18} />
                  </button>
                  <button
                    onClick={() => !deleteDisabled && onDelete(user)}
                    disabled={deleteDisabled}
                    className="p-2 text-white bg-secondary hover:bg-secondary/90 rounded-md transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-secondary"
                    title={deleteDisabled ? 'Cannot delete admin users' : 'Delete'}
                  >
                    <Icons.trash size={18} />
                  </button>
                </div>
              </td>
            );
          default:
            return <td key={col.id} className="px-6 py-4 text-sm"></td>;
        }
      })}
    </tr>
  );
}
