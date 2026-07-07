import React, { useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { v4 as uuidv4 } from 'uuid';
// import editIcon from '../../assets/icons/edit-icon.svg';

interface ScoringRow {
  id: string;
  resultTitle: string;
  minimumScore: string;
  maximumScore: string;
  color: string;
}

const defaultRow = (): ScoringRow => ({
  id: uuidv4(),
  resultTitle: '',
  minimumScore: '',
  maximumScore: '',
  color: '#4db6ac',
});

type SortField = 'resultTitle' | 'minimumScore' | 'maximumScore' | null;

interface ScoringListProps {
  showPassmark?: boolean;
  submitAttempted?: boolean;
  initialRows?: ScoringRow[];
  initialPassmark?: boolean;
  initialMinPassMark?: string;
  onRowsChange?: (rows: ScoringRow[]) => void;
  onPassmarkChange?: (enabled: boolean, value: string) => void;
}

export interface ScoringListHandle {
  validate: () => boolean;
}

const ScoringList = React.forwardRef<ScoringListHandle, ScoringListProps>((
  {
    showPassmark = false,
    submitAttempted = false,
    initialRows,
    initialPassmark = false,
    initialMinPassMark = '',
    onRowsChange,
    onPassmarkChange,
  },
  ref
) => {
  const [rows, setRows] = useState<ScoringRow[]>(
    initialRows && initialRows.length > 0 ? initialRows : [defaultRow()]
  );
  const [setPassmark, setSetPassmark] = useState(initialPassmark);
  const [minPassMark, setMinPassMark] = useState(initialMinPassMark);
  const [passmarkError, setPassmarkError] = useState('');
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});
  const [tableError, setTableError] = useState('');
  React.useImperativeHandle(ref, () => ({
    validate: () => {
      return validateRows();
    },
  }));

  const [sortField, setSortField] = useState<SortField>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  React.useEffect(() => {
    const handleValidate = () => {
      const hasEmpty = rows.some(
        (r) =>
          !r.resultTitle.trim() ||
          !r.minimumScore.toString().trim() ||
          !r.maximumScore.toString().trim()
      );
      if (hasEmpty) {
        setTableError('Please fill all required fields in scoring rows');
        const errors: Record<string, string> = {};
        rows.forEach((row, index) => {
          if (!row.resultTitle.trim()) errors[`${row.id}_title`] = 'Required';
          if (!row.minimumScore.toString().trim()) errors[`${row.id}_min`] = 'Required';
          if (!row.maximumScore.toString().trim()) errors[`${row.id}_max`] = 'Required';
        });
        setRowErrors(errors);
      } else {
        setTableError('');
        setRowErrors({});
      }
    };
    window.addEventListener('validateScoring', handleValidate);
    return () => {
      window.removeEventListener('validateScoring', handleValidate);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows]);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const validateRows = () => {
    const errors: Record<string, string> = {};

    const titles: string[] = [];
    const minScores: string[] = [];
    const maxScores: string[] = [];
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const colors: string[] = [];

    rows.forEach((row, index) => {
      // Required checks
      if (!row.resultTitle.trim()) {
        errors[`${row.id}_title`] = 'Required';
      }
      if (!row.minimumScore.toString().trim()) {
        errors[`${row.id}_min`] = 'Required';
      }
      if (!row.maximumScore.toString().trim()) {
        errors[`${row.id}_max`] = 'Required';
      }

      // Duplicate title check
      if (row.resultTitle.trim()) {
        if (titles.includes(row.resultTitle.trim().toLowerCase())) {
          errors[`${row.id}_title`] = 'Duplicate value';
        } else {
          titles.push(row.resultTitle.trim().toLowerCase());
        }
      }

      // Duplicate min check
      if (row.minimumScore.toString().trim()) {
        if (minScores.includes(row.minimumScore.toString().trim())) {
          errors[`${row.id}_min`] = 'Duplicate value';
        } else {
          minScores.push(row.minimumScore.toString().trim());
        }
      }

      // Duplicate max check
      if (row.maximumScore.toString().trim()) {
        if (maxScores.includes(row.maximumScore.toString().trim())) {
          errors[`${row.id}_max`] = 'Duplicate value';
        } else {
          maxScores.push(row.maximumScore.toString().trim());
        }
      }


      // Min < Max check
      if (
        String(row.minimumScore || '').trim() &&
        String(row.maximumScore || '').trim() &&
        parseFloat(row.minimumScore) >= parseFloat(row.maximumScore)
      ) {
        errors[`${row.id}_min`] = 'Min must be less than Max';
      }
      if (
        row.minimumScore &&
        Number(row.minimumScore) > 100
      ) {
        errors[`${row.id}_min`] = 'Value must be between 0 and 100';
      }

      if (
        row.maximumScore &&
        Number(row.maximumScore) > 100
      ) {
        errors[`${row.id}_max`] = 'Value must be between 0 and 100';
      }
      for (let i = 1; i < rows.length; i++) {
        const prevMax = Number(rows[i - 1].maximumScore || 0);
        const currentMin = Number(rows[i].minimumScore || 0);

        if (
          rows[i].minimumScore.trim() &&
          rows[i - 1].maximumScore.trim() &&
          currentMin <= prevMax
        ) {
          errors[`${rows[i].id}_min`] =
            `Minimum Score must be greater than ${prevMax}`;
        }
      }
      // Duplicate color check — only flag the duplicate row, not the first one
      const colorDuplicateIndex = rows.findIndex(
        (r) => r.id !== row.id && r.color.toLowerCase() === row.color.toLowerCase()
      );
      if (colorDuplicateIndex !== -1 && rows.indexOf(row) > colorDuplicateIndex) {
        errors[`${row.id}_color`] = 'Duplicate color';
      }

    });

    // Passmark validation
    if (showPassmark && setPassmark) {
      if (!minPassMark.trim()) {
        setPassmarkError('Minimum Pass Mark is required');
        errors.passmark = 'error';
      } else if (
        Number(minPassMark) < 0 ||
        Number(minPassMark) > 100
      ) {
        setPassmarkError('Minimum Pass Mark must be between 0 and 100');
        errors.passmark = 'error';
      } else {
        setPassmarkError('');
      }
    }

    setRowErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddRow = () => {
    const hasEmptyRow = rows.some(
      (row) =>
        !row.resultTitle.trim() ||
        !row.minimumScore.trim() ||
        !row.maximumScore.trim()
    );

    if (hasEmptyRow) {
      setTableError(
        'Please fill all existing scoring rows before adding a new row'
      );
      return;
    }

    // Check duplicate colors before adding
    const newRowErrors: Record<string, string> = {};
    let hasDuplicateColor = false;

    rows.forEach((row, idx) => {
      const firstIdx = rows.findIndex(
        (other) => other.color.toLowerCase() === row.color.toLowerCase()
      );
      if (firstIdx !== idx) {
        newRowErrors[`${row.id}_color`] = 'Duplicate color';
        hasDuplicateColor = true;
      }
    });

    if (hasDuplicateColor) {
      setRowErrors((prev) => ({ ...prev, ...newRowErrors }));
      setTableError('Please fix duplicate colors before adding a new row');
      return;
    }

    setTableError('');
    setRowErrors({});

    const newRows = [...rows, defaultRow()];
    setRows(newRows);
    onRowsChange?.(newRows);
  };

  const handleDelete = (id: string) => {
    const newRows = rows.filter((r) => r.id !== id);
    setRows(newRows);
    onRowsChange?.(newRows);
    if (tableError) {
      setTableError('');
    }
  };

  const handleChange = (
    id: string,
    field: keyof ScoringRow,
    value: string
  ) => {
    const newRows = rows.map((r) =>
      r.id === id ? { ...r, [field]: value } : r
    );
    setRows(newRows);
    onRowsChange?.(newRows);
    if (field === 'color') {
      const newRowErrors: Record<string, string> = { ...rowErrors };

      newRows.forEach((r, idx) => {
        const firstIdx = newRows.findIndex(
          (other) => other.color.toLowerCase() === r.color.toLowerCase()
        );
        if (firstIdx !== idx) {
          newRowErrors[`${r.id}_color`] = 'Duplicate color';
        } else {
          newRowErrors[`${r.id}_color`] = '';
        }
      });

      setRowErrors(newRowErrors);
    }

    if (tableError) {
      setTableError('');
    }

    // Real time duplicate check
    if (field !== 'color') {
      const otherValues = newRows
        .filter((r) => r.id !== id)
        .map((r) => String(r[field]).trim().toLowerCase());

      if (
        value.trim() !== '' &&
        otherValues.includes(value.trim().toLowerCase())
      ) {
        setRowErrors((p) => ({
          ...p,
          [`${id}_${field === 'resultTitle'
            ? 'title'
            : field === 'minimumScore'
              ? 'min'
              : 'max'
            }`]: 'Duplicate value',
        }));
      } else {
        setRowErrors((p) => ({
          ...p,
          [`${id}_${field === 'resultTitle'
            ? 'title'
            : field === 'minimumScore'
              ? 'min'
              : 'max'
            }`]: '',
        }));
      }
    }
    // Real time min < max check
    if (field === 'minimumScore' || field === 'maximumScore') {
      if (field === 'minimumScore') {
        const currentIndex = newRows.findIndex((r) => r.id === id);

        if (currentIndex > 0) {
          const prevRow = newRows[currentIndex - 1];
          const prevMax = parseFloat(prevRow.maximumScore || '0');

          if (
            value.trim() &&
            prevRow.maximumScore.trim() &&
            parseFloat(value) <= prevMax
          ) {
            setRowErrors((p) => ({
              ...p,
              [`${id}_min`]:
                `Minimum Score must be greater than previous row Maximum Score (${prevMax})`,
            }));
          }
          if (
            value.trim() &&
            prevRow.maximumScore.trim() &&
            parseFloat(value) <= prevMax
          ) {
            setRowErrors((p) => ({
              ...p,
              [`${id}_min`]:
                `Minimum Score must be greater than ${prevMax}`,
            }));
          } else {
            setRowErrors((p) => ({
              ...p,
              [`${id}_min`]: '',
            }));
          }
        }
      }
      const updatedRow = newRows.find((r) => r.id === id);
      if (updatedRow) {
        const min = field === 'minimumScore'
          ? value
          : updatedRow.minimumScore;
        const max = field === 'maximumScore'
          ? value
          : updatedRow.maximumScore;
        if (
          min.trim() &&
          max.trim() &&
          parseFloat(min) >= parseFloat(max)
        ) {
          setRowErrors((p) => ({
            ...p,
            [`${id}_min`]: 'Min must be less than Max',
          }));
        } else {
          setRowErrors((p) => ({
            ...p,
            [`${id}_min`]: '',
          }));
        }
      }
    }
  };

  const handleSort = (field: string) => {
    if (!field) return;
    if (sortField === (field as SortField)) {
      setSortDir((prev) => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field as SortField);
      setSortDir('asc');
    }
  };
  const getSortedRows = (): ScoringRow[] => {
    if (!sortField) return rows;
    return [...rows].sort((a, b) => {
      const aVal = String(a[sortField as keyof ScoringRow] ?? '');
      const bVal = String(b[sortField as keyof ScoringRow] ?? '');
      if (sortField !== 'resultTitle') {
        const aNum = parseFloat(aVal) || 0;
        const bNum = parseFloat(bVal) || 0;
        return sortDir === 'asc' ? aNum - bNum : bNum - aNum;
      }
      return sortDir === 'asc'
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    });
  };

  const SortIcon: React.FC<{ field: string | null }> = ({ field }) => (
    <span style={{ marginLeft: '4px' }}>
      {sortField === field ? (
        <i
          className={`pi ${sortDir === 'asc' ? 'pi-sort-amount-up-alt' : 'pi-sort-amount-down'}`}
          style={{ color: '#00897b', fontSize: '11px' }}
        />
      ) : (
        <i
          className="pi pi-sort-alt"
          style={{ color: '#252525', fontSize: '11px' }}
        />
      )}
    </span>
  );

  // Common column widths
  const colWidths = {
    title: '30%',
    score: '15%',
    color: '10%',
    action: '5%',
  };

  return (
    <div>

      {/* List Title */}
      <div style={{
        padding: '8px 0',
        marginBottom: '8px',
      }}>
        <span style={{
          fontSize: '14px',
          fontWeight: 600,
          color: '#333',
        }}>
          List
        </span>
      </div>

      {/* Table */}
      <div style={{
        border: '1px solid #e0e0e0',
        borderRadius: '6px',
        overflow: 'hidden',
      }}>

        {/* Table Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          background: '#e9ecef',
          borderBottom: '1px solid #d0d0d0',
          padding: '10px 16px',
          justifyContent: 'space-between',
        }}>
          {/* Result Title */}
          <div
            style={{
              width: colWidths.title,
              fontSize: '14px',
              fontWeight: 600,
              color: '#444',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              flexShrink: 0,
            }}
            onClick={() => handleSort('resultTitle')}
          >
            Result Title <SortIcon field="resultTitle" />
          </div>


          {/* Minimum Score */}
          <div
            style={{

              width: colWidths.score,
              fontSize: '14px',
              fontWeight: 600,
              color: '#444',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              flexShrink: 0,
            }}
            onClick={() => handleSort('minimumScore')}
          >
            Minimum Score <SortIcon field="minimumScore" />
          </div>

          {/* Maximum Score */}
          <div
            style={{
              width: colWidths.score,
              fontSize: '14px',
              fontWeight: 600,
              color: '#444',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              flexShrink: 0,
            }}
            onClick={() => handleSort('maximumScore')}
          >
            Maximum Score <SortIcon field="maximumScore" />
          </div>

          {/* Color */}
          <div
            style={{
              width: colWidths.color,
              flexShrink: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
            }}
          >
            Color
          </div>

          {/* Action */}
          <div style={{
            width: colWidths.action,
            fontSize: '14px',
            fontWeight: 600,
            color: '#444',
            textAlign: 'left' as const,
          }}>
            Action
          </div>
        </div>

        {/* Table Rows */}
        {getSortedRows().map((row, index) => (
          <div
            key={row.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '8px 16px',
              borderTop: index === 0 ? 'none' : '1px solid #f0f0f0',
              background: index % 2 === 0 ? '#fff' : '#fafafa',
              justifyContent: 'space-between',
            }}
          >
            {/* Result Title */}
            <div style={{
              width: colWidths.title,
              flexShrink: 0,
              display: 'flex',
              flexDirection: 'column',
            }}>
              <InputText
                value={row.resultTitle}
                onChange={(e) => {
                  handleChange(row.id, 'resultTitle', e.target.value);
                  setRowErrors((p) => ({ ...p, [`${row.id}_title`]: '' }));
                }}
                placeholder="Enter Result Title"
                style={{ width: '100%', height: '32px', fontSize: '13px' }}
              />
              {rowErrors[`${row.id}_title`] && submitAttempted && (
                <span style={{
                  color: '#d93025',
                  fontSize: '11px',
                  marginTop: '3px',
                  display: 'block',
                }}>
                  {rowErrors[`${row.id}_title`]}
                </span>
              )}
            </div>

            {/* Minimum Score */}
            <div style={{
              width: colWidths.score,
              flexShrink: 0,
              display: 'flex',
              flexDirection: 'column',
            }}>
              <InputText
                value={row.minimumScore}
                onChange={(e) => {
                  let val = e.target.value.replace(/[^0-9]/g, '');

                  if (val !== '' && Number(val) > 100) {
                    setRowErrors((p) => ({
                      ...p,
                      [`${row.id}_min`]: 'Value must be between 0 and 100',
                    }));
                    return;
                  }

                  handleChange(row.id, 'minimumScore', val);
                  setRowErrors((p) => ({
                    ...p,
                    [`${row.id}_min`]: '',
                  }));
                }}
                keyfilter="int"
                placeholder="0"
                style={{ width: '100%', height: '32px', fontSize: '13px' }}
              />
              {rowErrors[`${row.id}_min`] && submitAttempted && (
                <span style={{
                  color: '#d93025',
                  fontSize: '11px',
                  marginTop: '3px',
                  display: 'block',
                }}>
                  {rowErrors[`${row.id}_min`]}
                </span>
              )}
            </div>

            {/* Maximum Score */}
            <div style={{
              width: colWidths.score,
              flexShrink: 0,
              display: 'flex',
              flexDirection: 'column',
            }}>
              <InputText
                value={row.maximumScore}
                onChange={(e) => {
                  let val = e.target.value.replace(/[^0-9]/g, '');

                  if (val !== '' && Number(val) > 100) {
                    setRowErrors((p) => ({
                      ...p,
                      [`${row.id}_max`]: 'Value must be between 0 and 100',
                    }));
                    return;
                  }

                  handleChange(row.id, 'maximumScore', val);
                  setRowErrors((p) => ({
                    ...p,
                    [`${row.id}_max`]: '',
                  }));
                }}
                keyfilter="int"
                placeholder="100"
                style={{ width: '100%', height: '32px', fontSize: '13px' }}
              />
              {rowErrors[`${row.id}_max`] && submitAttempted && (
                <span style={{
                  color: '#d93025',
                  fontSize: '11px',
                  marginTop: '3px',
                  display: 'block',
                }}>
                  {rowErrors[`${row.id}_max`]}
                </span>
              )}
            </div>

            {/* Color */}
            <div
              style={{
                width: colWidths.color,
                flexShrink: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
              }}
            >
              
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <input
                  type="color"
                  value={row.color}
                  onChange={(e) =>
                    handleChange(row.id, 'color', e.target.value)
                  }
                  style={{
                    width: '28px',
                    height: '28px',
                    border: 'none',
                    outline: 'none',
                    borderRadius: '2px',
                    cursor: 'pointer',
                    padding: '0',
                    boxShadow: 'none',
                    backgroundColor: 'transparent',
                  }}
                />

                <span
                  style={{
                    fontSize: '11px',
                    color: '#666',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {row.color}
                </span>
              </div>

              {/* Error Below */}
              {rowErrors[`${row.id}_color`] && (
                <span
                  style={{
                    color: '#d93025',
                    fontSize: '11px',
                    marginTop: '3px',
                    display: 'block',
                  }}
                >
                  {rowErrors[`${row.id}_color`]}
                </span>
              )}
            </div>

            {/* Action */}
           
            <div style={{
              width: colWidths.action,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-start',
            }}>
              <div
                className="action-btn action-btn-delete"
                onClick={() => handleDelete(row.id)}
                style={{ cursor: 'pointer' }}
              >
                <i className="pi pi-trash" />
              </div>
            </div>
          </div>
        ))}

        {/* Add Row link */}
        <div
          onClick={handleAddRow}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            padding: '10px 12px',
            fontSize: '13px',
            color: '#00897b',
            fontWeight: 500,
            cursor: 'pointer',
            borderTop: '1px solid #f0f0f0',
            background: '#fff',
          }}
        >
          <i className="pi pi-plus" style={{ fontSize: '11px' }} />
          <span>Add Row</span>
        </div>

      </div>

      {/* Error below table */}
      {tableError && (
        <span style={{
          color: '#d93025',
          fontSize: '11px',
          display: 'block',
          marginTop: '6px',
        }}>
          {tableError}
        </span>
      )}

      {/* Set Minimum Passmark — only when showPassmark is true */}
      {showPassmark && (
        <div style={{
          marginTop: '14px',
          display: 'flex',
          alignItems: 'center',
          gap: '24px',
          flexWrap: 'wrap',
        }}>

          {/* Checkbox + Label */}
          <div className="d-flex align-items-center gap-2">
            <input
              type="checkbox"
              id="setPassmark"
              checked={setPassmark}
              onChange={(e) => {
                setSetPassmark(e.target.checked);
                onPassmarkChange?.(e.target.checked, minPassMark);
              }}
              style={{
                width: '14px',
                height: '14px',
                cursor: 'pointer',
                accentColor: '#00897b',
              }}
            />
            <label
              htmlFor="setPassmark"
              style={{
                fontSize: '13px',
                color: '#444',
                cursor: 'pointer',
                marginBottom: 0,
                whiteSpace: 'nowrap',
              }}
            >
              Set Minimum Passmark
            </label>
          </div>

          
          {setPassmark && (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
              }}
            >
              <label style={{
                fontSize: '13px',
                fontWeight: 500,
                color: '#444',
                marginBottom: 0,
                whiteSpace: 'nowrap',
              }}>
                Min Pass Mark(%)
              </label>
              <InputText
                value={minPassMark}
                onChange={(e) => {
                  setMinPassMark(e.target.value);
                  onPassmarkChange?.(setPassmark, e.target.value);
                }}
                placeholder="Enter Min Pass Mark"
                style={{
                  width: '180px',
                  height: '34px',
                  fontSize: '13px',
                }}
              />
              {passmarkError && submitAttempted && (
                <span
                  style={{
                    color: '#d93025',
                    fontSize: '11px',
                    display: 'block',
                    marginTop: '4px',
                  }}
                >
                  {passmarkError}
                </span>
              )}
            </div>
          )}

        </div>
      )}

    </div>
  );
});

export default ScoringList;