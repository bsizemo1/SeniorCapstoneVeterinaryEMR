import React, { useState, useEffect } from 'react';
import api from '../api';
import Navbar from './Navbar';
import { useAuth } from '../AuthContext';

const PROCEDURE_TYPES= ['EXAM', 'VACCINATION', 'SURGERY', 'LABS', 'DENTAL', 'TREATMENT', 'OTHER']

const TYPE_COLOR_CODES = {
    EXAM: 'bg-blue-100 text-blue-800',
    VACCINATION: 'bg-green-100 text-green-800',
    SURGERY: 'bg-red-100 text-red-800',
    LABS: 'bg-yellow-100 text-yellow-800',
    DENTAL: 'bg-purple-100 text-purple-800',
    TREATMENT: 'bg-orange-100 text-orange-800',
    OTHER: 'bg-gray-100 text-gray-800',
};

const Procedures = () =>{
    const { user } = useAuth();
    const [procedures, setProcedures] = useState([]);
    const [notification, setNotification] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [form, setForm] = useState({ name: '', type: 'EXAM', description: '', price: '', active: true });
    const [formErrors, setFormErrors] = useState({});
    const [deleteConfirm, setDeleteConfirm] = useState(null);

    const canManage = user && ['VETERINARIAN', 'ADMIN'].includes(user.role);

    const notify = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchProcedures = async () => {
    try {
      const res = await api.get('/api/procedures');
      setProcedures(res.data.sort((a, b) => a.name.localeCompare(b.name)));
    } catch {
      notify('error', 'Failed to load procedures.');
    }
  };

  useEffect(()=> {fetchProcedures();},[]);

  const openAdd = () =>{
    setForm({name: '', type: 'EXAM', description: '', price: '', active: true});
    setFormErrors({});
    setEditingItem(null);
    setShowModal(true);
  }
  const openEdit = (item) => {
    setForm({ name: item.name, type: item.type, description: item.description || '', price: item.price, active: item.active });
    setFormErrors({});
    setEditingItem(item);
    setShowModal(true);
  };
  const validateForm = () => {
    const errors = {};
    if (!form.name.trim()) errors.name = 'Name is required';
    if (form.price === '' || isNaN(form.price) || Number(form.price) < 0)
      errors.price = 'Price must be 0 or greater';
    return errors;
  };

  const handleSubmit = async () => {
    const errors = validateForm();
    if (Object.keys(errors).length > 0) { setFormErrors(errors); return; }
    try {
      const payload = { ...form, price: Number(form.price) };
      if (editingItem) {
        await api.put(`/api/procedures/${editingItem.procedureId}`, payload);
        notify('success', `${form.name} updated.`);
      } else {
        await api.post('/api/procedures', payload);
        notify('success', `${form.name} added.`);
      }
      setShowModal(false);
      fetchProcedures();
    } catch {
      notify('error', 'Failed to save procedure.');
    }
  };

  const handleDelete = async (item) => {
    try {
      await api.delete(`/api/procedures/${item.procedureId}`);
      notify('success', `${item.name} removed.`);
      setDeleteConfirm(null);
      fetchProcedures();
    } catch {
      notify('error', 'Failed to delete procedure.');
    }
  };


  
  return (
    <div className="min-h-screen">
      {notification && (
        <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 p-4 rounded-lg shadow-xl z-50 text-lg font-medium min-w-80 text-center ${
          notification.type === 'success' ? 'bg-driedThyme text-white' : 'bg-brick text-white'
        }`}>
          {notification.message}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-paleOregano rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold mb-4">{editingItem ? 'Edit Procedure' : 'Add Procedure'}</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-bold mb-1">Name *</label>
                <input value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  className="w-full p-2 border rounded"
                  placeholder="e.g. Wellness Exam" />
                {formErrors.name && <p className="text-brick text-sm mt-1">{formErrors.name}</p>}
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Type</label>
                <select value={form.type}
                  onChange={e => setForm(p => ({ ...p, type: e.target.value }))}
                  className="w-full p-2 border rounded">
                  {PROCEDURE_TYPES.map(t => (
                    <option key={t} value={t}>{t.charAt(0) + t.slice(1).toLowerCase()}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Description</label>
                <textarea value={form.description}
                  onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  className="w-full p-2 border rounded resize-none" rows="2"
                  placeholder="Optional description" />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Price ($) *</label>
                <input type="number" min="0" step="0.01" value={form.price}
                  onChange={e => setForm(p => ({ ...p, price: e.target.value }))}
                  className="w-full p-2 border rounded"
                  placeholder="0.00" />
                {formErrors.price && <p className="text-brick text-sm mt-1">{formErrors.price}</p>}
              </div>
              {editingItem && (
                <div className="flex items-center gap-2">
                  <input type="checkbox" checked={form.active}
                    onChange={e => setForm(p => ({ ...p, active: e.target.checked }))} />
                  <label className="text-sm">Active</label>
                </div>
              )}
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowModal(false)}
                className="flex-1 bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded text-sm">
                Cancel
              </button>
              <button onClick={handleSubmit}
                className="flex-1 bg-driedThyme hover:opacity-75 text-white px-4 py-2 rounded text-sm">
                {editingItem ? 'Save Changes' : 'Add Procedure'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-paleOregano rounded-lg shadow-xl max-w-sm w-full p-6">
            <h3 className="text-lg font-bold mb-2">Remove Procedure</h3>
            <p className="mb-4">Remove <strong>{deleteConfirm.name}</strong>? This cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)}
                className="flex-1 bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded text-sm">
                Cancel
              </button>
              <button onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 bg-brick hover:opacity-75 text-white px-4 py-2 rounded text-sm">
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      <Navbar />

      <div className="p-6 bg-driedThyme min-h-screen">
        <div className="max-w-5xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold">Procedures</h1>
            {canManage && (
              <button onClick={openAdd}
                className="bg-driedThyme hover:opacity-75 text-white px-4 py-2 rounded-md text-sm font-medium">
                + Add Procedure
              </button>
            )}
          </div>

          <div className="bg-paleOregano rounded-lg shadow overflow-hidden">
            {procedures.length === 0 ? (
              <p className="p-6 text-sm text-gray-500">No procedures yet.</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-driedThyme text-white">
                  <tr>
                    <th className="text-left p-3">Name</th>
                    <th className="text-left p-3">Type</th>
                    <th className="text-left p-3">Price</th>
                    <th className="text-left p-3">Status</th>
                    {canManage && <th className="text-left p-3">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {procedures.map((item, index) => (
                    <tr key={item.procedureId} className={`${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} ${!item.active ? 'opacity-50' : ''}`}>
                      <td className="p-3 font-medium">{item.name}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${TYPE_COLOR_CODES[item.type] ?? 'bg-gray-100 text-gray-800'}`}>
                          {item.type}
                        </span>
                      </td>
                      <td className="p-3">${Number(item.price).toFixed(2)}</td>
                      <td className="p-3">
                        <span className={`text-xs font-medium ${item.active ? 'text-green-700' : 'text-red-600'}`}>
                          {item.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      {canManage && (
                        <td className="p-3">
                          <div className="flex gap-2">
                            <button onClick={() => openEdit(item)}
                              className="text-xs bg-driedThyme hover:opacity-75 text-white px-2 py-1 rounded">
                              Edit
                            </button>
                            <button onClick={() => setDeleteConfirm(item)}
                              className="text-xs bg-brick hover:opacity-75 text-white px-2 py-1 rounded">
                              Remove
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Procedures;