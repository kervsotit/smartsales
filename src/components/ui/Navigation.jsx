import { Link } from 'react-router-dom'
import './navigation.css'
export default function Navigation({name, route}) {
  return (
    <div className='nav-btn'>
      <Link className='nav active' to={route}> <span>{name}</span></Link>
    </div>
  )
}
