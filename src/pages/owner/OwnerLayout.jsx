import { Outlet } from 'react-router-dom'
import { useMotion } from '../../lib/motion.js'

export default function OwnerLayout() {
  useMotion()
  return (
    <div className="container">
      <div className="owner-shell">
        <Outlet />
      </div>
    </div>
  )
}
