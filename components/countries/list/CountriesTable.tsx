import { Icons } from '@/config/icons';
import { Country } from '@/lib/types/country.types';
import { SortField, SortOrder } from '@/lib/hooks/useCountriesList';
import { TableColumn } from '@/lib/types/table.types';
import SortableHeader from './SortableHeader';
import TableRow from './TableRow';

interface CountriesTableProps {
  countries: Country[];
  sortField: SortField;
  sortOrder: SortOrder;
  getCategoryNames: (categoryIds: string[]) => string;
  fetchUserName: (userId: string) => Promise<string>;
  formatTimestamp: (timestamp: any) => string | null;
  onSort: (field: SortField) => void;
  onView: (country: Country) => void;
  onEdit: (country: Country) => void;
  onDelete: (country: Country) => void;
  columns: TableColumn[];
}

export default function CountriesTable({
  countries,
  sortField,
  sortOrder,
  getCategoryNames,
  fetchUserName,
  formatTimestamp,
  onSort,
  onView,
  onEdit,
  onDelete,
  columns,
}: CountriesTableProps) {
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
                      sortField={sortField}
                      sortOrder={sortOrder}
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
            {countries.map((country, index) => (
              <TableRow
                key={country.id}
                country={country}
                index={index}
                getCategoryNames={getCategoryNames}
                fetchUserName={fetchUserName}
                formatTimestamp={formatTimestamp}
                onView={onView}
                onEdit={onEdit}
                onDelete={onDelete}
                columns={columns}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
