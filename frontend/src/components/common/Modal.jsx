import { useEffect, useRef } from 'react'

export default function Modal({ title, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => { ref.current.showModal() }, [])
  return (
    <dialog ref={ref} className="modal" onClose={onClose}>
      <h2>{title}</h2>
      {children}
    </dialog>
  )
}
