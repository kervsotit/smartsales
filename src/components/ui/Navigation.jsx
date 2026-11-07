import { NavLink } from 'react-router-dom'
import './navigation.css'
export default function Navigation({ name, route }) {
  return (
    <NavLink
      className={({ isActive }) => `nav${isActive ? ' active' : ''}`}
      to={route}
      end={route === '/admin'}
    >
      <span>{name}</span>
    </NavLink>
  )
}
