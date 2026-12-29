import { useEffect, useRef } from 'react'
import { resetDemoData } from '../lib/store.js'

export function Loading({ label }) {
  return (
    <p role="status" className="muted" style={{ padding: '24px 0' }}>
      {label}
    </p>
  )
}

export function EmptyState({ title, children, actions, as: H = 'h2' }) {
  return (
    <div className="state">
      <H>{title}</H>
      {children ? <p>{children}</p> : null}
      {actions ? <div className="actions">{actions}</div> : null}
    </div>
  )
}

export function ErrorState({ what, onRetry }) {
  return (
    <div className="state error" role="alert">
      <h2>{what} tidak bisa dimuat</h2>
      <p>
        Data yang tersimpan di browser ini tidak terbaca, kemungkinan rusak atau diubah dari luar aplikasi. Coba muat
        ulang dulu. Kalau tetap gagal, reset data demo untuk kembali ke listing contoh (booking dan ulasan yang Anda buat
        akan terhapus).
      </p>
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          Muat ulang
        </button>
        <button type="button" className="btn btn-secondary" onClick={resetDemoData}>
          Reset data demo
        </button>
      </div>
    </div>
  )
}

/** Native <dialog>: Escape closes it and focus returns to the trigger automatically. */
export function ConfirmDialog({ open, title, body, confirmLabel, onConfirm, onCancel }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} className="confirm" onClose={onCancel} aria-labelledby="confirm-title">
      <h2 id="confirm-title">{title}</h2>
      <p>{body}</p>
      <div className="actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel} autoFocus>
          Batal
        </button>
        <button type="button" className="btn btn-danger" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  )
}
