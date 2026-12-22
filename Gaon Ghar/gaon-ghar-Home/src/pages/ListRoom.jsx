import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import RequireRole from '../components/RequireRole.jsx';

const ROOM_TYPES = ['Single Room', 'Shared Room', '1 BHK', '2 BHK', 'Independent House', 'Farm House', 'Plot / Land'];
const AMENITIES = ['Electricity', 'Water supply', 'Attached bathroom', 'Kitchen', 'Furnished', 'Parking', 'Farmland attached', 'Cattle shed'];
const MAX_PHOTOS = 8;

const EMPTY = {
  title: '', listingType: 'Rent', roomType: 'Single Room', price: '',
  village: '', block: '', district: '', state: '', landmark: '',
  description: '', contactName: '', contactPhone: '',
};

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function ListRoomForm() {
  const navigate = useNavigate();
  const { user, refreshCount } = useAuth();

  // Contact details start from the provider's account; they can still change them.
  const [form, setForm] = useState(() => ({ ...EMPTY, contactName: user.name, contactPhone: user.phone }));
  const [amenities, setAmenities] = useState([]);
  const [images, setImages] = useState([]); // data URLs
  const [msg, setMsg] = useState(null); // { type, text }
  const [submitting, setSubmitting] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const toggleAmenity = (value) =>
    setAmenities((a) => (a.includes(value) ? a.filter((x) => x !== value) : [...a, value]));

  const onFiles = async (e) => {
    const files = Array.from(e.target.files).slice(0, MAX_PHOTOS - images.length);
    const added = [];
    for (const file of files) {
      if (!file.type.startsWith('image/')) continue;
      try { added.push(await fileToDataUrl(file)); } catch (err) { /* skip unreadable file */ }
    }
    setImages((prev) => [...prev, ...added].slice(0, MAX_PHOTOS));
    e.target.value = '';
  };

  const removeImage = (i) => setImages((prev) => prev.filter((_, idx) => idx !== i));

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg(null);
    try {
      await api('/api/listings', {
        method: 'POST',
        body: JSON.stringify({ ...form, amenities, images }),
      });
      setMsg({ type: 'success', text: 'Listing published! Redirecting to your listings…' });
      refreshCount();
      setTimeout(() => navigate('/my-listings'), 900);
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
      setSubmitting(false);
    }
  };

  return (
    <main className="wrap">
      <span className="eyebrow">For room &amp; home owners</span>
      <h1>List your room or home</h1>
      <p style={{ maxWidth: 560 }}>
        Fill in the details below. Your listing goes live immediately and only you can edit or
        remove it, from your <Link to="/my-listings">My Listings</Link> page.
      </p>

      <form className="form-card" onSubmit={onSubmit}>
        <div className="form-grid">
          <div className="field full">
            <label htmlFor="title">Title *</label>
            <input type="text" id="title" required placeholder="e.g. Sunny single room near bus stand" value={form.title} onChange={set('title')} />
          </div>

          <div className="field">
            <label htmlFor="listingType">Listing type *</label>
            <select id="listingType" required value={form.listingType} onChange={set('listingType')}>
              <option value="Rent">For rent</option>
              <option value="Sale">For sale</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="roomType">Room type *</label>
            <select id="roomType" required value={form.roomType} onChange={set('roomType')}>
              {ROOM_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className="field">
            <label htmlFor="price">Price (₹) *</label>
            <input type="number" id="price" min="0" required placeholder="e.g. 2500" value={form.price} onChange={set('price')} />
          </div>
          <div className="field">
            <label htmlFor="village">Village / town *</label>
            <input type="text" id="village" required placeholder="e.g. Rampur Khas" value={form.village} onChange={set('village')} />
          </div>

          <div className="field">
            <label htmlFor="block">Block / tehsil</label>
            <input type="text" id="block" placeholder="e.g. Nawabganj" value={form.block} onChange={set('block')} />
          </div>
          <div className="field">
            <label htmlFor="district">District</label>
            <input type="text" id="district" placeholder="e.g. Barabanki" value={form.district} onChange={set('district')} />
          </div>

          <div className="field">
            <label htmlFor="state">State</label>
            <input type="text" id="state" placeholder="e.g. Uttar Pradesh" value={form.state} onChange={set('state')} />
          </div>
          <div className="field">
            <label htmlFor="landmark">Nearby landmark</label>
            <input type="text" id="landmark" placeholder="e.g. Near primary school" value={form.landmark} onChange={set('landmark')} />
          </div>

          <div className="field full">
            <label htmlFor="description">Description</label>
            <textarea id="description" placeholder="Tell seekers about the room — size, sunlight, water supply, neighbours, anything that helps." value={form.description} onChange={set('description')} />
          </div>

          <div className="field full">
            <label>Amenities</label>
            <div className="checkbox-grid">
              {AMENITIES.map((a) => (
                <label className="checkbox-item" key={a}>
                  <input type="checkbox" value={a} checked={amenities.includes(a)} onChange={() => toggleAmenity(a)} /> {a}
                </label>
              ))}
            </div>
          </div>

          <div className="field full">
            <label>Photos (up to {MAX_PHOTOS})</label>
            <div className="photo-uploader">
              <input type="file" id="photos" accept="image/*" multiple style={{ marginBottom: 6 }} onChange={onFiles} />
              <p style={{ margin: 0, fontSize: '0.85rem' }}>
                JPG or PNG, a few clear photos help seekers trust the listing.
              </p>
              <div className="photo-previews">
                {images.map((src, i) => (
                  <div className="thumb-wrap" key={i}>
                    <img src={src} alt={`Photo ${i + 1}`} />
                    <button type="button" className="remove-thumb" aria-label="Remove photo" onClick={() => removeImage(i)}>×</button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="field">
            <label htmlFor="contactName">Your name *</label>
            <input type="text" id="contactName" required placeholder="e.g. Ram Singh" value={form.contactName} onChange={set('contactName')} />
          </div>
          <div className="field">
            <label htmlFor="contactPhone">Phone number *</label>
            <input type="tel" id="contactPhone" required placeholder="e.g. 9876543210" value={form.contactPhone} onChange={set('contactPhone')} />
          </div>
        </div>

        {msg && <div><div className={`form-msg ${msg.type}`}>{msg.text}</div></div>}

        <div style={{ marginTop: 20 }}>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Publishing…' : 'Publish listing'}
          </button>
        </div>
      </form>
    </main>
  );
}

export default function ListRoom() {
  return <RequireRole role="provider" service="rooms"><ListRoomForm /></RequireRole>;
}
