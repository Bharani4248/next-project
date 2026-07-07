import React from 'react';
import { Calendar } from 'primereact/calendar';

interface TimeInputProps {
  value: string;
  onChange: (value: string) => void;
  style?: React.CSSProperties;
  className?: string;
  disabled?: boolean;
}

const TimeInput: React.FC<TimeInputProps> = ({
  value,
  onChange,
  style,
  className,
  disabled = false,
}) => {
  
  const toDate = (timeStr: string): Date | null => {
    if (!timeStr) return null;
    const [hours, minutes] = timeStr.split(':').map(Number);
    const date = new Date();
    date.setHours(hours || 0);
    date.setMinutes(minutes || 0);
    date.setSeconds(0);
    return date;
  };

  
  const toString = (date: Date | null): string => {
    if (!date) return '';
    const h = String(date.getHours()).padStart(2, '0');
    const m = String(date.getMinutes()).padStart(2, '0');
    return `${h}:${m}`;
  };

  return (
    <Calendar
      value={toDate(value)}
      onChange={(e) => {
        const date = e.value as Date | null;
        onChange(toString(date));
      }}
      timeOnly
      hourFormat="24"
      placeholder="HH:MM"
      showIcon
      icon="pi pi-clock"
      disabled={disabled}
      style={style}
      className={className}
      inputStyle={{
        height: '38px',
        fontSize: '13px',
        border: '1px solid #d0d0d0',
        borderRadius: '6px',
        padding: '0 12px',
        color: '#333',
        width: '100%',
      }}
    />
  );
};

export default TimeInput;