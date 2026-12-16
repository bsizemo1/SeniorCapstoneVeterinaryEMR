import React, { useState, useEffect } from 'react';
import api from '../api';
import Navbar from './Navbar';
import { useAuth } from '../AuthContext';

const Pharmacy = () => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [notification, setNotification] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState({ name: '', type: 'MEDICATION', quantity: '', price: '', unit: '' });
  const [formErrors, setFormErrors] = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const canManage = user && ['VETERINARIAN', 'ADMIN'].includes(user.role);

  const notify = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchItems = async () => {
    try {
      const res = await api.get('/api/inventory');
      setItems(res.data.sort((a, b) => a.name.localeCompare(b.name)));
    } catch {
      notify('error', 'Failed to load inventory.');
    }
  };

  useEffect(() => { fetchItems(); }, []);

  const openAdd = () => {
    setForm({ name: '', type: 'MEDICATION', quantity: '', price: '', unit: '' });
    setFormErrors({});
    setEditingItem(null);
    setShowModal(true);
  };

  const openEdit = (item) => {
    setForm({ name: item.name, type: item.type, quantity: item.quantity,price: item.price, unit: item.unit });
    setFormErrors({});
    setEditingItem(item);
    setShowModal(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!form.name.trim()) errors.name = 'Name is required';
    if (form.quantity === '' || isNaN(form.quantity) || Number(form.quantity) < 0)
      errors.quantity = 'Quantity must be 0 or greater';
    if(form.price === '' || isNaN(form.price) || Number(form.price)< 0)
      errors.price = 'Price must be 0 or greater';
    if (!form.unit.trim()) errors.unit = 'Unit is required';
    return errors;
  };

  const handleSubmit = async () => {
    const errors = validateForm();
    if (Object.keys(errors).length > 0) { setFormErrors(errors); return; }
    try {
      const payload = { ...form, quantity: Number(form.quantity), price: Number(form.price) };
      if (editingItem) {
        await api.put(`/api/inventory/${editingItem.itemId}`, payload);
        notify('success', `${form.name} updated.`);
      } else {
        await api.post('/api/inventory', payload);
        notify('success', `${form.name} added to inventory.`);
      }
      setShowModal(false);
      fetchItems();
    } catch {
      notify('error', 'Failed to save item.');
    }
  };

  const handleDelete = async (item) => {
    try {
      await api.delete(`/api/inventory/${item.itemId}`);
      notify('success', `${item.name} removed from inventory.`);
      setDeleteConfirm(null);
      fetchItems();
    } catch {
      notify('error', 'Failed to delete item.');
    }
  };

  const downloadReport = async (format) => {
    try{
      const res = await api.get(`/api/reports/inventory/${format}`,{responseType: 'blob'});
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `inventory_report.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    }catch{
      notify('error', `Failed to export ${format.toUpperCase()} report.`);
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
            <h3 className="text-lg font-bold mb-4">{editingItem ? 'Edit Item' : 'Add Inventory Item'}</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-bold mb-1">Name *</label>
                <input value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  className="w-full p-2 border rounded"
                  placeholder="e.g. Amoxicillin" />
                {formErrors.name && <p className="text-brick text-sm mt-1">{formErrors.name}</p>}
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Type</label>
                <select value={form.type}
                  onChange={e => setForm(p => ({ ...p, type: e.target.value }))}
                  className="w-full p-2 border rounded">
                  <option value="MEDICATION">Medication</option>
                  <option value="VACCINE">Vaccine</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Quantity *</label>
                <input type="number" min="0" value={form.quantity}
                  onChange={e => setForm(p => ({ ...p, quantity: e.target.value }))}
                  className="w-full p-2 border rounded" />
                {formErrors.quantity && <p className="text-brick text-sm mt-1">{formErrors.quantity}</p>}
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Unit *</label>
                <input value={form.unit}
                  onChange={e => setForm(p => ({ ...p, unit: e.target.value }))}
                  className="w-full p-2 border rounded"
                  placeholder="e.g. mg, mL, doses" />
                  {formErrors.unit && <p className="text-brick text-sm mt-1">{formErrors.unit}</p>}
                
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Price *</label>
                <input type="number" step="0.01" min="0" value={form.price}
                  onChange={e => setForm(p=> ({...p, price: e.target.value}))}
                  className="w-full p-2 border rounded"
                  placeholder='$'/>
                  {formErrors.price && <p className="text-brick text-sm mt-1">{formErrors.price}</p>}
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowModal(false)}
                className="flex-1 bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded text-sm">
                Cancel
              </button>
              <button onClick={handleSubmit}
                className="flex-1 bg-driedThyme hover:opacity-75 text-white px-4 py-2 rounded text-sm">
                {editingItem ? 'Save Changes' : 'Add Item'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-paleOregano rounded-lg shadow-xl max-w-sm w-full p-6">
            <h3 className="text-lg font-bold mb-2">Remove Item</h3>
            <p className="mb-4">Remove <strong>{deleteConfirm.name}</strong> from inventory? This cannot be undone.</p>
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
            <h1 className="text-3xl font-bold">Pharmacy Inventory</h1>
            {canManage && (
              <button onClick={openAdd}
                className="bg-driedThyme hover:opacity-75 text-white px-4 py-2 rounded-md text-sm font-medium">
                + Add Item
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button onClick={() => downloadReport('csv')}
              className="bg-paleOregano border border-driedThyme hover:opacity-75 px-4 py-2 rounded-md text-sm font-medium">
              Export CSV
            </button>
            <button onClick={() => downloadReport('pdf')}
              className="bg-paleOregano border border-driedThyme hover:opacity-75 px-4 py-2 rounded-md text-sm font-medium">
              Export PDF
            </button>
          </div>

          <div className="bg-paleOregano rounded-lg shadow overflow-hidden">
            {items.length === 0 ? (
              <p className="p-6 text-sm text-gray-500">No inventory items yet.</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-driedThyme text-white">
                  <tr>
                    <th className="text-left p-3">Name</th>
                    <th className="text-left p-3">Type</th>
                    <th className="text-left p-3">Quantity</th>
                    <th className="text-left p-3">Unit</th>
                    <th className="text-left p-3">Price</th>
                    {canManage && <th className="text-left p-3">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => (
                    <tr key={item.itemId} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="p-3 font-medium">{item.name}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                          item.type === 'VACCINE' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                        }`}>
                          {item.type}
                        </span>
                      </td>
                      <td className="p-3 font-medium">
                        <span className={item.quantity === 0 ? 'text-red-600' : ''}>
                          {item.quantity}
                        </span>
                        {item.quantity === 0 && (
                          <span className="ml-2 text-xs text-red-600 font-bold">OUT OF STOCK</span>
                        )}
                      </td>
                      <td className="p-3">{item.unit}</td>
                      <td className="p-3">${Number(item.price).toFixed(2)}</td>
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

export default Pharmacy;