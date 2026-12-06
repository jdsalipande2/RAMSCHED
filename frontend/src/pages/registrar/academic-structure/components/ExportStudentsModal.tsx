import { useState } from 'react'
import { FileSpreadsheet, FileText, Download, X } from 'lucide-react'
import * as XLSX from 'xlsx'

interface Student {
  id: number
  student_id: string
  first_name: string
  middle_name: string
  last_name: string
  email: string
  status: 'ACTIVE' | 'INACTIVE'
}

interface ExportStudentsModalProps {
  isOpen: boolean
  blockName: string
  programName: string
  schoolName: string
  schoolAbbreviation: string
  academicYearTermLabel: string
  students: Student[]
  onClose: () => void
}

function ExportStudentsModal({
  isOpen,
  blockName,
  programName,
  schoolName,
  schoolAbbreviation,
  academicYearTermLabel,
  students,
  onClose,
}: ExportStudentsModalProps) {

  const [exportFormat, setExportFormat] = useState<'xlsx' | 'csv'>('xlsx')

  
  const handleExport = () => {
    if (students.length === 0) return

    const workbook = XLSX.utils.book_new()

    const studentRecords = students.map((student) => ({
        'Student ID': student.student_id,
        'First Name': student.first_name,
        'Middle Name': student.middle_name || '',
        'Last Name': student.last_name,
        Email: student.email,
        Status: student.status,
    }))

    const worksheetData = [
        ['STUDENT RECORDS'],
        [],
        ['Block:', blockName],
        ['Program:', programName],
        ['School:', schoolName],
        ['School Abbreviation:', schoolAbbreviation],
        ['Academic Year & Term:', academicYearTermLabel],
        [],
        Object.keys(studentRecords[0]),
        ...studentRecords.map((student) => Object.values(student)),
    ]

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData)

    // Set column widths.
    worksheet['!cols'] = [
        { wch: 18 },
        { wch: 18 },
        { wch: 18 },
        { wch: 18 },
        { wch: 32 },
        { wch: 14 },
    ]

    XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        'Student Records'
    )

    const fileName = `Student_Records_${blockName}`

    if (exportFormat === 'xlsx') {
        XLSX.writeFile(workbook, `${fileName}.xlsx`)
    } else {
        XLSX.writeFile(workbook, `${fileName}.csv`, {
        bookType: 'csv',
        })
    }
    }

  if (!isOpen) return null

  return (
    <div className="modal-overlay">
        <div className="export-modal-container">
        <div className="modal-header">
            <h2>Export Student Records</h2>

            <button
                type="button"
                className="modal-close-button"
                onClick={onClose}
            >
                ×
            </button>
        </div>

        <div className="export-modal-body">
            <h3>Select Export Format</h3>

            <div className="export-format-options">
            <button
                type="button"
                className={`export-format-card ${
                exportFormat === 'xlsx' ? 'selected' : ''
                }`}
                onClick={() => setExportFormat('xlsx')}
            >
                <FileSpreadsheet size={28} />
                <strong>Excel Workbook</strong>
                <span>.xlsx format</span>
            </button>

            <button
                type="button"
                className={`export-format-card ${
                exportFormat === 'csv' ? 'selected' : ''
                }`}
                onClick={() => setExportFormat('csv')}
            >
                <FileText size={28} />
                <strong>CSV File</strong>
                <span>.csv format</span>
            </button>
            </div>

            <div className="export-summary">
            <strong>Export Summary</strong>
            <p>Block: {blockName}</p>
            <p>Total Students: {students.length}</p>
            <p>Format: {exportFormat.toUpperCase()}</p>
            </div>
        </div>

        <div className="modal-footer">
            <button
                type="button"
                className="modal-cancel-button"
                onClick={onClose}
            >
                Cancel
            </button>

            <button
                type="button"
                className="save-student-button"
                disabled={students.length === 0}
                onClick={handleExport}
            >
                Export Students
            </button>
        </div>
        </div>
    </div>
    )
}

export default ExportStudentsModal