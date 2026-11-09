import { CalendarDays } from 'lucide-react'
import PageHeader from '../../components/PageHeader'
import './Schedules.css'

function Schedules() {
  return (
    <div className="schedules-page">
      <PageHeader
        title="Schedules"
        icon={CalendarDays}
      />
    </div>
  )
}

export default Schedules
