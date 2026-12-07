import { useEffect, useState } from 'react'

interface Block {
  id: number
  block_name: string
  year_level: number
}

interface Student {
  id: number
  student_id: string
  first_name: string
  middle_name: string
  last_name: string
  email: string
  status: 'ACTIVE' | 'INACTIVE'
}

interface StudentFormData {
  first_name: string
  middle_name: string
  last_name: string
  email: string
  status: 'ACTIVE' | 'INACTIVE'
}

interface EditStudentModalProps {
  isOpen: boolean
  student: Student | null
  selectedBlock: Block | undefined
  isSaving: boolean
  error: string
  onClose: () => void
  onSubmit: (student: StudentFormData) => void
}

function EditStudentModal({
  isOpen,
  student,
  selectedBlock,
  isSaving,
  error,
  onClose,
  onSubmit,
}: EditStudentModalProps) {
  const [editedStudent, setEditedStudent] = useState<StudentFormData>({
    first_name: '',
    middle_name: '',
    last_name: '',
    email: '',
    status: 'ACTIVE',
  })

  const [fieldErrors, setFieldErrors] = useState<{
    first_name?: string
    last_name?: string
    email?: string
  }>({})

  useEffect(() => {
    if (isOpen && student) {
      setEditedStudent({
        first_name: student.first_name,
        middle_name: student.middle_name || '',
        last_name: student.last_name,
        email: student.email,
        status: student.status,
      })

      setFieldErrors({})
    }
  }, [isOpen, student])

  if (!isOpen || !student) return null

  const validateForm = () => {
    const errors: {
      first_name?: string
      last_name?: string
      email?: string
    } = {}

    if (!editedStudent.first_name.trim()) {
      errors.first_name = 'First name is required.'
    }

    if (!editedStudent.last_name.trim()) {
      errors.last_name = 'Last name is required.'
    }

    if (!editedStudent.email.trim()) {
      errors.email = 'Email address is required.'
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editedStudent.email)
    ) {
      errors.email = 'Please enter a valid email address.'
    }

    setFieldErrors(errors)

    return Object.keys(errors).length === 0
  }

  const handleSubmit = () => {
    if (!validateForm()) return

    onSubmit(editedStudent)
  }

  return (
    <div className="modal-overlay">
      <div className="add-student-modal">
        <div className="modal-header">
          <h2>Edit Student</h2>
          <button
            type="button"
            className="modal-close-button"
            onClick={onClose}
            disabled={isSaving}
          >
            ×
          </button>
        </div>

        <div className="modal-body">
          <h3 className="form-section-title">Student Information</h3>

          <div className="student-form-grid">
            <div className="form-group">
              <label>First Name *</label>
              <input
                type="text"
                className={fieldErrors.first_name ? 'input-error' : ''}
                value={editedStudent.first_name}
                onChange={(e) =>
                  setEditedStudent({
                    ...editedStudent,
                    first_name: e.target.value,
                  })
                }
              />
              {fieldErrors.first_name && (
                <p className="field-error">{fieldErrors.first_name}</p>
              )}
            </div>

            <div className="form-group">
              <label>Middle Name</label>
              <input
                type="text"
                value={editedStudent.middle_name}
                onChange={(e) =>
                  setEditedStudent({
                    ...editedStudent,
                    middle_name: e.target.value,
                  })
                }
              />
            </div>

            <div className="form-group">
              <label>Last Name *</label>
              <input
                type="text"
                className={fieldErrors.last_name ? 'input-error' : ''}
                value={editedStudent.last_name}
                onChange={(e) =>
                  setEditedStudent({
                    ...editedStudent,
                    last_name: e.target.value,
                  })
                }
              />
              {fieldErrors.last_name && (
                <p className="field-error">{fieldErrors.last_name}</p>
              )}
            </div>

            <div className="form-group">
              <label>Email Address *</label>
              <input
                type="email"
                className={fieldErrors.email ? 'input-error' : ''}
                value={editedStudent.email}
                onChange={(e) =>
                  setEditedStudent({
                    ...editedStudent,
                    email: e.target.value,
                  })
                }
              />
              {(fieldErrors.email ||
                (error.toLowerCase().includes('email') ? error : '')) && (
                <p className="field-error">
                  {fieldErrors.email || error}
                </p>
              )}
            </div>

            <div className="form-group">
              <label>Student ID</label>
              <input
                type="text"
                value={student.student_id}
                disabled
              />
            </div>

            <div className="form-group">
              <label>Status</label>
              <select
                value={editedStudent.status}
                onChange={(e) =>
                  setEditedStudent({
                    ...editedStudent,
                    status: e.target.value as 'ACTIVE' | 'INACTIVE',
                  })
                }
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>

            <div className="form-group full-width">
              <label>Assigned Block</label>
              <input
                type="text"
                value={selectedBlock?.block_name ?? ''}
                disabled
              />
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="modal-cancel-button"
            onClick={onClose}
            disabled={isSaving}
          >
            Cancel
          </button>

          <button
            type="button"
            className="save-student-button"
            onClick={handleSubmit}
            disabled={isSaving}
          >
            {isSaving ? 'Saving...' : 'Update Student'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default EditStudentModal