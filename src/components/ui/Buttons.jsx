import React from 'react'

export default function Buttons({ text, color, className }) {
  return (
    <button style={{ backgroundColor: color }} className={className}>
      {text}
      </button>
  )
}


