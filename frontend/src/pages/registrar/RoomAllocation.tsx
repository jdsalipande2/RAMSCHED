import { DoorOpen } from 'lucide-react'
import PageHeader from '../../components/PageHeader'
import './RoomAllocation.css'

function RoomAllocation() {
  return (
    <div className="room-allocation-page">
      <PageHeader
        title="Room Allocation"
        icon={DoorOpen}
      />
    </div>
  )
}

export default RoomAllocation
