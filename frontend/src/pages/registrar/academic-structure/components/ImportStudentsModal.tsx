import * as XLSX from 'xlsx'
import { apiFetch } from '../../../../services/api'
import { useState } from 'react'
import {
  Download,
  FileSpreadsheet,
  Upload,
  AlertCircle,
  CheckCircle,
} from 'lucide-react'

export interface ImportedStudent {
  first_name: string
  middle_name: string
  last_name: string
  email: string
  status: string
  row_number: number
  errors: string[]
  is_valid: boolean
}

interface ImportStudentsModalProps {
  isOpen: boolean
  isImporting: boolean
  error: string
  students: ImportedStudent[]
  onClose: () => void
  onFileSelect: (file: File) => void
  onValidationComplete: (students: ImportedStudent[]) => void
  onImport: () => void
}

function ImportStudentsModal({
  isOpen,
  isImporting,
  error,
  students,
  onImport,
  onClose,
  onFileSelect,
  onValidationComplete,
}: ImportStudentsModalProps) {

  const [hasValidated, setHasValidated] = useState(false)

  const [fileError, setFileError] = useState('')

  const MAX_IMPORT_RECORDS = 500

  const handleClose = () => {
    setHasValidated(false)
    onValidationComplete([])
    onClose()
  }

  if (!isOpen) return null

  const handleDownloadTemplate = () => {
    const workbook = XLSX.utils.book_new()

    const studentSheet = XLSX.utils.aoa_to_sheet([
      ['First Name', 'Middle Name', 'Last Name', 'Email', 'Status'],
    ])

    const instructionsSheet = XLSX.utils.aoa_to_sheet([
      ['Student Import Template Instructions'],
      ['First Name', 'Required'],
      ['Middle Name', 'Optional'],
      ['Last Name', 'Required'],
      ['Email', 'Required; must be a valid email address'],
      ['Status', 'Required; must be ACTIVE or INACTIVE'],
    ])

    XLSX.utils.book_append_sheet(workbook, studentSheet, 'Student Records')
    XLSX.utils.book_append_sheet(workbook, instructionsSheet, 'Instructions')

    XLSX.writeFile(workbook, 'student_import_template.xlsx')
  }
  
  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0]

    if (!file) return

    const allowedExtensions = ['.csv', '.xlsx']
    const fileExtension = file.name
      .substring(file.name.lastIndexOf('.'))
      .toLowerCase()

    if (!allowedExtensions.includes(fileExtension)) {
      setFileError('Unsupported file format. Please upload a CSV or Excel file.')
      setHasValidated(false)
      return
    }

    setFileError('')

    const reader = new FileReader()

    
reader.onload = async (event) => {
  try {
    const fileData = event.target?.result

    if (!fileData) return

  
if (fileExtension === '.xlsx') {
  // Validate that the uploaded XLSX file has a ZIP signature.
  const bytes = new Uint8Array(fileData as ArrayBuffer)

  const isValidXlsxSignature =
    bytes.length >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4B &&
    [0x03, 0x05, 0x07].includes(bytes[2]) &&
    [0x04, 0x06, 0x08].includes(bytes[3])

  if (!isValidXlsxSignature) {
    throw new Error('Invalid or corrupted Excel file.')
  }
}

const workbook = XLSX.read(fileData, { type: 'array' })

if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
  throw new Error('Invalid or corrupted Excel file.')
}

const firstSheet = workbook.Sheets[workbook.SheetNames[0]]

if (!firstSheet) {
  throw new Error('Unable to read the first worksheet.')
}

    const rawRows = XLSX.utils.sheet_to_json<Record<string, string>>(
      firstSheet,
      { defval: '' }
    )

    if (rawRows.length > MAX_IMPORT_RECORDS) {
      setFileError(
        `Your file contains ${rawRows.length} records. The maximum allowed is ${MAX_IMPORT_RECORDS} students per import.`
      )
      return
    }

    setFileError('')

    const rows = rawRows.map((row) => ({
      first_name: String(row['First Name'] ?? '').trim(),
      middle_name: String(row['Middle Name'] ?? '').trim(),
      last_name: String(row['Last Name'] ?? '').trim(),
      email: String(row['Email'] ?? '').trim(),
      status: String(row['Status'] ?? '').trim().toUpperCase(),
    }))

    console.log('Normalized student data:', rows)

    // Count duplicate emails within the uploaded file.
    const emailCounts = new Map<string, number>()

    rows.forEach((student) => {
      const email = student.email.toLowerCase()

      if (email) {
        emailCounts.set(email, (emailCounts.get(email) ?? 0) + 1)
      }
    })

    // Check existing student emails in Django.
    const emails = rows.map((student) => student.email)

    const response = await apiFetch(
      '/api/scheduling/students/check-emails/',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ emails }),
      }
    )

    if (!response.ok) {
      throw new Error('Unable to check existing student emails.')
    }

    const responseData = await response.json()

    const existingEmails = new Set(
      responseData.existing_emails.map((email: string) => email.toLowerCase())
    )

    // Validate each student.
    const validatedRows = rows.map((student, index) => {
      const errors: string[] = []

      if (!student.first_name) {
        errors.push('First name is required.')
      }

      if (!student.last_name) {
        errors.push('Last name is required.')
      }

      if (!student.email) {
        errors.push('Email is required.')
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student.email)) {
        errors.push('Invalid email address.')
      }

      if (
        student.email &&
        emailCounts.get(student.email.toLowerCase())! > 1
      ) {
        errors.push('Duplicate email in uploaded file.')
      }

      if (
        student.email &&
        existingEmails.has(student.email.toLowerCase())
      ) {
        errors.push('Email already exists in the database.')
      }

      if (!['ACTIVE', 'INACTIVE'].includes(student.status)) {
        errors.push('Status must be ACTIVE or INACTIVE.')
      }

      return {
        ...student,
        row_number: index + 2,
        errors,
        is_valid: errors.length === 0,
      }
    })

    console.log('Validated student data:', validatedRows)

    onValidationComplete(validatedRows)

    setHasValidated(true)

    validatedRows.forEach((student) => {
      console.log(`Excel Row ${student.row_number}:`)

      if (student.is_valid) {
        console.log('Valid student')
      } else {
        console.log('Validation errors:', student.errors)
      }
    })

    console.log('Imported student data:', rows)

    onFileSelect(file)

  
  } catch (error) {
    console.error('Unable to read or validate the uploaded file:', error)
    setFileError('Unable to read the uploaded file. Please check the file and try again.')
    setHasValidated(false)
  }

}
    reader.readAsArrayBuffer(file)
  }

  return (
    <div className="modal-overlay">
      <div className="add-student-modal import-students-modal">
        <div className="modal-header">
          <h2>Import Students</h2>

          <button
            type="button"
            className="modal-close-button"
            onClick={handleClose}
            disabled={isImporting}
          >
            ×
          </button>
        </div>

        <div className="modal-body">
          {!hasValidated ? (
            <div className="student-upload-section">
              <h3 className="form-section-title">Upload Student File</h3>
              <p className="upload-intro">
                Import student records using our Excel template or your own
                completed CSV file.
              </p>

              {/* Download Template */}
              <div className="upload-step">
                <div className="upload-step-heading">
                  <span className="upload-step-number">1</span>
                  <div>
                    <h4>Prepare your file</h4>
                    <p>Start with our preformatted student import template.</p>
                  </div>
                </div>

                <div className="template-download-card">
                  <div className="template-file-icon">
                    <FileSpreadsheet size={24} />
                  </div>

                  <div className="template-file-info">
                    <strong>Student Import Template</strong>
                    <span>Excel workbook · Includes instructions</span>
                  </div>

                  <button
                    type="button"
                    className="secondary-button"
                    onClick={handleDownloadTemplate}
                    disabled={isImporting}
                  >
                    <Download size={16} />
                    Download
                  </button>
                </div>
              </div>

              {/* Upload File */}
              <div className="upload-step">
                <div className="upload-step-heading">
                  <span className="upload-step-number">2</span>
                  <div>
                    <h4>Upload your completed file</h4>
                    <p>Select the file containing your student records.</p>
                  </div>
                </div>

                <div className="student-file-upload">
                  <Upload size={28} />
                  <strong>Choose a file to upload</strong>
                  <span>Supported formats: Excel (.xlsx) and CSV (.csv)</span>

                  <input
                    type="file"
                    accept=".xlsx,.csv"
                    onChange={handleFileChange}
                    disabled={isImporting}
                  />

                  <span className="upload-limit">
                    Maximum of 500 student records per import
                  </span>
                </div>
              </div>

              {fileError && (
                <p className="field-error">{fileError}</p>
              )}

              {error && (
                <p className="field-error">{error}</p>
              )}
            </div>
          ) : (
            <>
              <h3 className="form-section-title">Import Preview</h3>

              <p className="import-preview-description">
                Review the uploaded student records and check for any validation issues before importing.
              </p>

              <div className="import-preview-summary">
                <div className="summary-card total">
                  <span>Total Records</span>
                  <strong>{students.length}</strong>
                </div>

                <div className="summary-card valid">
                  <span>Valid Records</span>
                  <strong>
                    {students.filter((student) => student.is_valid).length}
                  </strong>
                </div>

                <div className="summary-card invalid">
                  <span>Invalid Records</span>
                  <strong>
                    {students.filter((student) => !student.is_valid).length}
                  </strong>
                </div>
              </div>

              {students.some((student) => !student.is_valid) && (
                <div className="import-validation-warning">
                  <div className="import-warning">
                    <div className="import-warning-heading">
                      <AlertCircle size={18} />
                      <strong>Import unavailable</strong>
                    </div>

                    <p>
                      Some records contain errors. Please correct the highlighted entries
                      in your spreadsheet and upload the updated file to continue.
                    </p>
                  </div>
                </div>
              )}

              {students.length > 0 && students.every((student) => student.is_valid) && (
                <div className="import-validation-success">
                  <div className="import-success">
                    <div className="import-success-heading">
                      <CheckCircle size={18} />
                      <strong>All records validated</strong>
                    </div>

                    <p>
                      All student records passed validation. You're ready to proceed
                      with the import.
                    </p>
                  </div>
                </div>
              )}

              <div className="import-preview-table-wrapper">
                <table className="import-preview-table">
                  <thead>
                    <tr>
                      <th>Row</th>
                      <th>First Name</th>
                      <th>Middle Name</th>
                      <th>Last Name</th>
                      <th>Email</th>
                      <th>Status</th>
                      <th>Validation</th>
                    </tr>
                  </thead>

                  <tbody>
                    {students.map((student) => (
                      <tr
                        key={student.row_number}
                        className={student.is_valid ? 'valid-row' : 'invalid-row'}
                      >
                        <td>{student.row_number}</td>
                        <td>{student.first_name || '—'}</td>
                        <td>{student.middle_name || '—'}</td>
                        <td>{student.last_name || '—'}</td>
                        <td>{student.email || '—'}</td>
                        <td>{student.status || '—'}</td>
                        <td>
                          {student.is_valid ? (
                            <span className="import-valid">
                              ✓ Valid
                            </span>
                          ) : (
                            <div className="import-invalid">
                              <span>⚠ Invalid</span>
                              <ul>
                                {student.errors.map((message, index) => (
                                  <li key={index}>{message}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="modal-cancel-button"
            onClick={handleClose}
            disabled={isImporting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="save-student-button"
            disabled={
              isImporting ||
              students.length === 0 ||
              students.some((student) => !student.is_valid)
            }
            onClick={onImport}
          >
            {isImporting ? 'Importing...' : 'Import Students'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ImportStudentsModal