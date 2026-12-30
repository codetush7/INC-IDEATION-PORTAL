export default function Button({ variant, className = '', type = 'button', ...props }) {
  return <button type={type} className={`btn ${variant || ''} ${className}`} {...props} />
}
