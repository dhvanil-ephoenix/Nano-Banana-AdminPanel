import { User } from '@/lib/types/user.types';
import { SortField, SortOrder } from '@/lib/hooks/useUsersList';
import { Timestamp } from 'firebase/firestore';
import { TableColumn } from '@/lib/types/table.types';
import SortableHeader from './SortableHeader';
import TableRow from './TableRow';

interface UsersTableProps {
  users: User[];
  userCache: Record<string, User>;
  sortField: SortField;
  sortOrder: SortOrder;
  formatTimestamp: (timestamp: Timestamp) => string;
  onSort: (field: SortField) => void;
  onView: (user: User) => void;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
  onToggleTestUserClick: (user: User) => void;
  columns: TableColumn[];
}

export default function UsersTable({
  users,
  userCache,
  sortField,
  sortOrder,
  formatTimestamp,
  onSort,
  onView,
  onEdit,
  onDelete,
  onToggleTestUserClick,
  columns,
}: UsersTableProps) {
  return (
    <div className="bg-white rounded-lg border border-primary/10 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-background border-b border-primary/10">
            <tr>
              {columns.filter(col => col.isVisible).map(col => (
                <th 
                  key={col.id} 
                  className={`px-6 py-4 text-sm font-semibold text-primary font-body ${
                    col.align === 'right' ? 'text-right' : 
                    col.align === 'center' ? 'text-center' : 'text-left'
                  }`}
                >
                  {col.sortField ? (
                    <SortableHeader
                      field={col.sortField as SortField}
                      label={col.label}
                      currentSortField={sortField}
                      currentSortOrder={sortOrder}
                      onSort={onSort}
                    />
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((user, index) => (
              <TableRow
                key={user.id}
                user={user}
                index={index}
                userCache={userCache}
                formatTimestamp={formatTimestamp}
                onView={onView}
                onEdit={onEdit}
                onDelete={onDelete}
                onToggleTestUserClick={onToggleTestUserClick}
                columns={columns}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
