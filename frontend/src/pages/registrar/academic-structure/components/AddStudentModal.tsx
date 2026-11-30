import { useEffect, useState } from 'react'

interface Block {
  id: number
  block_name: string
  year_level: number
}

interface StudentFormData {
  first_name: string
  middle_name: string
  last_name: string
  email: string
  status: 'ACTIVE' | 'INACTIVE'
}

interface AddStudentModalProps {
  isOpen: boolean
  selectedBlock: Block | undefined
  isSaving: boolean
  error: string
  onClose: () => void
  onSubmit: (student: StudentFormData) => void
}

function AddStudentModal({
  isOpen,
  selectedBlock,
  isSaving,
  error,
  onClose,
  onSubmit,
}: AddStudentModalProps) {
  const [newStudent, setNewStudent] = useState<StudentFormData>({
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
    if (isOpen) {
      setNewStudent({
        first_name: '',
        middle_name: '',
        last_name: '',
        email: '',
        status: 'ACTIVE',
      })
    }
  }, [isOpen])

  if (!isOpen) return null

  const validateForm = () => {
    const errors: {
      first_name?: string
      last_name?: string
      email?: string
    } = {}

    if (!newStudent.first_name.trim()) {
      errors.first_name = 'First name is required.'
    }

    if (!newStudent.last_name.trim()) {
      errors.last_name = 'Last name is required.'
    }

    if (!newStudent.email.trim()) {
      errors.email = 'Email address is required.'
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newStudent.email)
    ) {
      errors.email = 'Please enter a valid email address.'
    }

    setFieldErrors(errors)

    return Object.keys(errors).length === 0
  }

  const handleSubmit = () => {
    if (!validateForm()) {
      return
    }

    onSubmit(newStudent)
  }

  return (
    <div className="modal-overlay">
        <div className="add-student-modal">
        <div className="modal-header">
            <h2>Add Student</h2>
            <button
            type="button"
            className="modal-close-button"
            onClick={onClose}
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
                value={newStudent.first_name}
                onChange={(e) =>
                    setNewStudent({
                    ...newStudent,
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
                value={newStudent.middle_name}
                onChange={(e) =>
                    setNewStudent({
                    ...newStudent,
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
                value={newStudent.last_name}
                onChange={(e) =>
                    setNewStudent({
                    ...newStudent,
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
                placeholder="jcdelacruz@student.apc.edu.ph"
                className={fieldErrors.email ? 'input-error' : ''}
                value={newStudent.email}
                onChange={(e) =>
                    setNewStudent({
                    ...newStudent,
                    email: e.target.value,
                    })
                }
                />
                {fieldErrors.email && (
                  <p className="field-error">{fieldErrors.email}</p>
                )}
            </div>

            <div className="form-group">
                <label>Student ID</label>
                <input
                type="text"
                value="Generated automatically"
                disabled
                />
            </div>

            <div className="form-group">
                <label>Status</label>
                <select
                value={newStudent.status}
                onChange={(e) =>
                    setNewStudent({
                    ...newStudent,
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

            {error && (
            <p className="student-form-error">{error}</p>
            )}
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
            {isSaving ? 'Saving...' : 'Save Student'}
            </button>
        </div>
        </div>
    </div>
 )
}

export default AddStudentModal
