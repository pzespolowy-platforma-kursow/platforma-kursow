import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import coursesService from '../service/courses';
import { useSelector } from 'react-redux';

const emptyMaterial = { name: '', type: 'text', content: '{}' };

export default function CreateCourse() {
  const user = useSelector(state => state.user);
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [access, setAccess] = useState('public');
  const [materials, setMaterials] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const addMaterial = () => setMaterials(prev => [...prev, { ...emptyMaterial }]);
  const removeMaterial = (idx) => setMaterials(prev => prev.filter((_, i) => i !== idx));
  const updateMaterial = (idx, key, value) => {
    setMaterials(prev => prev.map((m, i) => i === idx ? { ...m, [key]: value } : m));
  };

  const onCancel = () => {
    navigate('/');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!user) {
      setError('Musisz być zalogowany, aby tworzyć kursy.');
      return;
    }
    if (!title.trim()) {
      setError('Tytuł jest wymagany.');
      return;
    }
    setSubmitting(true);
    try {
      const safeMaterials = materials.map(m => ({
        name: (m.name ?? '').toString(),
        type: (m.type ?? 'text').toString(),
        content: (() => {
          const c = m.content;
          if (c == null || c === '') return '{}';
          if (typeof c === 'string') return c;
          try { return JSON.stringify(c); } catch { return '{}'; }
        })()
      }));
      const payload = {
        title: title,
        description: description ?? '',
        access: access || 'public',
        materials: safeMaterials
      };
      const res = await coursesService.createCourse(payload);
      if (res && res.success && res.courseId) {
        setSuccess('Kurs został utworzony.');
        navigate(`/course/${res.courseId}`);
      } else {
        setError('Nie udało się utworzyć kursu.');
      }
    } catch (err) {
      setError(err.error || 'Błąd podczas tworzenia kursu.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Stwórz kurs</h1>
      {error && <div className="mb-3 text-red-600">{error}</div>}
      {success && <div className="mb-3 text-green-600">{success}</div>}
      <form onSubmit={onSubmit}>
        <div className="mb-4">
          <label className="block mb-1 font-medium">Tytuł *</label>
          <input type="text" className="w-full border rounded px-3 py-2" value={title} onChange={e => setTitle(e.target.value)} />
        </div>
        <div className="mb-4">
          <label className="block mb-1 font-medium">Opis</label>
          <textarea className="w-full border rounded px-3 py-2" value={description} onChange={e => setDescription(e.target.value)} />
        </div>
        <div className="mb-4">
          <label className="block mb-1 font-medium">Dostęp</label>
          <select className="w-full border rounded px-3 py-2" value={access} onChange={e => setAccess(e.target.value)}>
            <option value="public">public</option>
            <option value="partial">partial</option>
            <option value="hidden">hidden</option>
          </select>
        </div>
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium">Materiały</span>
            <button type="button" className="bg-open-know-primary text-white rounded px-3 py-1" onClick={addMaterial}>Dodaj materiał</button>
          </div>
          {materials.length === 0 && (
            <div className="text-sm text-gray-600">Brak materiałów. Możesz dodać je później.</div>
          )}
          {materials.map((m, idx) => (
            <div key={idx} className="border rounded p-3 mb-3">
              <div className="mb-2">
                <label className="block text-sm">Nazwa</label>
                <input type="text" className="w-full border rounded px-2 py-1" value={m.name} onChange={e => updateMaterial(idx, 'name', e.target.value)} />
              </div>
              <div className="mb-2">
                <label className="block text-sm">Typ</label>
                <select className="w-full border rounded px-2 py-1" value={m.type} onChange={e => updateMaterial(idx, 'type', e.target.value)}>
                  <option value="text">text</option>
                  <option value="video">video</option>
                  <option value="quiz">quiz</option>
                </select>
              </div>
              <div className="mb-2">
                <label className="block text-sm">Treść (JSON lub tekst)</label>
                <textarea className="w-full border rounded px-2 py-1" value={m.content} onChange={e => updateMaterial(idx, 'content', e.target.value)} />
              </div>
              <div className="text-right">
                <button type="button" className="bg-gray-200 rounded px-3 py-1" onClick={() => removeMaterial(idx)}>Usuń</button>
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <button type="button" className="bg-gray-300 rounded px-4 py-2" onClick={onCancel} disabled={submitting}>Anuluj</button>
          <button type="submit" className="bg-open-know-primary text-white rounded px-4 py-2" disabled={submitting}>Utwórz kurs</button>
        </div>
      </form>
    </div>
  );
}
