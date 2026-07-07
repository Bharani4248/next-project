import React from 'react';
import { Button } from 'primereact/button';

interface SectionHeaderProps {
  title: string;
  showAdd?: boolean;
  onAdd?: () => void;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  showAdd = false,
  onAdd,
}) => {
  return (
    <div className="ab-card-header">
      <span className="ab-card-title">{title}</span>
      {showAdd && (
        <Button
          label="Add"
          icon="pi pi-plus"
          className="btn-add"
          onClick={onAdd}
        />
      )}
    </div>
  );
};

export default SectionHeader;