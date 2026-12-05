import ActionButton from '@components/ui/ActionButton';
import { ClipboardList } from 'lucide-react';
function CastingProductionTableRow ({ row, index, columns, table, onReadings }) {
  const rowKey = table.getRowIdentifier(row) ?? row?.name ?? index;

  return (
    <tr key={rowKey} className='group'>
      {columns.map(column => (
        <td
          key={column.key}
          className={`${column.className || ''} ${
            column.isActionsColumn ? 'table-actions-cell' : ''
          }`.trim()}
          style={table.getCellStyle(column)}
          onClick={table.getRowClick(column, row)}
        >
          {column.isActionsColumn
            ? table.renderActionCell(row, index)
            : table.renderCell(column, row, index)
          }
        </td>
      ))}
    </tr>
  );
}

export default CastingProductionTableRow;
