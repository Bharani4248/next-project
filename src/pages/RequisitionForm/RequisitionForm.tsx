import React, { useState, useRef } from 'react';
import sectionIcon from '../../assets/icons/section-icon.svg';
import tablerCheckbox from '../../assets/icons/tabler_checkbox.svg';
import editIcon from '../../assets/icons/edit-icon.svg';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { ColumnGroup } from 'primereact/columngroup';
import { Row } from 'primereact/row';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
// Dialog removed — view now renders inline
import { Toast } from 'primereact/toast';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';

// ─── Types ─────────────────────────────────────────────────────────────────────
interface RequisitionTemplate {
    id: number;
    templateCode: string;
    templateName: string;
    status: 'Active' | 'Inactive';
    // Internal tab saved fields
    jobDetails: string[];
    raisedBy: string[];
    attachment: string[];
    levelApproval: string[];
    recruiterInt: string[];
    recruiterExt: string[];
    reqInput: string[];
    showReqInput: boolean;
    // External tab saved fields (separate)
    extJobDetails: string[];
    extRaisedBy: string[];
    extLevelApproval: string[];
    extRecruiterInt: string[];
    extRecruiterExt: string[];
    extReqInput: string[];
    extShowReqInput: boolean;
}

interface CheckboxField {
    key: string;
    label: string;
    checked: boolean;
    isDefault?: boolean;
}

interface RequisitionFormProps {
    onFormModeChange?: (mode: string) => void;
}

// ─── Seed data ─────────────────────────────────────────────────────────────────
const SEED_DATA: RequisitionTemplate[] = [
    {
        id: 1, templateCode: 'RQ001', templateName: 'Manpower Requisition', status: 'Active',
        jobDetails: ['division', 'orgUnit', 'department', 'numPosition', 'jobRoleCategory', 'jobCode'],
        raisedBy: ['division', 'orgUnit', 'empCode', 'mailId'],
        attachment: [],
        levelApproval: ['division', 'orgUnit', 'empCode', 'mailId'],
        recruiterInt: ['division', 'orgUnit', 'empCode', 'mailId'],
        recruiterExt: ['extRecCode'],
        reqInput: ['requiredSkills'], showReqInput: true,
        extJobDetails: ['division', 'orgUnit', 'department', 'numPosition', 'jobRoleCategory', 'jobCode'],
        extRaisedBy: ['division', 'orgUnit', 'empCode', 'mailId'],
        extLevelApproval: ['division', 'orgUnit', 'empCode', 'mailId'],
        extRecruiterInt: ['division', 'orgUnit', 'empCode', 'mailId'],
        extRecruiterExt: ['extRecCode'],
        extReqInput: ['requiredSkills'], extShowReqInput: true,
    },
    {
        id: 2, templateCode: 'RQ002', templateName: 'Managerial', status: 'Inactive',
        jobDetails: ['division', 'orgUnit', 'department', 'jobRoleCategory'],
        raisedBy: ['division', 'orgUnit', 'empCode', 'mailId'],
        attachment: [],
        levelApproval: ['division', 'orgUnit', 'empCode', 'mailId'],
        recruiterInt: ['division', 'orgUnit', 'empCode', 'mailId'],
        recruiterExt: ['extRecCode'],
        reqInput: ['requiredSkills', 'workExperience'], showReqInput: true,
        extJobDetails: ['division', 'orgUnit', 'department', 'jobRoleCategory'],
        extRaisedBy: ['division', 'orgUnit', 'empCode', 'mailId'],
        extLevelApproval: ['division', 'orgUnit', 'empCode', 'mailId'],
        extRecruiterInt: ['division', 'orgUnit', 'empCode', 'mailId'],
        extRecruiterExt: ['extRecCode'],
        extReqInput: ['requiredSkills', 'workExperience'], extShowReqInput: true,
    },
    {
        id: 3, templateCode: 'RQ003', templateName: 'Functional', status: 'Active',
        jobDetails: ['division', 'orgUnit', 'department', 'numPosition', 'jobRoleCategory', 'jobCode'],
        raisedBy: ['division', 'orgUnit', 'empCode', 'mailId'],
        attachment: [],
        levelApproval: ['division', 'orgUnit', 'empCode', 'mailId'],
        recruiterInt: ['division', 'orgUnit', 'empCode', 'mailId'],
        recruiterExt: ['extRecCode'],
        reqInput: ['requiredSkills'], showReqInput: true,
        extJobDetails: ['division', 'orgUnit', 'department', 'numPosition', 'jobRoleCategory', 'jobCode'],
        extRaisedBy: ['division', 'orgUnit', 'empCode', 'mailId'],
        extLevelApproval: ['division', 'orgUnit', 'empCode', 'mailId'],
        extRecruiterInt: ['division', 'orgUnit', 'empCode', 'mailId'],
        extRecruiterExt: ['extRecCode'],
        extReqInput: ['requiredSkills'], extShowReqInput: true,
    },
    {
        id: 4, templateCode: 'RQ004', templateName: 'Operator', status: 'Active',
        jobDetails: ['division', 'orgUnit', 'department', 'numPosition', 'jobRoleCategory', 'jobCode'],
        raisedBy: ['division', 'orgUnit', 'empCode', 'mailId'],
        attachment: [],
        levelApproval: ['division', 'orgUnit', 'empCode', 'mailId'],
        recruiterInt: ['division', 'orgUnit', 'empCode', 'mailId'],
        recruiterExt: ['extRecCode'],
        reqInput: ['requiredSkills'], showReqInput: true,
        extJobDetails: ['division', 'orgUnit', 'department', 'numPosition', 'jobRoleCategory', 'jobCode'],
        extRaisedBy: ['division', 'orgUnit', 'empCode', 'mailId'],
        extLevelApproval: ['division', 'orgUnit', 'empCode', 'mailId'],
        extRecruiterInt: ['division', 'orgUnit', 'empCode', 'mailId'],
        extRecruiterExt: ['extRecCode'],
        extReqInput: ['requiredSkills'], extShowReqInput: true,
    },
    {
        id: 5, templateCode: 'RQ005', templateName: 'Staff', status: 'Active',
        jobDetails: ['division', 'orgUnit', 'department', 'numPosition', 'jobRoleCategory', 'jobCode'],
        raisedBy: ['division', 'orgUnit', 'empCode', 'mailId'],
        attachment: [],
        levelApproval: ['division', 'orgUnit', 'empCode', 'mailId'],
        recruiterInt: ['division', 'orgUnit', 'empCode', 'mailId'],
        recruiterExt: ['extRecCode'],
        reqInput: ['requiredSkills'], showReqInput: true,
        extJobDetails: ['division', 'orgUnit', 'department', 'numPosition', 'jobRoleCategory', 'jobCode'],
        extRaisedBy: ['division', 'orgUnit', 'empCode', 'mailId'],
        extLevelApproval: ['division', 'orgUnit', 'empCode', 'mailId'],
        extRecruiterInt: ['division', 'orgUnit', 'empCode', 'mailId'],
        extRecruiterExt: ['extRecCode'],
        extReqInput: ['requiredSkills'], extShowReqInput: true,
    },
];

// ─── Master field definitions (all possible options) ───────────────────────────
const ALL_JOB_DETAILS: CheckboxField[] = [
    { key: 'division', label: 'Division', checked: true, isDefault: true },
    { key: 'orgUnit', label: 'Organization Unit', checked: true, isDefault: true },
    { key: 'function', label: 'Function', checked: false, isDefault: false },
    { key: 'department', label: 'Department', checked: true, isDefault: true },
    { key: 'section', label: 'Section', checked: false, isDefault: false },
    { key: 'numPosition', label: 'Number of Position', checked: true, isDefault: true },
    { key: 'jobRoleCategory', label: 'Job Role Category', checked: true, isDefault: true },
    { key: 'roleCode', label: 'Role Code / Role Name', checked: false, isDefault: false },
    { key: 'jobCode', label: 'Job Code / Job Name', checked: true, isDefault: true },
    { key: 'jobLocation', label: 'Job Location', checked: false, isDefault: false },
    { key: 'gradeBandwidth', label: 'Grade Bandwidth High/Low', checked: false, isDefault: false },
    { key: 'salaryBandwidth', label: 'Salary Bandwidth High/Low', checked: false, isDefault: false },
    { key: 'reportingJobCode', label: 'Reporting Job Code / Job Name', checked: false, isDefault: false },
    { key: 'reportingEmpCode', label: 'Reporting Employee Code and Name', checked: false, isDefault: false },
    { key: 'reportingDesig', label: 'Reporting Designation/Grade', checked: false, isDefault: false },
    { key: 'natureVacancy', label: 'Nature of Vacancy', checked: false, isDefault: false },
    { key: 'costCentre', label: 'Cost Centre Code & Name', checked: false, isDefault: false },
];
const ALL_RAISED_BY: CheckboxField[] = [
    { key: 'division', label: 'Division', checked: true, isDefault: true },
    { key: 'orgUnit', label: 'Organization Unit', checked: true, isDefault: true },
    { key: 'function', label: 'Function', checked: false, isDefault: false },
    { key: 'department', label: 'Department', checked: false, isDefault: false },
    { key: 'section', label: 'Section', checked: false, isDefault: false },
    { key: 'empCode', label: 'Employee Code & Name', checked: true, isDefault: true },
    { key: 'mailId', label: 'Mail ID', checked: true, isDefault: true },
    { key: 'contactNum', label: 'Contact Number', checked: false, isDefault: false },
    { key: 'designation', label: 'Designation', checked: false, isDefault: false },
    { key: 'grade', label: 'Grade', checked: false, isDefault: false },
];
const ALL_ATTACHMENT: CheckboxField[] = [
    { key: 'attachJdJs', label: 'Attachment of JD/JS', checked: false, isDefault: false },
    { key: 'orgChart', label: 'Organization Chart', checked: false, isDefault: false },
];
const ALL_LEVEL_APPROVAL: CheckboxField[] = [
    { key: 'division', label: 'Division', checked: true, isDefault: true },
    { key: 'orgUnit', label: 'Organization Unit', checked: true, isDefault: true },
    { key: 'function', label: 'Function', checked: false, isDefault: false },
    { key: 'department', label: 'Department', checked: false, isDefault: false },
    { key: 'section', label: 'Section', checked: false, isDefault: false },
    { key: 'empCode', label: 'Employee Code & Name', checked: true, isDefault: true },
    { key: 'mailId', label: 'Mail ID', checked: true, isDefault: true },
    { key: 'contactNum', label: 'Contact Number', checked: false, isDefault: false },
    { key: 'designation', label: 'Designation', checked: false, isDefault: false },
    { key: 'grade', label: 'Grade', checked: false, isDefault: false },
];
const ALL_RECRUITER_INT: CheckboxField[] = [
    { key: 'division', label: 'Division', checked: true, isDefault: true },
    { key: 'orgUnit', label: 'Organization Unit', checked: true, isDefault: true },
    { key: 'function', label: 'Function', checked: false, isDefault: false },
    { key: 'department', label: 'Department', checked: false, isDefault: false },
    { key: 'section', label: 'Section', checked: false, isDefault: false },
    { key: 'empCode', label: 'Employee Code & Name', checked: true, isDefault: true },
    { key: 'mailId', label: 'Mail ID', checked: true, isDefault: true },
    { key: 'contactNum', label: 'Contact Number', checked: false, isDefault: false },
];
const ALL_RECRUITER_EXT: CheckboxField[] = [
    { key: 'extRecCode', label: 'External Recruiter Code & Name', checked: true, isDefault: true },
    { key: 'mailId', label: 'Mail ID', checked: false, isDefault: false },
    { key: 'contactNum', label: 'Contact Number', checked: false, isDefault: false },
];
const ALL_REQ_INPUT: CheckboxField[] = [
    { key: 'requiredSkills', label: 'Required Skills', checked: true, isDefault: false },
    { key: 'workExperience', label: 'Work Experience', checked: false, isDefault: false },
    { key: 'eduQualification', label: 'Educational Qualification', checked: false, isDefault: false },
    { key: 'industrySector', label: 'Industry Sector', checked: false, isDefault: false },
    { key: 'targetCompany', label: 'Target Company', checked: false, isDefault: false },
    { key: 'additionalReq', label: 'Additional Requirement', checked: false, isDefault: false },
];

// ─── Helpers ───────────────────────────────────────────────────────────────────
const cloneFields = (fields: CheckboxField[]) => fields.map(f => ({ ...f }));

/** Apply a saved keys array onto a master field list */
const applyKeys = (master: CheckboxField[], keys: string[]): CheckboxField[] =>
    master.map(f => ({ ...f, checked: keys.includes(f.key) }));

/** Extract checked keys from a field list */
const toKeys = (fields: CheckboxField[]): string[] =>
    fields.filter(f => f.checked).map(f => f.key);

// ─── Shared UI pieces ──────────────────────────────────────────────────────────

/** Shows ALL fields with checkboxes — used in Internal (edit/create) tab */
const CheckboxGroupAll: React.FC<{
    fields: CheckboxField[];
    onChange: (key: string, val: boolean) => void;
    lockDefaults?: boolean;
}> = ({ fields, onChange, lockDefaults = false }) => (
    <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        rowGap: '20px',
        columnGap: '16px',
    }}>
        {fields.map(f => {
            // If lockDefaults=true and field isDefault — cannot be clicked
            const isLocked = lockDefaults && f.isDefault;

            const labelColor = f.checked
                ? (f.isDefault ? '#666' : '#00897b')
                : '#999';
            const labelWeight = f.checked ? 600 : 400;
            const iconFilter = f.isDefault
                ? 'invert(50%) sepia(0%) saturate(0%) brightness(0.8)'
                : 'invert(40%) sepia(80%) saturate(400%) hue-rotate(130deg) brightness(0.9)';

            return (
                <label
                    key={f.key}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '8px',
                        fontSize: '13px',
                        color: labelColor,
                        fontWeight: labelWeight,
                        cursor: isLocked ? 'default' : 'pointer',
                        userSelect: 'none',
                        opacity: 1,
                    }}
                    onClick={() => {
                        if (isLocked) return; // block click on defaults
                        onChange(f.key, !f.checked);
                    }}
                >
                    {f.checked ? (
                        <img
                            src={tablerCheckbox}
                            alt="checked"
                            style={{
                                width: '18px', height: '18px', flexShrink: 0,
                                filter: iconFilter,
                                transition: 'filter 0.2s',
                                cursor: isLocked ? 'default' : 'pointer',
                            }}
                        />
                    ) : (
                        <svg
                            width="18" height="18" viewBox="0 0 18 18"
                            fill="none" xmlns="http://www.w3.org/2000/svg"
                            style={{ flexShrink: 0, cursor: 'pointer' }}
                        >
                            <rect x="1" y="1" width="16" height="16" rx="3"
                                stroke="#adb5bd" strokeWidth="1.5" fill="none" />
                        </svg>
                    )}
                    {f.label}
                </label>
            );
        })}
    </div>
);

/** Shows ONLY checked fields but allows toggling — used in External tab */

const CheckboxGroupCheckedToggle: React.FC<{
    fields: CheckboxField[];
    visibleKeys: string[];
    onChange: (key: string, val: boolean) => void;
    lockDefaults?: boolean;
}> = ({ fields, visibleKeys, onChange, lockDefaults = false }) => {
    // Only show fields that were checked in Internal
    const visibleFields = fields.filter(f => visibleKeys.includes(f.key));
    if (!visibleFields.length) return (
        <span style={{ fontSize: '13px', color: '#aaa', fontStyle: 'italic' }}>No fields selected</span>
    );
    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            rowGap: '20px',
            columnGap: '16px',
        }}>
            {visibleFields.map(f => {
                // Color logic same as Internal:
                // checked + isDefault → teal
                // checked + !isDefault → grey
                // unchecked → light grey
                const labelColor = f.checked
                    ? (f.isDefault ? '#666' : '#00897b')
                    : '#999';
                const iconFilter = f.isDefault
                    ? 'invert(50%) sepia(0%) saturate(0%) brightness(0.8)'
                    : 'invert(40%) sepia(80%) saturate(400%) hue-rotate(130deg) brightness(0.9)';

                const isLocked = lockDefaults && f.isDefault;
                return (
                    <label key={f.key} style={{
                        display: 'flex', alignItems: 'center', gap: '8px',
                        fontSize: '13px',
                        color: labelColor,
                        fontWeight: f.checked ? 600 : 400,
                        cursor: isLocked ? 'default' : 'pointer',
                        userSelect: 'none',
                    }}
                        onClick={() => {
                            if (isLocked) return;
                            onChange(f.key, !f.checked);
                        }}
                    >
                        {f.checked ? (
                            <img
                                src={tablerCheckbox}
                                alt="checked"
                                style={{
                                    width: '18px', height: '18px', flexShrink: 0,
                                    filter: iconFilter,
                                    transition: 'filter 0.2s',
                                    cursor: isLocked ? 'default' : 'pointer',
                                }}
                            />
                        ) : (
                            <svg
                                width="18" height="18" viewBox="0 0 18 18"
                                fill="none" xmlns="http://www.w3.org/2000/svg"
                                style={{ flexShrink: 0, cursor: 'pointer' }}
                            >
                                <rect x="1" y="1" width="16" height="16" rx="3"
                                    stroke="#adb5bd" strokeWidth="1.5" fill="none" />
                            </svg>
                        )}
                        {f.label}
                    </label>
                );
            })}
        </div>
    );
};

/** Shows ONLY checked fields — used in View modal */
const CheckboxGroupCheckedOnly: React.FC<{ fields: CheckboxField[] }> = ({ fields }) => {
    const checked = fields.filter(f => f.checked);
    if (!checked.length) return null;
    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            rowGap: '20px',
            columnGap: '16px',
        }}>
            {checked.map(f => (
                <label key={f.key} style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    fontSize: '13px', color: '#00897b', fontWeight: 600,
                    userSelect: 'none', cursor: 'default',
                }}>
                    {/* Always teal tick — only checked fields shown here */}
                    <img
                        src={tablerCheckbox}
                        alt="checked"
                        style={{
                            width: '18px', height: '18px', flexShrink: 0,
                            filter: 'invert(40%) sepia(80%) saturate(400%) hue-rotate(130deg) brightness(0.9)',
                        }}
                    />
                    {f.label}
                </label>
            ))}
        </div>
    );
};

/** White card with title header */
const SectionCard: React.FC<{
    title: string; children: React.ReactNode;
    icon?: string; actionIcon?: React.ReactNode;
}> = ({ title, children, icon, actionIcon }) => (
    <div style={{ background: '#fff', border: '1px solid #e9ecef', borderRadius: '18px', overflow: 'hidden', boxShadow: '0 2px 6px rgba(0,0,0,0.06)' }}>
        <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '12px 20px',
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {icon && <i className={icon} style={{ color: '#00897b', fontSize: '14px' }} />}
                <span style={{ fontSize: '15px', fontWeight: 700, color: '#333' }}>{title}</span>
            </div>
            {actionIcon}
        </div>
        <div style={{ padding: '16px 20px' }}>{children}</div>
    </div>
);

/** Grouped card (no header bar, just a bordered container) */
const GroupCard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div style={{ background: '#fff', border: '1px solid #e9ecef', borderRadius: '18px', padding: '18px 20px', boxShadow: '0 2px 6px rgba(0,0,0,0.06)' }}>
        {children}
    </div>
);

const SubLabel: React.FC<{ label: string; mt?: number }> = ({ label, mt = 0 }) => (
    <div style={{ fontSize: '15px', fontWeight: 600, color: '#333', marginBottom: '14px', marginTop: `${mt}px` }}>
        {label}
    </div>
);

const Divider = () => <div style={{ margin: '20px 0 0 0' }} />;

// ── Section header label with optional red error state ────────────────────────
// ── Section error message shown below card ────────────────────────────────────
const SectionError: React.FC<{ show: boolean; message?: string }> = ({ show, message }) => (
    show ? (
        <div style={{
            fontSize: '12px', color: '#e53935',
            marginTop: '6px', paddingLeft: '4px',
            display: 'flex', alignItems: 'center', gap: '4px',
        }}>
            <i className="pi pi-exclamation-circle" style={{ fontSize: '12px' }} />
            {message || 'Please select at least one option.'}
        </div>
    ) : null
);
// ─── Teal full-width section header banner (used in View modal) ────────────────
const TealBanner: React.FC<{ label: string }> = ({ label }) => (
    <div style={{
        background: '#00897b', borderRadius: '8px',
        height: '66px',
        display: 'flex', alignItems: 'center', gap: '10px',
        padding: '0 20px',
    }}>
        <img
            src={sectionIcon}
            alt="section"
            style={{ width: '22px', height: '22px' }}
        />
        <span style={{ fontSize: '15px', fontWeight: 700, color: '#fff' }}>{label}</span>
    </div>
);

// ViewSection removed — view now renders inline as full screen

// ─── Stepper Tabs ─────────────────────────────────────────────────────────────
const StepperTabs: React.FC<{
    activeTab: 'internal' | 'external';
}> = ({ activeTab }) => {
    const H = 72;       // height — from spec
    const W = 257;      // each tab width — total 543px / 2 = 271.5, minus arrow overlap
    const A = 16;       // arrow depth
    const PAD = 2;      // inner padding so teal rect stays inside border

    // ── Outer border shape (always grey) ──
    // Full shape: left-arrow + internal rect + straight divider + external rect + right-arrow
    const totalW = W * 2 + A * 2;

    // Outer border path — one single chevron outline
    // Left outer edge: arrow pointing left (notch)
    // Right outer edge: arrow pointing right (point)
    // Center: straight vertical divider line built into the shape
    const outerBorder = `
        M ${A},0
        L ${W + A},0
        L ${W + A},0
        L ${W * 2 + A},0
        L ${W * 2 + A * 2},${H / 2}
        L ${W * 2 + A},${H}
        L ${A},${H}
        L 0,${H / 2}
        Z
    `;

    // ── Internal active fill — teal rectangle, inset from border ──
    const intFill = `
        M ${A + PAD},${PAD}
        L ${W + A - PAD},${PAD}
        L ${W + A - PAD},${H - PAD}
        L ${A + PAD},${H - PAD}
        L ${PAD + 1},${H / 2}
        Z
    `;

    // ── External active fill — teal rectangle, inset from border ──
    const extFill = `
        M ${W + A + PAD},${PAD}
        L ${W * 2 + A - PAD},${PAD}
        L ${W * 2 + A * 2 - PAD},${H / 2}
        L ${W * 2 + A - PAD},${H - PAD}
        L ${W + A + PAD},${H - PAD}
        Z
    `;

    // ── Centre divider x position ──
    const divX = W + A;

    return (
        <svg
            width={totalW}
            height={H}
            viewBox={`0 0 ${totalW} ${H}`}
            style={{ overflow: 'visible', display: 'block' }}
        >
            {/* ── White background fill (whole shape) ── */}
            <path d={outerBorder} fill="#ffffff" />

            {/* ── Active tab teal fill (rectangle inside border) ── */}
            {activeTab === 'internal' && (
                <path d={intFill} fill="#00897b" />
            )}
            {activeTab === 'external' && (
                <path d={extFill} fill="#00897b" />
            )}

            {/* ── Outer grey border — always light grey, never changes ── */}
            <path
                d={outerBorder}
                fill="none"
                stroke="#CFD6DC"
                strokeWidth="1.5"
            />

            {/* ── Centre straight vertical divider line ── */}
            <line
                x1={divX} y1={0}
                x2={divX} y2={H}
                stroke="#CFD6DC"
                strokeWidth="1"
            />

            {/* ══ INTERNAL tab content ══ */}
            <g style={{ cursor: 'default' }}>
                {/* Invisible hit area */}
                <path d={intFill} fill="transparent" />


                {/* Circle badge */}
                <circle
                    cx={A + 50} cy={H / 2} r={13}
                    fill="none"
                    stroke={activeTab === 'internal' ? 'rgba(255,255,255,0.55)' : '#CFD6DC'}
                    strokeWidth="1.5"
                />
                <text
                    x={A + 50} y={H / 2 + 5}
                    textAnchor="middle"
                    fontSize="12" fontWeight="700" fontFamily="Segoe UI, sans-serif"
                    fill={activeTab === 'internal' ? '#ffffff' : '#888888'}
                >01</text>

                {/* Label */}
                <text
                    x={A + 78} y={H / 2 + 6}
                    fontSize="15" fontWeight="600" fontFamily="Segoe UI, sans-serif"
                    fill={activeTab === 'internal' ? '#ffffff' : '#777777'}
                >Internal</text>
            </g>

            {/* ══ EXTERNAL tab content ══ */}
            <g style={{ cursor: 'default' }}>
                {/* Invisible hit area */}
                <path d={extFill} fill="transparent" />

                {/* Circle badge */}
                <circle
                    cx={W + A + 50} cy={H / 2} r={13}
                    fill="none"
                    stroke={activeTab === 'external' ? 'rgba(255,255,255,0.55)' : '#CFD6DC'}
                    strokeWidth="1.5"
                />
                <text
                    x={W + A + 50} y={H / 2 + 5}
                    textAnchor="middle"
                    fontSize="12" fontWeight="700" fontFamily="Segoe UI, sans-serif"
                    fill={activeTab === 'external' ? '#ffffff' : '#888888'}
                >02</text>

                {/* Label */}
                <text
                    x={W + A + 78} y={H / 2 + 6}
                    fontSize="15" fontWeight="600" fontFamily="Segoe UI, sans-serif"
                    fill={activeTab === 'external' ? '#ffffff' : '#777777'}
                >External</text>
            </g>
        </svg>
    );
};
// ══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ══════════════════════════════════════════════════════════════════════════════
const RequisitionForm: React.FC<RequisitionFormProps> = ({ onFormModeChange }) => {
    const toast = useRef<Toast>(null);

    // ── Screen routing ───────────────────────────────────────────────────────────
    const [data, setData] = useState<RequisitionTemplate[]>(() => {
        try {
            const saved = localStorage.getItem('requisition_templates');
            return saved ? JSON.parse(saved) : SEED_DATA;
        } catch {
            return SEED_DATA;
        }
    });
    const [screenMode, setScreenMode] = useState<'list' | 'form' | 'view'>('list');
    const [formMode, setFormMode] = useState<'add' | 'edit'>('add');
    const [editingId, setEditingId] = useState<number | null>(null);

    // ── View screen ──────────────────────────────────────────────────────────────
    const [viewRow, setViewRow] = useState<RequisitionTemplate | null>(null);

    // ── Tab (Internal / External) ────────────────────────────────────────────────
    const [activeTab, setActiveTab] = useState<'internal' | 'external'>('internal');

    // ── Top fields ───────────────────────────────────────────────────────────────
    const [templateCode, setTemplateCode] = useState('');
    const [templateName, setTemplateName] = useState('');
    const [errors, setErrors] = useState<Record<string, string>>({});

    // ── Checkbox states ──────────────────────────────────────────────────────────
    const [jobDetailsFields, setJobDetailsFields] = useState<CheckboxField[]>(cloneFields(ALL_JOB_DETAILS));
    const [raisedByFields, setRaisedByFields] = useState<CheckboxField[]>(cloneFields(ALL_RAISED_BY));
    const [attachmentFields, setAttachmentFields] = useState<CheckboxField[]>(cloneFields(ALL_ATTACHMENT));
    const [levelApprovalFields, setLevelApprovalFields] = useState<CheckboxField[]>(cloneFields(ALL_LEVEL_APPROVAL));
    const [recruiterIntFields, setRecruiterIntFields] = useState<CheckboxField[]>(cloneFields(ALL_RECRUITER_INT));
    const [recruiterExtFields, setRecruiterExtFields] = useState<CheckboxField[]>(cloneFields(ALL_RECRUITER_EXT));
    const [reqInputFields, setReqInputFields] = useState<CheckboxField[]>(cloneFields(ALL_REQ_INPUT));
    const [showReqInput, setShowReqInput] = useState<boolean>(true);

    // ── External tab — separate independent field states ──────────────────────
    const [extJobDetailsFields, setExtJobDetailsFields] = useState<CheckboxField[]>(cloneFields(ALL_JOB_DETAILS));
    const [extRaisedByFields, setExtRaisedByFields] = useState<CheckboxField[]>(cloneFields(ALL_RAISED_BY));
    const [extLevelApprovalFields, setExtLevelApprovalFields] = useState<CheckboxField[]>(cloneFields(ALL_LEVEL_APPROVAL));
    const [extRecruiterIntFields, setExtRecruiterIntFields] = useState<CheckboxField[]>(cloneFields(ALL_RECRUITER_INT));
    const [extRecruiterExtFields, setExtRecruiterExtFields] = useState<CheckboxField[]>(cloneFields(ALL_RECRUITER_EXT));
    const [extReqInputFields, setExtReqInputFields] = useState<CheckboxField[]>(cloneFields(ALL_REQ_INPUT));
    const [extShowReqInput, setExtShowReqInput] = useState<boolean>(true);

    // ── Snapshot of Internal checked fields — controls what's VISIBLE in External ──
    const [externalVisibleKeys, setExternalVisibleKeys] = useState<Record<string, string[]>>({
        jobDetails: [],
        raisedBy: [],
        attachment: [],
        levelApproval: [],
        recruiterInt: [],
        recruiterExt: [],
        reqInput: [],
    });

    // ── Section validation errors ─────────────────────────────────────────────
    const [sectionErrors, setSectionErrors] = useState<Record<string, boolean>>({
        reqInput: false,
    });

    // ── Search state ──────────────────────────────────────────────────────────
    const [searchCode, setSearchCode] = useState('');
    const [searchName, setSearchName] = useState('');
    const [searchStatus, setSearchStatus] = useState('');

    // ── Filtered data for list table ─────────────────────────────────────────
    const filteredData = data.filter(d => {
        const matchCode = d.templateCode.toLowerCase().includes(searchCode.toLowerCase());
        const matchName = d.templateName.toLowerCase().includes(searchName.toLowerCase());
        const matchStatus = searchStatus === '' || d.status.toLowerCase() === searchStatus.toLowerCase();
        return matchCode && matchName && matchStatus;
    });

    // ── Persist data to localStorage on every change ─────────────────────────────
    React.useEffect(() => {
        try {
            localStorage.setItem('requisition_templates', JSON.stringify(data));
        } catch {
            console.error('Failed to save to localStorage');
        }
    }, [data]);

    // ── Helpers ──────────────────────────────────────────────────────────────────
    const showToast = (sev: 'success' | 'error', sum: string, det: string) =>
        toast.current?.show({ severity: sev, summary: sum, detail: det, life: 3000 });

    const toggle = (
        setter: React.Dispatch<React.SetStateAction<CheckboxField[]>>,
        key: string,
        val: boolean,
        sectionKey?: string,
    ) => {
        setter(prev => prev.map(f => f.key === key ? { ...f, checked: val } : f));
        // Clear section error as soon as user selects something
        if (val && sectionKey) {
            setSectionErrors(prev => ({ ...prev, [sectionKey]: false }));
        }
    };
    const resetForm = () => {
        setTemplateCode('');
        setTemplateName('');
        setActiveTab('internal');
        // Internal
        setJobDetailsFields(cloneFields(ALL_JOB_DETAILS));
        setRaisedByFields(cloneFields(ALL_RAISED_BY));
        setAttachmentFields(cloneFields(ALL_ATTACHMENT));
        setLevelApprovalFields(cloneFields(ALL_LEVEL_APPROVAL));
        setRecruiterIntFields(cloneFields(ALL_RECRUITER_INT));
        setRecruiterExtFields(cloneFields(ALL_RECRUITER_EXT));
        setReqInputFields(cloneFields(ALL_REQ_INPUT));
        setShowReqInput(true);
        // External
        setExtJobDetailsFields(cloneFields(ALL_JOB_DETAILS));
        setExtRaisedByFields(cloneFields(ALL_RAISED_BY));
        setExtLevelApprovalFields(cloneFields(ALL_LEVEL_APPROVAL));
        setExtRecruiterIntFields(cloneFields(ALL_RECRUITER_INT));
        setExtRecruiterExtFields(cloneFields(ALL_RECRUITER_EXT));
        setExtReqInputFields(cloneFields(ALL_REQ_INPUT));
        setExtShowReqInput(true);
        setExternalVisibleKeys({ jobDetails: [], raisedBy: [], attachment: [], levelApproval: [], recruiterInt: [], recruiterExt: [], reqInput: [] });
        setErrors({});
        setSectionErrors({ reqInput: false });
    };

    // ── Navigation ───────────────────────────────────────────────────────────────
    const openAdd = () => {
        resetForm();
        setEditingId(null);
        setFormMode('add');
        setScreenMode('form');
        onFormModeChange?.('add');
    };

    const openEdit = (row: RequisitionTemplate) => {
        setTemplateCode(row.templateCode);
        setTemplateName(row.templateName);
        setJobDetailsFields(applyKeys(ALL_JOB_DETAILS, row.jobDetails));
        setRaisedByFields(applyKeys(ALL_RAISED_BY, row.raisedBy));
        setAttachmentFields(applyKeys(ALL_ATTACHMENT, row.attachment));
        setLevelApprovalFields(applyKeys(ALL_LEVEL_APPROVAL, row.levelApproval));
        setRecruiterIntFields(applyKeys(ALL_RECRUITER_INT, row.recruiterInt));
        setRecruiterExtFields(applyKeys(ALL_RECRUITER_EXT, row.recruiterExt));
        setReqInputFields(applyKeys(ALL_REQ_INPUT, row.reqInput));

        // ── Restore Internal toggle ──
        setShowReqInput(row.showReqInput ?? true);

        // ── Restore External tab fields separately ──
        setExtJobDetailsFields(applyKeys(ALL_JOB_DETAILS, row.extJobDetails ?? row.jobDetails));
        setExtRaisedByFields(applyKeys(ALL_RAISED_BY, row.extRaisedBy ?? row.raisedBy));
        setExtLevelApprovalFields(applyKeys(ALL_LEVEL_APPROVAL, row.extLevelApproval ?? row.levelApproval));
        setExtRecruiterIntFields(applyKeys(ALL_RECRUITER_INT, row.extRecruiterInt ?? row.recruiterInt));
        setExtRecruiterExtFields(applyKeys(ALL_RECRUITER_EXT, row.extRecruiterExt ?? row.recruiterExt));
        setExtReqInputFields(applyKeys(ALL_REQ_INPUT, row.extReqInput ?? row.reqInput));
        setExtShowReqInput(row.extShowReqInput ?? row.showReqInput ?? true);

        // ── Set visible keys = Internal checked keys (what can show in External) ──
        setExternalVisibleKeys({
            jobDetails: row.jobDetails,
            raisedBy: row.raisedBy,
            attachment: row.attachment,
            levelApproval: row.levelApproval,
            recruiterInt: row.recruiterInt,
            recruiterExt: row.recruiterExt,
            reqInput: row.showReqInput ? row.reqInput : [],
        });

        setActiveTab('internal');
        setErrors({});
        setSectionErrors({ reqInput: false });
        setEditingId(row.id);
        setFormMode('edit');
        setScreenMode('form');
        onFormModeChange?.('edit');
    };

    const openView = (row: RequisitionTemplate) => {
        setViewRow(row);
        setScreenMode('view');
        onFormModeChange?.('view');
    };

    const closeView = () => {
        setViewRow(null);
        setScreenMode('list');
        onFormModeChange?.('list');
    };

    const goBackToList = () => {
        setScreenMode('list');
        onFormModeChange?.('list');
    };

    // ── Validate ─────────────────────────────────────────────────────────────────
    const validate = () => {
        const e: Record<string, string> = {};
        if (!templateCode.trim()) e.templateCode = 'Template Code is required.';
        if (!templateName.trim()) e.templateName = 'Template Name is required.';
        return e;
    };

    const handleNext = () => {
        // ── Run BOTH validations together at the same time ──
        const e = validate();
        const secErrors = {
            // Only validate reqInput if the card is visible (toggle is ON)
            // If user toggled OFF the card — no error needed
            reqInput: showReqInput && !reqInputFields.some(f => f.checked),
        };

        // ── Duplicate check ──
        const isDuplicateCode = data.some(d =>
            d.templateCode.trim().toLowerCase() === templateCode.trim().toLowerCase() &&
            d.id !== editingId
        );
        const isDuplicateName = data.some(d =>
            d.templateName.trim().toLowerCase() === templateName.trim().toLowerCase() &&
            d.id !== editingId
        );
        if (isDuplicateCode) e.templateCode = 'This Template Code already exists.';
        if (isDuplicateName) e.templateName = 'This Template Name already exists.';

        // ── Set both errors at same time ──
        setErrors(e);
        setSectionErrors(secErrors);

        // ── Stop if any error exists ──
        if (Object.keys(e).length || Object.values(secErrors).some(Boolean)) return;

        // ── Snapshot Internal checked keys → visible in External ──
        const intJobKeys = jobDetailsFields.filter(f => f.checked).map(f => f.key);
        const intRaisedKeys = raisedByFields.filter(f => f.checked).map(f => f.key);
        const intAttachKeys = attachmentFields.filter(f => f.checked).map(f => f.key);
        const intLevelKeys = levelApprovalFields.filter(f => f.checked).map(f => f.key);
        const intRecIntKeys = recruiterIntFields.filter(f => f.checked).map(f => f.key);
        const intRecExtKeys = recruiterExtFields.filter(f => f.checked).map(f => f.key);
        const intReqKeys = showReqInput ? reqInputFields.filter(f => f.checked).map(f => f.key) : [];

        setExternalVisibleKeys({
            jobDetails: intJobKeys,
            raisedBy: intRaisedKeys,
            attachment: intAttachKeys,
            levelApproval: intLevelKeys,
            recruiterInt: intRecIntKeys,
            recruiterExt: intRecExtKeys,
            reqInput: intReqKeys,
        });

        // ── Initialize External fields from Internal ONLY on first Next click ──
        const isFirstTime = externalVisibleKeys.jobDetails.length === 0;
        if (isFirstTime) {
            setExtJobDetailsFields(applyKeys(ALL_JOB_DETAILS, intJobKeys));
            setExtRaisedByFields(applyKeys(ALL_RAISED_BY, intRaisedKeys));
            setExtLevelApprovalFields(applyKeys(ALL_LEVEL_APPROVAL, intLevelKeys));
            setExtRecruiterIntFields(applyKeys(ALL_RECRUITER_INT, intRecIntKeys));
            setExtRecruiterExtFields(applyKeys(ALL_RECRUITER_EXT, intRecExtKeys));
            setExtShowReqInput(showReqInput);
        }

        // ── Sync reqInput External fields from Internal on every Next click ──
        // Only update fields that haven't been manually unchecked by user in External
        // If it's first time — initialize all as checked from Internal
        if (showReqInput && intReqKeys.length > 0) {
            setExtReqInputFields(prev => {
                const isFirstTimeReq = !prev.some(f => intReqKeys.includes(f.key) && f.checked !== undefined);
                return prev.map(f => {
                    if (intReqKeys.includes(f.key)) {
                        // If first time OR field was never shown before — initialize as checked
                        if (isFirstTimeReq) {
                            return { ...f, checked: true };
                        }
                        // Keep user's existing External selection
                        return f;
                    }
                    // Not in visible keys — keep as is
                    return f;
                });
            });
        }
        // ── Sync extReqInputFields from Internal checked keys ──
        // Always apply on first time (isFirstTime)
        // Keep user External changes if they already visited External
        if (showReqInput && intReqKeys.length > 0) {
            if (isFirstTime) {
                // First time — initialize all Internal checked keys as checked in External
                setExtReqInputFields(applyKeys(ALL_REQ_INPUT, intReqKeys));
            } else {
                // Returning to External — only add newly checked Internal keys
                // Don't override what user already unchecked in External
                setExtReqInputFields(prev => prev.map(f => {
                    if (intReqKeys.includes(f.key)) {
                        // If field wasn't visible before (not in prev visible keys)
                        // initialize as checked
                        const wasVisibleBefore = externalVisibleKeys.reqInput.includes(f.key);
                        if (!wasVisibleBefore) {
                            return { ...f, checked: true };
                        }
                        // Was visible before — keep user's choice
                        return f;
                    }
                    return { ...f, checked: false };
                }));
            }
        }

        setActiveTab('external');
    };

    const handleSubmit = () => {
        const e = validate();

        // ── Check reqInput in external ──
        // Only validate if:
        // 1. Internal toggle is ON (showReqInput)
        // 2. External toggle is ON (extShowReqInput)
        // 3. There are visible keys
        // 4. No options are checked
        const reqInputHasError =
            showReqInput &&
                extShowReqInput &&
                externalVisibleKeys.reqInput.length > 0
                ? !extReqInputFields.some(f => f.checked && externalVisibleKeys.reqInput.includes(f.key))
                : false;
        const secErrors = {
            reqInput: reqInputHasError,
        };

        // ── Duplicate check ──
        const isDuplicateCode = data.some(d =>
            d.templateCode.trim().toLowerCase() === templateCode.trim().toLowerCase() &&
            d.id !== editingId
        );
        const isDuplicateName = data.some(d =>
            d.templateName.trim().toLowerCase() === templateName.trim().toLowerCase() &&
            d.id !== editingId
        );
        if (isDuplicateCode) e.templateCode = 'This Template Code already exists.';
        if (isDuplicateName) e.templateName = 'This Template Name already exists.';

        // ── Set both errors at same time ──
        setErrors(e);
        setSectionErrors(secErrors);

        // ── Stop if any error exists ──
        if (Object.keys(e).length || Object.values(secErrors).some(Boolean)) return;

        // ── Build payload — Internal and External saved separately ──
        const payload = {
            templateCode,
            templateName,
            status: 'Active' as const,
            // Internal
            jobDetails: toKeys(jobDetailsFields),
            raisedBy: toKeys(raisedByFields),
            attachment: toKeys(attachmentFields),
            levelApproval: toKeys(levelApprovalFields),
            recruiterInt: toKeys(recruiterIntFields),
            recruiterExt: toKeys(recruiterExtFields),
            reqInput: showReqInput ? toKeys(reqInputFields) : [],
            showReqInput,
            // External — saved independently
            extJobDetails: toKeys(extJobDetailsFields),
            extRaisedBy: toKeys(extRaisedByFields),
            extLevelApproval: toKeys(extLevelApprovalFields),
            extRecruiterInt: toKeys(extRecruiterIntFields),
            extRecruiterExt: toKeys(extRecruiterExtFields),
            extReqInput: extShowReqInput ? toKeys(extReqInputFields) : [],
            extShowReqInput,
        };

        if (formMode === 'add') {
            const newId = Math.max(...data.map(d => d.id), 0) + 1;
            setData(prev => [...prev, { id: newId, ...payload }]);
            showToast('success', 'Created', 'Requisition template created successfully.');
        } else if (editingId !== null) {
            setData(prev => prev.map(d =>
                d.id === editingId ? { ...d, ...payload } : d
            ));
            showToast('success', 'Updated', 'Requisition template updated successfully.');
        }

        goBackToList();
    };

    const handleStatusToggle = (row: RequisitionTemplate) => {
        const newStatus = row.status === 'Active' ? 'Inactive' : 'Active';
        confirmDialog({
            message: `Are you sure you want to mark "${row.templateName}" as ${newStatus}?`,
            header: `${newStatus === 'Inactive' ? 'Deactivate' : 'Activate'} Confirmation`,
            icon: newStatus === 'Inactive'
                ? 'pi pi-exclamation-triangle'
                : 'pi pi-check-circle',
            acceptClassName: newStatus === 'Inactive'
                ? 'p-button-danger'
                : 'p-button-success',
            acceptLabel: `Yes`,
            rejectLabel: 'Cancel',
            draggable: false,
            resizable: false,
            accept: () => {
                // Update status in state — useEffect will auto-save to localStorage
                setData(prev =>
                    prev.map(d =>
                        d.id === row.id ? { ...d, status: newStatus } : d
                    )
                );
                showToast(
                    'success',
                    `Marked ${newStatus}`,
                    `"${row.templateName}" is now ${newStatus}.`
                );
            },
        });
    };

    const handleDelete = (row: RequisitionTemplate) => {
        confirmDialog({
            message: `Are you sure you want to delete "${row.templateName}"?`,
            header: 'Delete Confirmation',
            icon: 'pi pi-exclamation-triangle',
            acceptClassName: 'p-button-danger',
            draggable: false,
            resizable: false,
            accept: () => {
                setData(prev => prev.filter(d => d.id !== row.id));
                showToast('success', 'Deleted', 'Template deleted successfully.');
            },
        });
    };

    // ── Table column renderers ───────────────────────────────────────────────────
    const statusTemplate = (row: RequisitionTemplate) => (
        <span
            className={`status-badge ${row.status === 'Active' ? 'active' : 'inactive'}`}
            style={{ cursor: 'pointer', userSelect: 'none' }}
            title={`Click to mark as ${row.status === 'Active' ? 'Inactive' : 'Active'}`}
            onClick={() => handleStatusToggle(row)}
        >
            {row.status}
        </span>
    );
    const actionTemplate = (row: RequisitionTemplate) => (
        <div className="action-icons">
            <button className="action-btn action-btn-view" title="View" onClick={() => openView(row)}>
                <i className="pi pi-eye" />
            </button>
            <button className="action-btn action-btn-edit" title="Edit" onClick={() => openEdit(row)}>
                <img src={editIcon} alt="edit" style={{ width: '16px', height: '16px' }} />
            </button>
            <button className="action-btn action-btn-delete" title="Delete" onClick={() => handleDelete(row)}>
                <i className="pi pi-trash" />
            </button>
        </div>
    );

    // ── Tab button ───────────────────────────────────────────────────────────────
    // ── Tab button — replaced by StepperTabs component below ─────────────────

    const btnStyle = (variant: 'outline' | 'primary'): React.CSSProperties => ({
        background: variant === 'primary' ? '#00897b' : '#fff',
        border: variant === 'primary' ? 'none' : '1px solid #d0d0d0',
        borderRadius: '6px', padding: '8px 24px',
        fontSize: '14px', fontWeight: variant === 'primary' ? 600 : 400,
        color: variant === 'primary' ? '#fff' : '#555',
        cursor: 'pointer', fontFamily: 'inherit',
    });

    // ─── View modal field builder (from saved keys on the row) ──────────────────
    const buildViewFields = (row: RequisitionTemplate) => ({
        // Internal
        jobDetails: applyKeys(ALL_JOB_DETAILS, row.jobDetails),
        raisedBy: applyKeys(ALL_RAISED_BY, row.raisedBy),
        attachment: applyKeys(ALL_ATTACHMENT, row.attachment),
        levelApproval: applyKeys(ALL_LEVEL_APPROVAL, row.levelApproval),
        recruiterInt: applyKeys(ALL_RECRUITER_INT, row.recruiterInt),
        recruiterExt: applyKeys(ALL_RECRUITER_EXT, row.recruiterExt),
        reqInput: applyKeys(ALL_REQ_INPUT, row.reqInput),
        // External
        extJobDetails: applyKeys(ALL_JOB_DETAILS, row.extJobDetails ?? row.jobDetails),
        extRaisedBy: applyKeys(ALL_RAISED_BY, row.extRaisedBy ?? row.raisedBy),
        extAttachment: applyKeys(ALL_ATTACHMENT, row.attachment),
        extLevelApproval: applyKeys(ALL_LEVEL_APPROVAL, row.extLevelApproval ?? row.levelApproval),
        extRecruiterInt: applyKeys(ALL_RECRUITER_INT, row.extRecruiterInt ?? row.recruiterInt),
        extRecruiterExt: applyKeys(ALL_RECRUITER_EXT, row.extRecruiterExt ?? row.recruiterExt),
        extReqInput: applyKeys(ALL_REQ_INPUT, row.extReqInput ?? row.reqInput),
    });

    // view modal removed — now inline screen

    // ════════════════════════════════════════════════════════════════════════════
    // LIST SCREEN
    // ════════════════════════════════════════════════════════════════════════════
    if (screenMode === 'list') {
        return (
            <>
                <Toast ref={toast} position="top-right" />
                <ConfirmDialog />


                <div className="ab-card" style={{ padding: 0, overflow: 'hidden' }}>
                    <div className="ab-card-header" style={{ padding: '14px 20px', borderBottom: '1px solid #e9ecef', margin: 0 }}>
                        <span className="ab-card-title" style={{ fontSize: '14px' }}>List</span>
                        <Button label="Create" icon="pi pi-plus" className="btn-add" onClick={openAdd} />
                    </div>
                    <DataTable
                        value={filteredData} rowHover style={{ fontSize: '14px' }}
                        headerColumnGroup={
                            <ColumnGroup>
                                <Row>
                                    <Column header="Template Code" sortable field="templateCode" />
                                    <Column header="Template Name" sortable field="templateName" />
                                    <Column header="Status" sortable field="status" />
                                    <Column header="Action" headerClassName="action-header" />
                                </Row>
                                <Row>
                                    <Column
                                        headerStyle={{ background: '#f8fafb', padding: '6px 20px' }}
                                        header={
                                            <input
                                                value={searchCode}
                                                onChange={e => setSearchCode(e.target.value)}
                                                placeholder="Search code..."
                                                style={{
                                                    width: '100%', height: '26px',
                                                    border: '1px solid #d0d0d0',
                                                    borderRadius: '6px',
                                                    padding: '0 8px',
                                                    fontSize: '14px',
                                                    fontWeight: 400,
                                                    color: '#333',
                                                    outline: 'none',
                                                    fontFamily: 'inherit',
                                                    background: '#fafbfc',
                                                }}
                                            />
                                        }
                                    />
                                    <Column
                                        headerStyle={{ background: '#f8fafb', padding: '6px 20px' }}
                                        header={
                                            <input
                                                value={searchName}
                                                onChange={e => setSearchName(e.target.value)}
                                                placeholder="Search name..."
                                                style={{
                                                    width: '100%', height: '26px',
                                                    border: '1px solid #d0d0d0',
                                                    borderRadius: '6px',
                                                    padding: '0 8px',
                                                    fontSize: '14px',
                                                    fontWeight: 400,
                                                    color: '#333',
                                                    outline: 'none',
                                                    fontFamily: 'inherit',
                                                    background: '#fafbfc',
                                                }}
                                            />
                                        }
                                    />
                                    <Column
                                        headerStyle={{ background: '#f8fafb', padding: '6px 20px' }}
                                        header={
                                            <select
                                                value={searchStatus}
                                                onChange={e => setSearchStatus(e.target.value)}
                                                style={{
                                                    width: '100%', height: '26px',
                                                    border: '1px solid #d0d0d0',
                                                    borderRadius: '6px',
                                                    padding: '0 8px',
                                                    fontSize: '14px',
                                                    fontWeight: 400,
                                                    color: '#333',
                                                    outline: 'none',
                                                    fontFamily: 'inherit',
                                                    background: '#fafbfc',
                                                    cursor: 'pointer',
                                                }}
                                            >
                                                <option value="">All</option>
                                                <option value="Active">Active</option>
                                                <option value="Inactive">Inactive</option>
                                            </select>
                                        }
                                    />
                                    <Column header="" headerStyle={{ background: '#f8fafb' }} />
                                </Row>
                            </ColumnGroup>
                        }
                        emptyMessage={
                            <div className="empty-state" style={{ padding: '60px 20px' }}>
                                <svg width="110" height="110" viewBox="0 0 110 110" fill="none">
                                    <rect x="30" y="28" width="52" height="64" rx="5" fill="#b2dfdb" />
                                    <rect x="38" y="38" width="28" height="3" rx="1.5" fill="#e0f2f1" />
                                    <rect x="38" y="46" width="22" height="3" rx="1.5" fill="#e0f2f1" />
                                    <rect x="38" y="54" width="26" height="3" rx="1.5" fill="#e0f2f1" />
                                    <rect x="20" y="36" width="52" height="64" rx="5" fill="#80cbc4" />
                                    <rect x="28" y="46" width="28" height="3" rx="1.5" fill="#e0f2f1" />
                                    <rect x="28" y="54" width="22" height="3" rx="1.5" fill="#e0f2f1" />
                                    <rect x="28" y="62" width="26" height="3" rx="1.5" fill="#e0f2f1" />
                                    <rect x="10" y="18" width="52" height="64" rx="5" fill="#4db6ac" />
                                    <rect x="18" y="30" width="28" height="3" rx="1.5" fill="#e0f2f1" />
                                    <rect x="18" y="38" width="22" height="3" rx="1.5" fill="#e0f2f1" />
                                    <rect x="18" y="46" width="26" height="3" rx="1.5" fill="#e0f2f1" />
                                    <circle cx="82" cy="72" r="14" fill="#00897b" />
                                    <rect x="78" y="71" width="8" height="2" rx="1" fill="#fff" />
                                    <rect x="81" y="68" width="2" height="8" rx="1" fill="#fff" />
                                </svg>
                                <p style={{ fontSize: '14px', color: '#999', marginTop: '8px' }}>No Data Available</p>
                            </div>
                        }
                    >
                        <Column field="templateCode" style={{ width: '25%', fontSize: '14px' }} />
                        <Column field="templateName" style={{ width: '40%', fontSize: '14px' }} />
                        <Column field="status" body={statusTemplate} style={{ width: '20%', fontSize: '14px' }} />
                        <Column body={actionTemplate} style={{ width: '15%', textAlign: 'center' }} />
                    </DataTable>
                </div>
            </>
        );
    }

    // ════════════════════════════════════════════════════════════════════════════
    // VIEW SCREEN — inline, same layout as form screen
    // ════════════════════════════════════════════════════════════════════════════
    if (screenMode === 'view' && viewRow) {
        const vf = buildViewFields(viewRow);
        return (
            <>
                <Toast ref={toast} position="top-right" />

                <div style={{
                    background: '#fff', borderRadius: '12px',
                    border: '1px solid #e9ecef', padding: '24px',
                    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                        {/* ── Template Code + Name — disabled ── */}
                        <div style={{
                            background: '#fff', border: '1px solid #e9ecef',
                            borderRadius: '18px', padding: '16px 20px',
                            display: 'flex', gap: '16px', alignItems: 'flex-start',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                        }}>
                            <div style={{ width: '240px', flexShrink: 0 }}>
                                <label style={{ fontSize: '13px', fontWeight: 500, color: '#666', marginBottom: '6px', display: 'block' }}>
                                    Template Code
                                </label>
                                <InputText
                                    value={viewRow.templateCode}
                                    disabled
                                    style={{ width: '100%', fontSize: '14px' }}
                                />
                            </div>
                            <div style={{ width: '280px', flexShrink: 0 }}>
                                <label style={{ fontSize: '13px', fontWeight: 500, color: '#666', marginBottom: '6px', display: 'block' }}>
                                    Template Name
                                </label>
                                <InputText
                                    value={viewRow.templateName}
                                    disabled
                                    style={{ width: '100%', fontSize: '14px' }}
                                />
                            </div>
                        </div>

                        {/* ── Internal section ── */}
                        <TealBanner label="Internal" />

                        <div style={{
                            background: '#fff', border: '1px solid #e9ecef',
                            borderRadius: '18px', overflow: 'hidden',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                            minHeight: '190px', display: 'flex', flexDirection: 'column',
                        }}>
                            <div style={{ padding: '12px 20px' }}>
                                <span style={{ fontSize: '15px', fontWeight: 700, color: '#333' }}>Job Details</span>
                            </div>
                            <div style={{ padding: '12px 20px', flex: 1 }}>
                                <CheckboxGroupCheckedOnly fields={vf.jobDetails} />
                            </div>
                        </div>
                        <div style={{
                            background: '#fff', border: '1px solid #e9ecef',
                            borderRadius: '18px', padding: '18px 20px',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                        }}>
                            <SubLabel label="Raised By" />
                            <CheckboxGroupCheckedOnly fields={vf.raisedBy} />
                            <Divider />
                            <SubLabel label="Attachment Documents" />
                            {applyKeys(ALL_ATTACHMENT, viewRow.attachment).some(f => f.checked)
                                ? <CheckboxGroupCheckedOnly fields={applyKeys(ALL_ATTACHMENT, viewRow.attachment)} />
                                : <span style={{ fontSize: '13px', color: '#aaa', fontStyle: 'italic' }}>No options selected</span>
                            }
                            <Divider />
                            <SubLabel label="Level of Approval" />
                            <CheckboxGroupCheckedOnly fields={vf.levelApproval} />
                            <div style={{ marginTop: '24px' }}>
                                <SubLabel label="Recruiter Details (Internal)" />
                            </div>
                            <CheckboxGroupCheckedOnly fields={vf.recruiterInt} />
                            <div style={{ marginTop: '24px' }}>
                                <SubLabel label="Recruiter Details (External)" />
                            </div>
                            <CheckboxGroupCheckedOnly fields={vf.recruiterExt} />
                        </div>

                        {/* Requisition Input Fields — only show if saved as open */}
                        {viewRow.showReqInput && vf.reqInput.some(f => f.checked) && (
                            <>
                                <div style={{
                                    background: '#fff', border: '1px solid #e9ecef',
                                    borderRadius: '18px', height: '80px',
                                    display: 'flex', alignItems: 'center',
                                    justifyContent: 'space-between', padding: '0 20px',
                                    boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <img src={sectionIcon} alt="section" style={{ width: '18px', height: '18px' }} />
                                        <span style={{ fontSize: '15px', fontWeight: 700, color: '#00897b' }}>
                                            Requisition Input Fields
                                        </span>
                                    </div>
                                    <img
                                        src={tablerCheckbox}
                                        alt="checkbox"
                                        style={{
                                            width: '22px', height: '22px',
                                            filter: 'invert(40%) sepia(80%) saturate(400%) hue-rotate(130deg) brightness(0.9)',
                                        }}
                                    />
                                </div>
                                <div style={{
                                    background: '#fff', border: '1px solid #e9ecef',
                                    borderRadius: '18px', padding: '20px',
                                    boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                                    minHeight: '80px',
                                }}>
                                    <CheckboxGroupCheckedOnly fields={vf.reqInput} />
                                </div>
                            </>
                        )}

                        {/* ── External section ── */}
                        <TealBanner label="External" />

                        <div style={{
                            background: '#fff', border: '1px solid #e9ecef',
                            borderRadius: '18px', overflow: 'hidden',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                            minHeight: '190px', display: 'flex', flexDirection: 'column',
                        }}>
                            <div style={{ padding: '12px 20px' }}>
                                <span style={{ fontSize: '15px', fontWeight: 700, color: '#333' }}>Job Details</span>
                            </div>
                            <div style={{ padding: '12px 20px', flex: 1 }}>
                                <CheckboxGroupCheckedOnly fields={vf.extJobDetails} />
                            </div>
                        </div>

                        <div style={{
                            background: '#fff', border: '1px solid #e9ecef',
                            borderRadius: '18px', padding: '18px 20px',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                        }}>
                            <SubLabel label="Raised By" />
                            <CheckboxGroupCheckedOnly fields={vf.extRaisedBy} />
                            <Divider />
                            <SubLabel label="Attachment Documents" />
                            {vf.extAttachment.some(f => f.checked)
                                ? <CheckboxGroupCheckedOnly fields={vf.extAttachment} />
                                : <span style={{ fontSize: '13px', color: '#aaa', fontStyle: 'italic' }}>No options selected</span>
                            }
                            <Divider />
                            <SubLabel label="Level of Approval" />
                            <CheckboxGroupCheckedOnly fields={vf.extLevelApproval} />
                            <div style={{ marginTop: '24px' }}>
                                <SubLabel label="Recruiter Details (Internal)" />
                            </div>
                            <CheckboxGroupCheckedOnly fields={vf.extRecruiterInt} />
                            <div style={{ marginTop: '24px' }}>
                                <SubLabel label="Recruiter Details (External)" />
                            </div>
                            <CheckboxGroupCheckedOnly fields={vf.extRecruiterExt} />
                        </div>

                        {/* External Requisition Input Fields — uses extShowReqInput */}
                        {(viewRow.extShowReqInput ?? viewRow.showReqInput) && vf.extReqInput.some(f => f.checked) && (
                            <>
                                <div style={{
                                    background: '#fff', border: '1px solid #e9ecef',
                                    borderRadius: '18px', height: '80px',
                                    display: 'flex', alignItems: 'center',
                                    justifyContent: 'space-between', padding: '0 20px',
                                    boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <img src={sectionIcon} alt="section" style={{ width: '18px', height: '18px' }} />
                                        <span style={{ fontSize: '15px', fontWeight: 700, color: '#00897b' }}>
                                            Requisition Input Fields
                                        </span>
                                    </div>
                                    <img src={tablerCheckbox} alt="checkbox"
                                        style={{ width: '22px', height: '22px', filter: 'invert(40%) sepia(80%) saturate(400%) hue-rotate(130deg) brightness(0.9)' }}
                                    />
                                </div>
                                <div style={{
                                    background: '#fff', border: '1px solid #e9ecef',
                                    borderRadius: '18px', padding: '20px',
                                    boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                                    minHeight: '80px',
                                }}>
                                    <CheckboxGroupCheckedOnly fields={vf.extReqInput} />
                                </div>
                            </>
                        )}

                        {/* ── Bottom bar ── */}
                        <div style={{
                            display: 'flex', justifyContent: 'flex-start',
                            padding: '14px 0', borderTop: '1px solid #e9ecef',
                        }}>
                            <button onClick={closeView} style={{
                                background: '#fff', border: '1px solid #d0d0d0',
                                borderRadius: '6px', padding: '8px 24px',
                                fontSize: '14px', color: '#555',
                                cursor: 'pointer', fontFamily: 'inherit',
                            }}>
                                Back
                            </button>
                        </div>

                    </div>
                </div>
            </>
        );
    }

    // ════════════════════════════════════════════════════════════════════════════
    // FORM SCREEN (Create / Edit)
    // ════════════════════════════════════════════════════════════════════════════
    return (
        <>
            <Toast ref={toast} position="top-right" />
            <ConfirmDialog />

            <div style={{
                background: '#fff',
                borderRadius: '12px',
                border: '1px solid #e9ecef',
                padding: '24px',
                boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
            }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                    {/* ── Tab switcher ─────────────────────────────────────────────── */}
                    <div style={{ display: 'flex', justifyContent: 'center', margin: '0 auto' }}>
                        <StepperTabs
                            activeTab={activeTab}
                        />
                    </div>


                    {/* ── Template Code + Name ──────────────────────────────────────── */}
                    <div style={{
                        background: '#fff', border: '1px solid #e9ecef',
                        borderRadius: '18px', padding: '0 20px',
                        display: 'flex', gap: '16px', alignItems: 'center',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                        minHeight: '128px',
                    }}>
                        <div style={{ width: '240px', flexShrink: 0 }}>
                            <label style={{ fontSize: '13px', fontWeight: 500, color: '#666', marginBottom: '6px', display: 'block' }}>
                                Template Code <span className="required">*</span>
                            </label>
                            <InputText
                                value={templateCode}
                                onChange={e => { setTemplateCode(e.target.value); setErrors(er => ({ ...er, templateCode: '' })); }}
                                placeholder="Enter Template Code"
                                style={{ width: '100%', fontSize: '14px' }}
                            />
                            {/* Fixed height error placeholder — always reserves space */}
                            <div style={{ height: '18px', marginTop: '3px' }}>
                                {errors.templateCode && (
                                    <span className="error-text">{errors.templateCode}</span>
                                )}
                            </div>
                        </div>
                        <div style={{ width: '280px', flexShrink: 0 }}>
                            <label style={{ fontSize: '13px', fontWeight: 500, color: '#666', marginBottom: '6px', display: 'block' }}>
                                Template Name <span className="required">*</span>
                            </label>
                            <InputText
                                value={templateName}
                                onChange={e => { setTemplateName(e.target.value); setErrors(er => ({ ...er, templateName: '' })); }}
                                placeholder="Enter Template Name"
                                style={{ width: '100%', fontSize: '14px' }}
                            />
                            {/* Fixed height error placeholder — always reserves space */}
                            <div style={{ height: '18px', marginTop: '3px' }}>
                                {errors.templateName && (
                                    <span className="error-text">{errors.templateName}</span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* ════════════════════════════════════
                            INTERNAL TAB — all checkboxes
                      ════════════════════════════════════ */}
                    {activeTab === 'internal' && (
                        <>
                            <div style={{
                                background: '#fff',
                                border: '1px solid #e9ecef',
                                borderRadius: '18px',
                                overflow: 'hidden',
                                boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                                minHeight: '231px',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'center',
                            }}>
                                <div style={{ padding: '12px 20px' }}>
                                    <span style={{ fontSize: '15px', fontWeight: 700, color: '#333' }}>Job Details</span>
                                </div>
                                <div style={{ padding: '16px 20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                    <CheckboxGroupAll fields={jobDetailsFields} onChange={(k, v) => toggle(setJobDetailsFields, k, v, 'jobDetails')} lockDefaults />
                                </div>
                            </div>

                            <GroupCard>
                                <SubLabel label="Raised By" />
                                <CheckboxGroupAll fields={raisedByFields} onChange={(k, v) => toggle(setRaisedByFields, k, v, 'raisedBy')} lockDefaults />
                                <Divider />
                                <SubLabel label="Attachment Documents" />
                                <CheckboxGroupAll fields={attachmentFields} onChange={(k, v) => toggle(setAttachmentFields, k, v, 'attachment')} lockDefaults />
                                <Divider />
                                <SubLabel label="Level of Approval" />
                                <CheckboxGroupAll fields={levelApprovalFields} onChange={(k, v) => toggle(setLevelApprovalFields, k, v, 'levelApproval')} lockDefaults />
                                <div style={{ marginTop: '24px' }}>
                                    <SubLabel label="Recruiter Details (Internal)" />
                                </div>
                                <CheckboxGroupAll fields={recruiterIntFields} onChange={(k, v) => toggle(setRecruiterIntFields, k, v, 'recruiterInt')} lockDefaults />
                                <div style={{ marginTop: '24px' }}>
                                    <SubLabel label="Recruiter Details (External)" />
                                </div>
                                <CheckboxGroupAll fields={recruiterExtFields} onChange={(k, v) => toggle(setRecruiterExtFields, k, v, 'recruiterExt')} lockDefaults />
                            </GroupCard>

                            {/* Requisition Input Fields — separate header card + separate checkbox card */}
                            <div style={{
                                background: '#fff',
                                border: '1px solid #e9ecef',
                                borderRadius: '18px',
                                height: '80px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '0 20px',
                                boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <img src={sectionIcon} alt="section" style={{ width: '18px', height: '18px' }} />
                                    <span style={{ fontSize: '15px', fontWeight: 700, color: '#00897b' }}>
                                        Requisition Input Fields
                                    </span>
                                </div>
                                {/* Toggle icon — teal tick when active, empty square when inactive */}
                                <button
                                    onClick={() => {
                                        const newVal = !showReqInput;
                                        setShowReqInput(newVal);

                                        const checkedKeys = reqInputFields
                                            .filter(f => f.checked)
                                            .map(f => f.key);

                                        // Update visible keys for External
                                        setExternalVisibleKeys(prev => ({
                                            ...prev,
                                            reqInput: newVal ? checkedKeys : [],
                                        }));

                                        if (newVal) {
                                            // Toggle ON — set all Internal checked keys as checked in External
                                            setExtReqInputFields(
                                                applyKeys(ALL_REQ_INPUT, checkedKeys)
                                            );
                                            setExternalVisibleKeys(prev => ({
                                                ...prev,
                                                reqInput: checkedKeys,
                                            }));
                                            setExtShowReqInput(true);
                                        } else {
                                            setExtShowReqInput(false);
                                        }
                                        setSectionErrors(prev => ({ ...prev, reqInput: false }));
                                    }}
                                    title={showReqInput ? 'Hide fields' : 'Show fields'}
                                    style={{
                                        background: 'none', border: 'none',
                                        cursor: 'pointer', padding: '4px',
                                        display: 'flex', alignItems: 'center',
                                    }}
                                >
                                    {showReqInput ? (
                                        <img
                                            src={tablerCheckbox}
                                            alt="checked"
                                            style={{
                                                width: '22px', height: '22px',
                                                filter: 'invert(40%) sepia(80%) saturate(400%) hue-rotate(130deg) brightness(0.9)',
                                                transition: 'filter 0.2s',
                                            }}
                                        />
                                    ) : (
                                        <svg
                                            width="22" height="22" viewBox="0 0 18 18"
                                            fill="none" xmlns="http://www.w3.org/2000/svg"
                                        >
                                            <rect x="1" y="1" width="16" height="16" rx="3"
                                                stroke="#adb5bd" strokeWidth="1.5" fill="none" />
                                        </svg>
                                    )}
                                </button>
                            </div>

                            {/* Checkbox card — only shown when toggled on */}
                            {showReqInput && (
                                <div style={{
                                    background: '#fff',
                                    border: '1px solid #e9ecef',
                                    borderRadius: '18px',
                                    padding: '20px',
                                    boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                                    minHeight: '124px',
                                }}>
                                    <CheckboxGroupAll fields={reqInputFields} onChange={(k, v) => toggle(setReqInputFields, k, v, 'reqInput')} />
                                    <SectionError show={sectionErrors.reqInput} />
                                </div>
                            )}

                        </>
                    )}

                    {/* ════════════════════════════════════
                             EXTERNAL TAB — checked fields only
                            ════════════════════════════════════ */}
                    {activeTab === 'external' && (
                        <>
                            <SectionCard title="Job Details">
                                <CheckboxGroupCheckedToggle
                                    fields={extJobDetailsFields}
                                    visibleKeys={externalVisibleKeys.jobDetails}
                                    onChange={(k, v) => toggle(setExtJobDetailsFields, k, v)}
                                    lockDefaults
                                />
                            </SectionCard>

                            <GroupCard>
                                <SubLabel label="Raised By" />
                                <CheckboxGroupCheckedToggle
                                    fields={extRaisedByFields}
                                    visibleKeys={externalVisibleKeys.raisedBy}
                                    onChange={(k, v) => toggle(setExtRaisedByFields, k, v)}
                                    lockDefaults
                                />
                                {externalVisibleKeys.attachment.length > 0 && (
                                    <>
                                        <Divider />
                                        <SubLabel label="Attachment Documents" />
                                        <CheckboxGroupCheckedToggle
                                            fields={attachmentFields}
                                            visibleKeys={externalVisibleKeys.attachment}
                                            onChange={(k, v) => toggle(setAttachmentFields, k, v)}
                                            lockDefaults
                                        />
                                    </>
                                )}
                                <Divider />
                                <SubLabel label="Level of Approval" />

                                <CheckboxGroupCheckedToggle
                                    fields={extLevelApprovalFields}
                                    visibleKeys={externalVisibleKeys.levelApproval}
                                    onChange={(k, v) => toggle(setExtLevelApprovalFields, k, v)}
                                    lockDefaults
                                />
                                <div style={{ marginTop: '24px' }}>
                                    <SubLabel label="Recruiter Details (Internal)" />
                                </div>
                                <CheckboxGroupCheckedToggle
                                    fields={extRecruiterIntFields}
                                    visibleKeys={externalVisibleKeys.recruiterInt}
                                    onChange={(k, v) => toggle(setExtRecruiterIntFields, k, v)}
                                    lockDefaults
                                />
                                <div style={{ marginTop: '24px' }}>
                                    <SubLabel label="Recruiter Details (External)" />
                                </div>
                                <CheckboxGroupCheckedToggle
                                    fields={extRecruiterExtFields}
                                    visibleKeys={externalVisibleKeys.recruiterExt}
                                    onChange={(k, v) => toggle(setExtRecruiterExtFields, k, v)}
                                    lockDefaults
                                />
                            </GroupCard>

                            {/* Requisition Input Fields — show only if Internal had it ON */}
                            {showReqInput && externalVisibleKeys.reqInput.length > 0 && (
                                <>
                                    <div style={{
                                        background: '#fff',
                                        border: '1px solid #e9ecef',
                                        borderRadius: '18px',
                                        height: '80px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '0 20px',
                                        boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <img src={sectionIcon} alt="section" style={{ width: '18px', height: '18px' }} />
                                            <span style={{ fontSize: '15px', fontWeight: 700, color: '#00897b' }}>
                                                Requisition Input Fields
                                            </span>
                                        </div>
                                        {/* Clickable toggle — External has its own toggle */}
                                        <button
                                            onClick={() => setExtShowReqInput(prev => !prev)}
                                            title={extShowReqInput ? 'Hide fields' : 'Show fields'}
                                            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
                                        >
                                            {extShowReqInput ? (
                                                <img src={tablerCheckbox} alt="checked"
                                                    style={{ width: '22px', height: '22px', filter: 'invert(40%) sepia(80%) saturate(400%) hue-rotate(130deg) brightness(0.9)', transition: 'filter 0.2s' }}
                                                />
                                            ) : (
                                                <svg width="22" height="22" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <rect x="1" y="1" width="16" height="16" rx="3" stroke="#adb5bd" strokeWidth="1.5" fill="none" />
                                                </svg>
                                            )}
                                        </button>
                                    </div>

                                    {extShowReqInput && (
                                        <div style={{
                                            background: '#fff',
                                            border: '1px solid #e9ecef',
                                            borderRadius: '18px',
                                            padding: '20px',
                                            boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                                            minHeight: '80px',
                                        }}>
                                            <CheckboxGroupCheckedToggle
                                                fields={extReqInputFields}
                                                visibleKeys={externalVisibleKeys.reqInput}
                                                onChange={(k, v) => {
                                                    toggle(setExtReqInputFields, k, v);
                                                    // Clear error as soon as user clicks any option
                                                    setSectionErrors(prev => ({ ...prev, reqInput: false }));
                                                }}
                                                lockDefaults
                                            />
                                            <SectionError show={sectionErrors.reqInput} />
                                        </div>
                                    )}
                                </>
                            )}
                        </>
                    )}

                    {/* ── Bottom nav bar ────────────────────────────────────────────── */}
                    <div style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        padding: '14px 0', borderTop: '1px solid #e9ecef', marginTop: '4px',
                    }}>
                        <button
                            onClick={activeTab === 'external' ? () => setActiveTab('internal') : goBackToList}
                            style={btnStyle('outline')}
                        >
                            Back
                        </button>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button onClick={() => resetForm()} style={btnStyle('outline')}>Clear</button>
                            {activeTab === 'internal' && (
                                <button onClick={handleNext} style={btnStyle('primary')}>Next</button>
                            )}
                            {activeTab === 'external' && (
                                <button onClick={handleSubmit} style={btnStyle('primary')}>Submit</button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};


export default RequisitionForm;