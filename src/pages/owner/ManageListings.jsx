import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ConfirmDialog, EmptyState, ErrorState } from '../../components/States.jsx'
import { img, rupiah, usePageTitle } from '../../lib/format.js'
import { deleteListing, fetchListings, resetDemoData, useData } from '../../lib/store.js'

export default function ManageListings() {
  usePageTitle('Listing saya')
  const listings = useData(fetchListings)
  const [deleteId, setDeleteId] = useState(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const target = listings.data?.find((l) => l.id === deleteId)

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="type-48">Listing saya.</h1>
          <p className="muted type-15">Mode demo tanpa login: semua listing di browser ini dianggap milik Anda.</p>
        </div>
        <Link to="/pemilik/listing/baru" className="btn btn-primary">
          Tambah listing
        </Link>
      </div>

      {listings.status === 'loading' && <p role="status" className="muted">Memuat listing…</p>}
      {listings.status === 'error' && <ErrorState what="Listing" onRetry={listings.reload} />}
      {listings.status === 'success' && listings.data.length === 0 && (
        <EmptyState
          title="Anda belum punya listing"
          actions={
            <Link to="/pemilik/listing/baru" className="btn btn-primary">
              Pasang listing pertama
            </Link>
          }
        >
          Listing yang Anda pasang langsung tampil di daftar kost.
        </EmptyState>
      )}
      {listings.status === 'success' && listings.data.length > 0 && (
        <div className="table-wrap">
          <table className="data stack">
            <thead>
              <tr>
                <th scope="col">
                  <span className="visually-hidden">Foto</span>
                </th>
                <th scope="col">Kost</th>
                <th scope="col">Kamar kosong</th>
                <th scope="col">Harga/bulan</th>
                <th scope="col">
                  <span className="visually-hidden">Aksi</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {listings.data.map((l) => (
                <tr key={l.id}>
                  <td>
                    {l.photos[0] ? (
                      <img className="thumb" src={img(l.photos[0].src, 160)} alt="" width="64" height="48" />
                    ) : (
                      <div className="thumb" aria-hidden="true" />
                    )}
                  </td>
                  <td data-label="Kost">
                    <div style={{ fontWeight: 500 }}>{l.name}</div>
                    <div className="muted t-caption">
                      {l.type} · {l.area}, {l.city}
                    </div>
                  </td>
                  <td data-label="Kamar kosong">
                    <span style={{ color: l.availableRooms ? 'var(--evergreen)' : 'var(--graphite)', fontWeight: 500 }}>
                      {l.availableRooms}
                    </span>{' '}
                    / {l.totalRooms}
                  </td>
                  <td data-label="Harga/bulan">{rupiah(l.price)}</td>
                  <td>
                    <div className="row-actions">
                      <Link className="btn btn-ghost btn-sm" to={`/kost?id=${l.id}`}>
                        Lihat
                      </Link>
                      <Link className="btn btn-secondary btn-sm" to={`/pemilik/listing/${l.id}/edit`}>
                        Edit
                      </Link>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteId(l.id)}>
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="section-tight" style={{ borderTop: '1px solid var(--line)', paddingTop: 24 }}>
        <p className="note" style={{ marginBottom: 10 }}>
          Mau mengulang demo dari awal? Reset mengembalikan 8 listing contoh dan menghapus perubahan Anda di browser ini.
        </p>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmReset(true)}>
          Reset data demo
        </button>
      </div>

      <ConfirmDialog
        open={!!target}
        title={target ? `Hapus ${target.name}?` : ''}
        body="Listing ini akan hilang dari daftar kost."
        confirmLabel="Hapus listing"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          deleteListing(deleteId)
          setDeleteId(null)
        }}
      />
      <ConfirmDialog
        open={confirmReset}
        title="Reset data demo?"
        body="Semua listing kembali ke contoh awal. Perubahan yang Anda buat di browser ini terhapus."
        confirmLabel="Reset"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetDemoData()
          setConfirmReset(false)
        }}
      />
    </>
  )
}
