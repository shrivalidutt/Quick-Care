import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, X } from 'lucide-react';
import LocationPicker from '../components/map/LocationPicker';
import { issueService } from '../services/issueService';
import { CATEGORY_MAP } from '../lib/utils';
import { toast } from 'sonner';

const CATEGORIES = Object.entries(CATEGORY_MAP);

export default function ReportIssuePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', category: '', severity: 'medium',
    latitude: null, longitude: null, address: '',
  });
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleLocationChange = (latlng) => setForm({ ...form, latitude: latlng[0], longitude: latlng[1] });

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (images.length + files.length > 5) { toast.error('Max 5 images'); return; }
    setImages([...images, ...files]);
    setPreviews([...previews, ...files.map(f => URL.createObjectURL(f))]);
  };

  const removeImage = (i) => {
    setImages(images.filter((_, idx) => idx !== i));
    URL.revokeObjectURL(previews[i]);
    setPreviews(previews.filter((_, idx) => idx !== i));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.latitude || !form.longitude) { toast.error('Select a location'); return; }
    if (!form.category) { toast.error('Select a category'); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, v); });
      images.forEach(img => fd.append('images', img));
      await issueService.create(fd);
      toast.success('Issue reported!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally { setLoading(false); }
  };

  useEffect(() => () => previews.forEach(p => URL.revokeObjectURL(p)), []);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-surface-900">Report an Issue</h1>
        <p className="text-surface-500 mt-1">Help improve your community</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-2">Category *</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {CATEGORIES.map(([key, { label, icon }]) => (
              <button key={key} type="button" onClick={() => setForm({ ...form, category: key })}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all ${form.category === key ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-surface-200 text-surface-600 hover:border-surface-300'}`}>
                <span className="text-lg">{icon}</span><span className="text-xs">{label}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1.5">Title *</label>
          <input type="text" name="title" value={form.title} onChange={handleChange} className="w-full px-4 py-2.5 rounded-xl border border-surface-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none text-sm" placeholder="Brief title" maxLength={120} required />
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1.5">Description *</label>
          <textarea name="description" value={form.description} onChange={handleChange} className="w-full px-4 py-2.5 rounded-xl border border-surface-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none text-sm resize-none" rows={4} maxLength={2000} required />
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1.5">Severity</label>
          <select name="severity" value={form.severity} onChange={handleChange} className="w-full px-4 py-2.5 rounded-xl border border-surface-300 focus:border-primary-500 outline-none text-sm">
            <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="critical">Critical</option>
          </select>
        </div>
        <LocationPicker value={form.latitude ? [form.latitude, form.longitude] : null} onChange={handleLocationChange} />
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1.5">Address (optional)</label>
          <input type="text" name="address" value={form.address} onChange={handleChange} className="w-full px-4 py-2.5 rounded-xl border border-surface-300 focus:border-primary-500 outline-none text-sm" placeholder="Enter address" />
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1.5">Photos (up to 5)</label>
          <div className="flex flex-wrap gap-3">
            {previews.map((p, i) => (
              <div key={i} className="relative w-20 h-20 group">
                <img src={p} alt="" className="w-full h-full rounded-xl object-cover border border-surface-200" />
                <button type="button" onClick={() => removeImage(i)} className="absolute -top-1 -right-1 w-5 h-5 bg-danger-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><X className="w-3 h-3" /></button>
              </div>
            ))}
            {images.length < 5 && (
              <label className="w-20 h-20 rounded-xl border-2 border-dashed border-surface-300 flex flex-col items-center justify-center cursor-pointer hover:border-primary-400 transition-colors">
                <Camera className="w-5 h-5 text-surface-400" /><span className="text-xs text-surface-400 mt-1">Add</span>
                <input type="file" accept="image/*" multiple onChange={handleImageChange} className="hidden" />
              </label>
            )}
          </div>
        </div>
        <div className="flex gap-3 pt-4 border-t border-surface-200">
          <button type="button" onClick={() => navigate(-1)} className="px-6 py-2.5 text-sm font-medium text-surface-600 border border-surface-300 rounded-xl hover:bg-surface-50">Cancel</button>
          <button type="submit" disabled={loading} className="flex-1 px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl shadow-lg shadow-primary-500/25 disabled:opacity-50">{loading ? 'Submitting...' : 'Submit Report'}</button>
        </div>
      </form>
    </div>
  );
}
