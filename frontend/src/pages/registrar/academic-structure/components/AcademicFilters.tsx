interface AcademicYearTerm {
  id: number
  label: string
}

interface School {
  id: number
  name: string
  abbreviation: string
}

interface Program {
  id: number
  name: string
}

interface Block {
  id: number
  block_name: string
  year_level: number
}

interface AcademicFiltersProps {
  academicYearTerms: AcademicYearTerm[]
  schools: School[]
  programs: Program[]
  blocks: Block[]

  academicYearTerm: string
  school: string
  program: string
  block: string

  isLoadingTerms: boolean
  termsError: string
  isLoadingSchools: boolean
  schoolsError: string
  isLoadingPrograms: boolean
  programsError: string
  isLoadingBlocks: boolean
  blocksError: string

  onAcademicYearTermChange: (value: string) => void
  onSchoolChange: (value: string) => void
  onProgramChange: (value: string) => void
  onBlockChange: (value: string) => void

  onReset: () => void
  onView: () => void
}

function AcademicFilters({
  academicYearTerms,
  schools,
  programs,
  blocks,
  academicYearTerm,
  school,
  program,
  block,
  isLoadingTerms,
  termsError,
  isLoadingSchools,
  schoolsError,
  isLoadingPrograms,
  programsError,
  isLoadingBlocks,
  blocksError,
  onAcademicYearTermChange,
  onSchoolChange,
  onProgramChange,
  onBlockChange,
  onReset,
  onView,
}: AcademicFiltersProps) {
  return (
    <div className="academic-structure-container">
      <div className="filter-group">
        <label htmlFor="academic-year-term">
          Academic Year & Term
        </label>

        <select
          id="academic-year-term"
          value={academicYearTerm}
          onChange={(e) => onAcademicYearTermChange(e.target.value)}
          disabled={isLoadingTerms || !!termsError}
        >
          <option value="">
            {isLoadingTerms
              ? 'Loading academic years and terms...'
              : 'Select Academic Year & Term'}
          </option>

          {academicYearTerms.map((term) => (
            <option key={term.id} value={term.id}>
              {term.label}
            </option>
          ))}
        </select>

        {termsError && <p className="filter-error">{termsError}</p>}
      </div>

      <div className="filter-group">
        <label htmlFor="school">School</label>

        <select
          id="school"
          value={school}
          onChange={(e) => onSchoolChange(e.target.value)}
          disabled={!academicYearTerm || isLoadingSchools || !!schoolsError}
        >
          <option value="">
            {!academicYearTerm
              ? 'Select Academic Year & Term First'
              : isLoadingSchools
                ? 'Loading schools...'
                : 'Select School'}
          </option>

          {schools.map((schoolItem) => (
            <option key={schoolItem.id} value={schoolItem.id}>
              {schoolItem.name} ({schoolItem.abbreviation})
            </option>
          ))}
        </select>

        {schoolsError && <p className="filter-error">{schoolsError}</p>}
      </div>

      <div className="filter-row">
        <div className="filter-group">
          <label htmlFor="program">Program</label>

          <select
            id="program"
            value={program}
            onChange={(e) => onProgramChange(e.target.value)}
            disabled={!school || isLoadingPrograms || !!programsError}
          >
            <option value="">
              {!school
                ? 'Select a School First'
                : isLoadingPrograms
                  ? 'Loading programs...'
                  : 'Select Program'}
            </option>

            {programs.map((programItem) => (
              <option key={programItem.id} value={programItem.id}>
                {programItem.name}
              </option>
            ))}
          </select>

          {programsError && <p className="filter-error">{programsError}</p>}
        </div>

        <div className="filter-group">
          <label htmlFor="block">Block</label>

          <select
            id="block"
            value={block}
            onChange={(e) => onBlockChange(e.target.value)}
            disabled={!program || isLoadingBlocks || !!blocksError}
          >
            <option value="">
              {!program
                ? 'Select a Program first'
                : isLoadingBlocks
                  ? 'Loading blocks...'
                  : blocksError
                    ? 'Unable to load blocks'
                    : blocks.length === 0
                      ? 'No blocks available'
                      : 'Select Block'}
            </option>

            {blocks.map((blockItem) => (
              <option key={blockItem.id} value={blockItem.id}>
                {blockItem.block_name}
              </option>
            ))}
          </select>

          {blocksError && <p className="filter-error">{blocksError}</p>}
        </div>
      </div>

      <div className="filter-actions">
        <button
          type="button"
          className="reset-button"
          onClick={onReset}
        >
          Reset
        </button>

        <button
          type="button"
          className="view-button"
          onClick={onView}
        >
          View
        </button>
      </div>
    </div>
  )
}

export default AcademicFilters