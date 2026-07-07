import React, { useRef, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Toast } from 'primereact/toast';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { AssessmentBuilderItem } from '../../types/assessmentBuilder';
import SectionHeader from '../../components/SectionHeader';
import noDataImg from '../../assets/no-data.svg';
import editIcon from '../../assets/icons/edit-icon.svg';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const STORAGE_KEY = 'assessmentBuilderData';

interface Props {
  onAdd: () => void;
  onView: (item: AssessmentBuilderItem) => void;
  onEdit: (item: AssessmentBuilderItem) => void;
}

const AssessmentBuilderList: React.FC<Props> = ({ onAdd, onView, onEdit }) => {
  const toast = useRef<Toast>(null);

  const STORAGE_KEY = 'assessmentBuilderList';
  const getStored = (): AssessmentBuilderItem[] => {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(stored) ? stored : [];
    } catch {
      return [];
    }
  };

  const [data, setData] = useState<AssessmentBuilderItem[]>(getStored);

  // Re-read on every mount
  React.useEffect(() => {
    setData(getStored());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Refresh data from localStorage when component mounts
  React.useEffect(() => {
    setData(getStored());
  }, []);

  const handleDelete = (item: AssessmentBuilderItem) => {
    confirmDialog({
      message: `Are you sure you want to Delete "${item.assessmentTitle}"?`,
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-danger',
      accept: () => {
        const updated = data.filter((d) => d.id !== item.id);
        setData(updated);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        toast.current?.show({
          severity: 'success',
          summary: 'Deleted',
          detail: 'Record deleted successfully.',
          life: 3000,
        });
      },
    });
  };

  const statusTemplate = (row: AssessmentBuilderItem) => {
    if (!row.status) return <span>—</span>;
    return (
      <span className={`status-badge ${row.status.toLowerCase()}`}>
        {row.status}
      </span>
    );
  };

  const actionTemplate = (row: AssessmentBuilderItem) => (
    <div className="action-icons">

      {/* View */}
      <div
        className="action-btn action-btn-view"
        title="View"
        onClick={() => onView(row)}
      >
        <i className="pi pi-eye" />
      </div>
      {/* Edit */}
      <div
        className="action-btn action-btn-edit"
        title="Edit"
        onClick={() => onEdit(row)}
      >
        <img
          src={editIcon}
          alt="edit"
          style={{ width: '16px', height: '16px' }}
        />
      </div>
      {/* Delete */}
      <div
        className="action-btn action-btn-delete"
        title="Delete"
        onClick={() => handleDelete(row)}
      >
        <i className="pi pi-trash" />
      </div>
    </div>
  );

  const emptyMessage = (
    <div className="empty-state">
      <img src={noDataImg} alt="No Data" />
      <span>No Data Available</span>
    </div>
  );

  return (
    <>
      <Toast ref={toast} />
     <ConfirmDialog draggable={false} />
      <div className="ab-card">
        <SectionHeader title="List" showAdd onAdd={onAdd} />
        <DataTable
          value={data}
          emptyMessage={emptyMessage}
          showGridlines={false}
          stripedRows={false}
          responsiveLayout="scroll"
          sortMode="single"
          style={{ width: '100%' }}
        >
          <Column
            field="assessmentCode"
            header="Assessment Code"
            sortable
            style={{ width: '25%', paddingLeft: '16px' }}
            headerStyle={{ width: '25%', paddingLeft: '16px' }}
          />
          <Column
            field="assessmentTitle"
            header="Assessment Title"
            sortable
            style={{ width: '35%' }}
            headerStyle={{ width: '35%' }}
          />
          <Column
            field="status"
            header="Status"
            body={statusTemplate}
            sortable
            style={{ width: '20%' }}
            headerStyle={{ width: '20%' }}
          />
          <Column
            header="Actions"
            body={actionTemplate}
            style={{ width: '20%' }}
            headerStyle={{ width: '20%' }}
            headerClassName='dt-header-text-center'
          />
        </DataTable>
      </div>
    </>
  );
};

export default AssessmentBuilderList;