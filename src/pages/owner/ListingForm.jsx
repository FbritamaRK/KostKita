import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { EmptyState, ErrorState, Loading } from '../../components/States.jsx'
import { CITIES, FACILITIES, PHOTOS, ROOM_TYPES } from '../../data/seed.js'
import { img, usePageTitle } from '../../lib/format.js'
import { fetchListing, saveListing, useData } from '../../lib/store.js'

const PHOTO_POOL = Object.entries(PHOTOS).map(([key, val]) => ({ key, ...val }))

const EMPTY_FORM = {
  name: '',
  city: CITIES[0],
  area: '',
  address: '',
  type: 'Campur',
  price: '',
  totalRooms: '',
  availableRooms: '',
  description: '',
  rules: '',
  facilities: ['WiFi', 'Kasur', 'Lemari'],
  photos: [PHOTOS.bedLinen, PHOTOS.bathWhite],
  videoUrl: '',
}

export default function ListingForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  usePageTitle(isEdit ? 'Edit listing kost' : 'Tambah listing kost')

  const existing = useData(() => (isEdit ? fetchListing(id) : Promise.resolve(null)), [id, isEdit])

  if (isEdit && existing.status === 'loading') {
    return <Loading label="Memuat data listing…" />
  }
  if (isEdit && existing.status === 'error') {
    return <ErrorState what="Data listing" onRetry={existing.reload} />
  }
  if (isEdit && !existing.data) {
    return (
      <EmptyState
        as="h1"
        title="Listing tidak ditemukan"
        actions={
          <Link to="/pemilik/listing" className="btn btn-primary">
            Kembali ke daftar listing
          </Link>
        }
      >
        Listing ini mungkin sudah dihapus dari browser Anda.
      </EmptyState>
    )
  }

  return <ListingFormBody key={`${id || 'new'}-${existing.data?.updatedAt || existing.data?.id || ''}`} initial={existing.data} isEdit={isEdit} />
}

function ListingFormBody({ initial, isEdit }) {
  const navigate = useNavigate()
  const [form, setForm] = useState(() =>
    initial
      ? {
          name: initial.name,
          ownerPhone: initial.ownerPhone || '',
          city: initial.city,
          area: initial.area,
          address: initial.address,
          type: initial.type,
          price: String(initial.price),
          totalRooms: String(initial.totalRooms),
          availableRooms: String(initial.availableRooms),
          description: initial.description,
          rules: initial.rules || '',
          facilities: initial.facilities || [],
          photos: initial.photos || [],
          videoUrl: initial.videoUrl || '',
        }
      : { ...EMPTY_FORM, ownerPhone: '' },
  )
  const [customUrl, setCustomUrl] = useState('')
  const [customAlt, setCustomAlt] = useState('')
  const [urlError, setUrlError] = useState('')
  const [errors, setErrors] = useState({})

  const setField = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))

  const toggleFacility = (fac) => {
    setForm((prev) => ({
      ...prev,
      facilities: prev.facilities.includes(fac)
        ? prev.facilities.filter((f) => f !== fac)
        : [...prev.facilities, fac],
    }))
  }

  const togglePhoto = (photo) => {
    setForm((prev) => {
      const exists = prev.photos.some((p) => p.src === photo.src)
      return {
        ...prev,
        photos: exists ? prev.photos.filter((p) => p.src !== photo.src) : [...prev.photos, { src: photo.src, alt: photo.alt }],
      }
    })
  }

  const addCustomPhoto = () => {
    const trimmed = customUrl.trim()
    if (!trimmed) {
      setUrlError('Masukkan URL gambar terlebih dahulu.')
      return
    }
    try {
      const parsed = new URL(trimmed)
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        setUrlError('Gunakan URL dengan awalan https:// atau http://.')
        return
      }
    } catch {
      setUrlError('Format URL gambar tidak valid.')
      return
    }
    if (form.photos.some((p) => p.src === trimmed)) {
      setUrlError('Foto ini sudah masuk dalam daftar.')
      return
    }
    setForm((prev) => ({
      ...prev,
      photos: [...prev.photos, { src: trimmed, alt: customAlt.trim() || `Foto ${prev.name || 'kost'}` }],
    }))
    setCustomUrl('')
    setCustomAlt('')
    setUrlError('')
  }

  const validate = () => {
    const err = {}
    if (!/^(\+62|62|0)8\d{7,12}$/.test((form.ownerPhone || '').replace(/[\s-]/g, ''))) err.ownerPhone = 'Isi nomor pemilik, contoh: 0812xxxxxxx.'
    if (form.name.trim().length < 3) err.name = 'Nama kost minimal 3 karakter.'
    if (!form.area.trim()) err.area = 'Tulis area atau kecamatan kost.'
    if (!form.address.trim()) err.address = 'Tulis alamat kost.'
    const priceNum = Number(form.price)
    if (!form.price || Number.isNaN(priceNum) || priceNum < 100000) {
      err.price = 'Masukkan harga sewa bulanan minimal Rp100.000.'
    }
    const totalNum = Number(form.totalRooms)
    if (!form.totalRooms || !Number.isInteger(totalNum) || totalNum < 1) {
      err.totalRooms = 'Jumlah total kamar minimal 1.'
    }
    const availNum = Number(form.availableRooms)
    if (form.availableRooms === '' || !Number.isInteger(availNum) || availNum < 0) {
      err.availableRooms = 'Jumlah kamar kosong tidak boleh negatif.'
    } else if (Number.isInteger(totalNum) && availNum > totalNum) {
      err.availableRooms = 'Kamar kosong tidak boleh melebihi total kamar.'
    }
    if (form.description.trim().length < 20) {
      err.description = 'Tulis deskripsi singkat kost minimal 20 karakter.'
    }
    if (form.photos.length === 0) {
      err.photos = 'Pilih minimal 1 foto agar pencari dapat melihat kondisi kost.'
    }
    if (form.videoUrl.trim()) {
      try {
        const parsed = new URL(form.videoUrl.trim())
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          err.videoUrl = 'URL video harus diawali https:// atau http://.'
        }
      } catch {
        err.videoUrl = 'Format URL video tidak valid.'
      }
    }
    return err
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const err = validate()
    setErrors(err)
    const keys = Object.keys(err)
    if (keys.length > 0) {
      document.getElementById(`lf-${keys[0]}`)?.focus()
      return
    }
    const savedId = saveListing({
      ownerPhone: form.ownerPhone.trim(),
      id: initial?.id,
      createdAt: initial?.createdAt,
      name: form.name.trim(),
      city: form.city,
      area: form.area.trim(),
      address: form.address.trim(),
      type: form.type,
      price: Number(form.price),
      totalRooms: Number(form.totalRooms),
      availableRooms: Number(form.availableRooms),
      description: form.description.trim(),
      rules: form.rules.trim(),
      facilities: form.facilities,
      photos: form.photos,
      videoUrl: form.videoUrl.trim(),
    })
    navigate(`/kost/${savedId}`)
  }

  const customPhotos = form.photos.filter((p) => !PHOTO_POOL.some((pool) => pool.src === p.src))

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="t-heading">{isEdit ? `Edit ${initial.name}` : 'Pasang listing kost'}</h1>
          <p className="muted t-body">
            Setelah disimpan, listing langsung muncul di pencarian dan siap menerima permintaan booking.
          </p>
        </div>
        <Link to="/pemilik/listing" className="btn btn-ghost">
          Kembali ke listing
        </Link>
      </div>

      {Object.keys(errors).length > 0 && (
        <div className="error-summary" role="alert">
          Periksa kembali {Object.keys(errors).length} kolom yang ditandai di bawah sebelum menyimpan.
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <section className="form-section" aria-labelledby="sec-identitas">
          <h2 id="sec-identitas">Identitas dan lokasi</h2>
          <div className="form-grid">
            <div className="field span-2">
              <label htmlFor="lf-phone">Nomor WhatsApp pemilik</label>
              <input
                id="lf-phone"
                className="input"
                type="tel"
                value={form.ownerPhone || ''}
                onChange={setField('ownerPhone')}
                aria-invalid={!!errors.ownerPhone || undefined}
                aria-describedby={errors.ownerPhone ? 'err-phone' : undefined}
              />
              {errors.ownerPhone && (
                <p id="err-phone" className="field-error">
                  {errors.ownerPhone}
                </p>
              )}
            </div>
            <div className="field span-2">
              <label htmlFor="lf-name">Nama kost</label>
              <input
                id="lf-name"
                className="input"
                placeholder="Contoh: Kost Taman Sari"
                value={form.name}
                onChange={setField('name')}
                aria-invalid={!!errors.name || undefined}
                aria-describedby={errors.name ? 'err-name' : undefined}
              />
              {errors.name && (
                <p id="err-name" className="field-error">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="lf-city">Kota</label>
              <select id="lf-city" className="select" value={form.city} onChange={setField('city')}>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="lf-area">Area atau kecamatan</label>
              <input
                id="lf-area"
                className="input"
                placeholder="Contoh: Tembalang, Coblong, Tebet"
                value={form.area}
                onChange={setField('area')}
                aria-invalid={!!errors.area || undefined}
                aria-describedby={errors.area ? 'err-area' : undefined}
              />
              {errors.area && (
                <p id="err-area" className="field-error">
                  {errors.area}
                </p>
              )}
            </div>

            <div className="field span-2">
              <label htmlFor="lf-address">Alamat lengkap</label>
              <input
                id="lf-address"
                className="input"
                placeholder="Nama jalan, nomor bangunan, atau patokan terdekat"
                value={form.address}
                onChange={setField('address')}
                aria-invalid={!!errors.address || undefined}
                aria-describedby={errors.address ? 'err-address' : undefined}
              />
              {errors.address && (
                <p id="err-address" className="field-error">
                  {errors.address}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="form-section" aria-labelledby="sec-kamar">
          <h2 id="sec-kamar">Tipe kamar, kuota, dan harga</h2>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="lf-type">Tipe penghuni</label>
              <select id="lf-type" className="select" value={form.type} onChange={setField('type')}>
                {ROOM_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="lf-price">Harga sewa per bulan (Rp)</label>
              <input
                id="lf-price"
                className="input"
                type="number"
                inputMode="numeric"
                min="100000"
                step="50000"
                placeholder="1500000"
                value={form.price}
                onChange={setField('price')}
                aria-invalid={!!errors.price || undefined}
                aria-describedby={errors.price ? 'err-price' : undefined}
              />
              {errors.price && (
                <p id="err-price" className="field-error">
                  {errors.price}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="lf-totalRooms">Total kamar</label>
              <input
                id="lf-totalRooms"
                className="input"
                type="number"
                inputMode="numeric"
                min="1"
                placeholder="12"
                value={form.totalRooms}
                onChange={setField('totalRooms')}
                aria-invalid={!!errors.totalRooms || undefined}
                aria-describedby={errors.totalRooms ? 'err-totalRooms' : undefined}
              />
              {errors.totalRooms && (
                <p id="err-totalRooms" className="field-error">
                  {errors.totalRooms}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="lf-availableRooms">Kamar kosong saat ini</label>
              <input
                id="lf-availableRooms"
                className="input"
                type="number"
                inputMode="numeric"
                min="0"
                placeholder="3"
                value={form.availableRooms}
                onChange={setField('availableRooms')}
                aria-invalid={!!errors.availableRooms || undefined}
                aria-describedby={errors.availableRooms ? 'err-availableRooms' : undefined}
              />
              {errors.availableRooms && (
                <p id="err-availableRooms" className="field-error">
                  {errors.availableRooms}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="form-section" aria-labelledby="sec-detail">
          <h2 id="sec-detail">Deskripsi, fasilitas, dan aturan</h2>
          <div className="form-grid">
            <div className="field span-2">
              <label htmlFor="lf-description">Deskripsi kost</label>
              <textarea
                id="lf-description"
                className="textarea"
                placeholder="Jelaskan kondisi kamar, pencahayaan, jarak ke kampus atau stasiun, dan suasana lingkungan."
                value={form.description}
                onChange={setField('description')}
                aria-invalid={!!errors.description || undefined}
                aria-describedby={errors.description ? 'err-description' : undefined}
              />
              {errors.description && (
                <p id="err-description" className="field-error">
                  {errors.description}
                </p>
              )}
            </div>

            <fieldset className="field span-2" style={{ border: 0, padding: 0, margin: 0 }}>
              <legend className="field-label" style={{ marginBottom: 6 }}>
                Fasilitas tersedia
              </legend>
              <div className="check-grid">
                {FACILITIES.map((fac) => (
                  <label key={fac} className="check">
                    <input
                      type="checkbox"
                      checked={form.facilities.includes(fac)}
                      onChange={() => toggleFacility(fac)}
                    />
                    {fac}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="field span-2">
              <label htmlFor="lf-rules">Aturan kost (opsional)</label>
              <textarea
                id="lf-rules"
                className="textarea"
                style={{ minHeight: 84 }}
                placeholder="Contoh: jam bertamu, ketentuan parkir, atau aturan kebersihan bersama"
                value={form.rules}
                onChange={setField('rules')}
              />
            </div>
          </div>
        </section>

        <section className="form-section" aria-labelledby="sec-media">
          <h2 id="sec-media">Foto dan video tur</h2>
          <p className="field-hint" style={{ marginBottom: 14 }}>
            Foto nomor 1 menjadi sampul di halaman pencarian. Centang foto dari galeri contoh di bawah, atau tempel URL foto milik Anda.
          </p>

          {errors.photos && (
            <p id="err-photos" className="field-error" style={{ marginBottom: 12 }}>
              {errors.photos}
            </p>
          )}

          <div
            id="lf-photos"
            tabIndex={-1}
            className="photo-picker"
            role="group"
            aria-label="Pilihan foto kost"
            aria-describedby={errors.photos ? 'err-photos' : undefined}
          >
            {PHOTO_POOL.map((photo) => {
              const idx = form.photos.findIndex((p) => p.src === photo.src)
              const checked = idx !== -1
              return (
                <label key={photo.key}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => togglePhoto(photo)}
                    aria-label={photo.alt}
                  />
                  <img src={img(photo.src, 300)} alt={photo.alt} width="300" height="225" loading="lazy" />
                  {checked && <span className="order">{idx + 1}</span>}
                </label>
              )
            })}
            {customPhotos.map((photo) => {
              const idx = form.photos.findIndex((p) => p.src === photo.src)
              return (
                <label key={photo.src}>
                  <input
                    type="checkbox"
                    checked
                    onChange={() => togglePhoto(photo)}
                    aria-label={photo.alt}
                  />
                  <img src={photo.src} alt={photo.alt} width="300" height="225" loading="lazy" />
                  <span className="order">{idx + 1}</span>
                </label>
              )
            })}
          </div>

          <div className="form-grid" style={{ marginTop: 20 }}>
            <div className="field">
              <label htmlFor="lf-custom-url">Tambah URL foto sendiri (opsional)</label>
              <input
                id="lf-custom-url"
                className="input"
                type="url"
                placeholder="https://..."
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                aria-invalid={!!urlError || undefined}
              />
              {urlError && <p className="field-error">{urlError}</p>}
            </div>
            <div className="field">
              <label htmlFor="lf-custom-alt">Keterangan foto</label>
              <div className="url-row">
                <input
                  id="lf-custom-alt"
                  className="input"
                  placeholder="Contoh: Kamar lantai dua menghadap taman"
                  value={customAlt}
                  onChange={(e) => setCustomAlt(e.target.value)}
                />
                <button type="button" className="btn btn-secondary" onClick={addCustomPhoto}>
                  Tambahkan
                </button>
              </div>
            </div>

            <div className="field span-2">
              <label htmlFor="lf-videoUrl">URL video tur MP4/WebM (opsional)</label>
              <input
                id="lf-videoUrl"
                className="input"
                type="url"
                placeholder="https://contoh.com/tur-kamar.mp4"
                value={form.videoUrl}
                onChange={setField('videoUrl')}
                aria-invalid={!!errors.videoUrl || undefined}
                aria-describedby={errors.videoUrl ? 'err-videoUrl' : undefined}
              />
              {errors.videoUrl && (
                <p id="err-videoUrl" className="field-error">
                  {errors.videoUrl}
                </p>
              )}
            </div>
          </div>
        </section>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            {isEdit ? 'Simpan perubahan' : 'Terbitkan listing'}
          </button>
          <Link to="/pemilik/listing" className="btn btn-secondary">
            Batal
          </Link>
        </div>
      </form>
    </>
  )
}
