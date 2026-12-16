import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../api';
import Navbar from './Navbar';
import { useAuth } from '../AuthContext';

const Billing = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { patient, visit } = location.state || {};
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);
  const [showLineItemModal, setShowLineItemModal] = useState(false);
  const [editingLineItem, setEditingLineItem] = useState(null);
  const [lineItemForm, setLineItemForm] = useState({ description: '', quantity: 1, unitPrice: '' });
  const [lineItemErrors, setLineItemErrors] = useState({});
  const [procedures, setProcedures] = useState([]);

  const canGenerate = user && ['VETERINARIAN', 'ADMIN', 'OFFICE_MANAGER', 'RECEPTIONIST'].includes(user.role);
  const canFinalize = user && ['VETERINARIAN', 'ADMIN', 'RECEPTIONIST', 'OFFICE_MANAGER'].includes(user.role);
  const canEdit = canFinalize && invoice?.invoiceStatus === 'OPEN';

  const notify = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchInvoice = async () => {
    try {
      const res = await api.get(`/api/visits/${visit.visitId}/invoice`);
      setInvoice(res.data);
    } catch (err) {
      if (err.response?.status !== 404) notify('error', 'Failed to load invoice.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (visit?.visitId) fetchInvoice();
  }, []);

  useEffect(()=>{
    api.get('/api/procedures').then(res => setProcedures(res.data.filter(p=> p.active))).catch(()=>{});
  }, []);

  const generateInvoice = async () => {
    try {
      const res = await api.post(`/api/visits/${visit.visitId}/invoice`);
      setInvoice(res.data);
      notify('success', 'Invoice generated.');
    } catch (err) {
      notify('error', err.response?.data || 'Failed to generate invoice.');
    }
  };

  const finalizeInvoice = async () => {
    try {
      const res = await api.put(`/api/invoices/${invoice.invoiceId}/finalize`);
      setInvoice(res.data);
      notify('success', 'Invoice finalized.');
    } catch {
      notify('error', 'Failed to finalize invoice.');
    }
  };

  const openAddLineItem = () => {
    setEditingLineItem(null);
    setLineItemForm({ description: '', quantity: 1, unitPrice: '' });
    setLineItemErrors({});
    setShowLineItemModal(true);
  };

  const openEditLineItem = (item) => {
    setEditingLineItem(item);
    setLineItemForm({ description: item.description, quantity: item.quantity, unitPrice: item.unitPrice });
    setLineItemErrors({});
    setShowLineItemModal(true);
  };

  const validateLineItem = () => {
    const errors = {};
    if (!lineItemForm.description.trim()) errors.description = 'Description is required';
    if (!lineItemForm.quantity || lineItemForm.quantity < 1) errors.quantity = 'Quantity must be at least 1';
    if (!lineItemForm.unitPrice || isNaN(lineItemForm.unitPrice) || Number(lineItemForm.unitPrice) < 0)
      errors.unitPrice = 'Valid price is required';
    return errors;
  };

  const handleLineItemSubmit = async () => {
    const errors = validateLineItem();
    if (Object.keys(errors).length > 0) { setLineItemErrors(errors); return; }
    try {
      const payload = { ...lineItemForm, quantity: Number(lineItemForm.quantity), unitPrice: Number(lineItemForm.unitPrice) };
      let res;
      if (editingLineItem) {
        res = await api.put(`/api/invoices/${invoice.invoiceId}/line-items/${editingLineItem.lineItemId}`, payload);
      } else {
        res = await api.post(`/api/invoices/${invoice.invoiceId}/line-items`, payload);
      }
      setInvoice(res.data);
      setShowLineItemModal(false);
      notify('success', editingLineItem ? 'Line item updated.' : 'Line item added.');
    } catch {
      notify('error', 'Failed to save line item.');
    }
  };

  const handleRemoveLineItem = async (lineItemId) => {
    try {
      const res = await api.delete(`/api/invoices/${invoice.invoiceId}/line-items/${lineItemId}`);
      setInvoice(res.data);
      notify('success', 'Line item removed.');
    } catch {
      notify('error', 'Failed to remove line item.');
    }
  };

  if (!patient || !visit) {
    return (
      <div className="min-h-screen bg-driedThyme flex items-center justify-center">
        <div className="bg-paleOregano p-6 rounded-lg">
          <p>No visit data. <button onClick={() => navigate('/dashboard')} className="underline">Return to Dashboard</button></p>
        </div>
      </div>
    );
  }

  const lineItems = invoice?.lineItems ?? [];
  const total = lineItems.reduce((sum, item) => sum + item.quantity * Number(item.unitPrice), 0);

  return (
    <div className="min-h-screen">
      {notification && (
        <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 p-4 rounded-lg shadow-xl z-50 text-lg font-medium min-w-80 text-center print:hidden ${
          notification.type === 'success' ? 'bg-driedThyme text-white' : 'bg-brick text-white'
        }`}>
          {notification.message}
        </div>
      )}

      {showLineItemModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 print:hidden">
          <div className="bg-paleOregano rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold mb-4">{editingLineItem ? 'Edit Line Item' : 'Add Line Item'}</h3>
            <div className="space-y-3">
                <div>
                    <label className="block text-sm font-bold mb-1">Select from Procedures (optional)</label>
                    <select
                        onChange={e => {
                        const proc = procedures.find(p => p.procedureId === Number(e.target.value));
                        if (proc) {
                            setLineItemForm(f => ({ ...f, description: proc.name, unitPrice: proc.price }));
                        }
                        }}
                        className="w-full p-2 border rounded"
                        defaultValue="">
                        <option value="">-- Select a procedure to pre-fill --</option>
                        {procedures.map(proc => (
                        <option key={proc.procedureId} value={proc.procedureId}>
                            {proc.name} ({proc.type}) — ${Number(proc.price).toFixed(2)}
                        </option>
                        ))}
                    </select>
                </div>
              <div>
                <label className="block text-sm font-bold mb-1">Description *</label>
                <input value={lineItemForm.description}
                  onChange={e => setLineItemForm(p => ({ ...p, description: e.target.value }))}
                  className="w-full p-2 border rounded" placeholder="e.g. Rabies Vaccine" />
                {lineItemErrors.description && <p className="text-brick text-sm mt-1">{lineItemErrors.description}</p>}
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Quantity *</label>
                <input type="number" min="1" value={lineItemForm.quantity}
                  onChange={e => setLineItemForm(p => ({ ...p, quantity: e.target.value }))}
                  className="w-full p-2 border rounded" />
                {lineItemErrors.quantity && <p className="text-brick text-sm mt-1">{lineItemErrors.quantity}</p>}
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Unit Price ($) *</label>
                <input type="number" min="0" step="0.01" value={lineItemForm.unitPrice}
                  onChange={e => setLineItemForm(p => ({ ...p, unitPrice: e.target.value }))}
                  className="w-full p-2 border rounded" placeholder="0.00" />
                {lineItemErrors.unitPrice && <p className="text-brick text-sm mt-1">{lineItemErrors.unitPrice}</p>}
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowLineItemModal(false)}
                className="flex-1 bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded text-sm">Cancel</button>
              <button onClick={handleLineItemSubmit}
                className="flex-1 bg-driedThyme hover:opacity-75 text-white px-4 py-2 rounded text-sm">
                {editingLineItem ? 'Save Changes' : 'Add Item'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="print:hidden">
        <Navbar />
      </div>

      <div className="p-6 bg-driedThyme min-h-screen">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-4 print:hidden">
            <div className="flex items-center">
              <button onClick={() => navigate('/clinical-chart', { state: { patient } })}
                className="bg-paleOregano hover:opacity-75 px-4 py-2 rounded-md text-sm font-medium mr-4">
                ← Back to Chart
              </button>
              <h1 className="text-3xl font-bold">Invoice</h1>
            </div>
            {invoice && (
              <button onClick={() => window.print()}
                className="bg-paleOregano hover:opacity-75 px-4 py-2 rounded-md text-sm font-medium">
                Print Receipt
              </button>
            )}
          </div>

          <h1 className="text-2xl font-bold mb-4 hidden print:block">DogtorNote — Invoice Receipt</h1>

          <div className="bg-paleOregano p-4 rounded-lg shadow mb-4 text-sm flex flex-wrap gap-4">
            <span><strong>Patient:</strong> {patient.name}</span>
            <span><strong>Visit:</strong> {new Date(visit.checkinTime).toLocaleDateString()}</span>
            <span><strong>Reason:</strong> {visit.reasonForVisit}</span>
            <span><strong>Visit Status:</strong> {visit.status}</span>
          </div>

          {loading ? (
            <div className="bg-paleOregano p-6 rounded-lg text-center text-sm text-gray-500">Loading...</div>
          ) : invoice ? (
            <div className="bg-paleOregano p-4 rounded-lg shadow">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold">Invoice #{invoice.invoiceId}</h2>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  invoice.invoiceStatus === 'FINALIZED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {invoice.invoiceStatus}
                </span>
              </div>

              <div className="overflow-x-auto mb-4">
                <table className="w-full text-sm">
                  <thead className="bg-driedThyme text-white">
                    <tr>
                      <th className="text-left p-3">Description</th>
                      <th className="text-right p-3">Qty</th>
                      <th className="text-right p-3">Unit Price</th>
                      <th className="text-right p-3">Total</th>
                      {canEdit && <th className="p-3 print:hidden"></th>}
                    </tr>
                  </thead>
                  <tbody>
                    {lineItems.map((item, index) => (
                      <tr key={item.lineItemId} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="p-3">{item.description}</td>
                        <td className="p-3 text-right">{item.quantity}</td>
                        <td className="p-3 text-right">${Number(item.unitPrice).toFixed(2)}</td>
                        <td className="p-3 text-right font-medium">${(item.quantity * Number(item.unitPrice)).toFixed(2)}</td>
                        {canEdit && (
                          <td className="p-3 print:hidden">
                            <div className="flex gap-2 justify-end">
                              <button onClick={() => openEditLineItem(item)}
                                className="text-xs bg-driedThyme hover:opacity-75 text-white px-2 py-1 rounded">Edit</button>
                              <button onClick={() => handleRemoveLineItem(item.lineItemId)}
                                className="text-xs bg-brick hover:opacity-75 text-white px-2 py-1 rounded">Remove</button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-driedThyme text-white">
                      <td colSpan={canEdit ? "4" : "3"} className="p-3 text-right font-bold">Total</td>
                      <td className="p-3 text-right font-bold">${total.toFixed(2)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="flex gap-3 print:hidden">
                {canEdit && (
                  <button onClick={openAddLineItem}
                    className="bg-paleOregano border border-driedThyme hover:opacity-75 px-4 py-2 rounded text-sm font-medium">
                    + Add Line Item
                  </button>
                )}
                {invoice.invoiceStatus === 'OPEN' && canFinalize && (
                  <button onClick={finalizeInvoice}
                    className="bg-driedThyme hover:opacity-75 text-white px-4 py-2 rounded text-sm font-medium">
                    Finalize Invoice
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-paleOregano p-6 rounded-lg shadow text-center">
              <p className="text-gray-600 mb-4">No invoice has been generated for this visit yet.</p>
              {canGenerate && (
                <button onClick={generateInvoice}
                  className="bg-brick hover:opacity-75 text-white px-4 py-2 rounded text-sm font-medium">
                  Generate Invoice
                </button>
              )}
              {!canGenerate && (
                <p className="text-sm text-gray-500">Contact a veterinarian or administrator to generate the invoice.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Billing;