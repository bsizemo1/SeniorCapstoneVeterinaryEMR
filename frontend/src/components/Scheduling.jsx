import React, { useState, useEffect } from 'react';
import api from '../api';
import Navbar from './Navbar';
import { useAuth } from '../AuthContext';

const Scheduling = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [veterinarians, setVeterinarians] = useState([]);
  const [patients, setPatients] = useState([]);
  const [notification, setNotification] = useState(null);

  const [filterDate, setFilterDate] = useState('');
  const [filterVeterinarianId, setFilterVeterinarianId] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [form, setForm] = useState({ patientId: '', veterinarianId: '', appointmentTime: '', visitType: '', status: 'SCHEDULED' });
  const [formErrors, setFormErrors] = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const canCreate = user && ['RECEPTIONIST', 'VETERINARIAN', 'ADMIN', 'OFFICE_MANAGER'].includes(user.role);
  const canManage = user && ['RECEPTIONIST', 'VETERINARIAN', 'ADMIN', 'OFFICE_MANAGER', 'TECHNICIAN'].includes(user.role);

  const notify = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchAppointments = async () => {
    try {
      const params = {};
      if (filterDate) params.date = filterDate;
      if (filterVeterinarianId) params.veterinarianId = filterVeterinarianId;
      const res = await api.get('/api/appointments', { params });
      setAppointments(res.data.sort((a, b) => new Date(a.appointmentTime) - new Date(b.appointmentTime)));
    } catch {
      notify('error', 'Failed to load appointments.');
    }
  };

  useEffect(() => { fetchAppointments(); }, [filterDate, filterVeterinarianId]);

  useEffect(() => {
    api.get('/api/users', { params: { role: 'VETERINARIAN' } }).then(res => setVeterinarians(res.data)).catch(() => {});
    api.get('/api/patients').then(res => setPatients(res.data)).catch(() => {});
  }, []);

  const openAdd = () => {
    setForm({ patientId: '', veterinarianId: '', appointmentTime: '', visitType: '', status: 'SCHEDULED' });
    setFormErrors({});
    setEditingAppointment(null);
    setShowModal(true);
  };

  const openEdit = (appt) => {
    setForm({
      patientId: appt.patient?.patientId ?? '',
      veterinarianId: appt.veterinarian?.userId ?? '',
      appointmentTime: appt.appointmentTime?.slice(0, 16) ?? '',
      visitType: appt.visitType,
      status: appt.status,
    });
    setFormErrors({});
    setEditingAppointment(appt);
    setShowModal(true);
  };

  const validateForm = () => {
    const [date, time] = (form.appointmentTime || '').split('T');
    const errors = {};
    if (!form.patientId) errors.patientId = 'Patient is required';
    if (!form.veterinarianId) errors.veterinarianId = 'Veterinarian is required';
    if (!date || !time) errors.appointmentTime = 'Date and time are required';
    if (!form.visitType.trim()) errors.visitType = 'Visit type is required';
    return errors;
  };

  const handleSubmit = async () => {
    const errors = validateForm();
    if (Object.keys(errors).length > 0) { setFormErrors(errors); return; }
    try {
      const payload = {
        patientId: Number(form.patientId),
        veterinarianId: Number(form.veterinarianId),
        appointmentTime: form.appointmentTime,
        visitType: form.visitType,
        status: form.status,
      };
      if (editingAppointment) {
        await api.put(`/api/appointments/${editingAppointment.appointmentId}`, payload);
        notify('success', 'Appointment updated.');
      } else {
        await api.post('/api/appointments', payload);
        notify('success', 'Appointment scheduled.');
      }
      setShowModal(false);
      fetchAppointments();
    } catch (err) {
      notify('error', err.response?.data || 'Failed to save appointment.');
    }
  };

  const handleDelete = async (appt) => {
    try {
      await api.delete(`/api/appointments/${appt.appointmentId}`);
      notify('success', 'Appointment removed.');
      setDeleteConfirm(null);
      fetchAppointments();
    } catch {
      notify('error', 'Failed to remove appointment.');
    }
  };

  const statusBadge = (status) => {
    const styles = {
      SCHEDULED: 'bg-yellow-100 text-yellow-800',
      COMPLETED: 'bg-green-100 text-green-800',
      CANCELLED: 'bg-red-100 text-red-800',
    };
    return styles[status] || 'bg-gray-100 text-gray-800';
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
            <h3 className="text-lg font-bold mb-4">{editingAppointment ? 'Edit Appointment' : 'Schedule Appointment'}</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-bold mb-1">Patient *</label>
                <select value={form.patientId}
                  onChange={e => setForm(p => ({ ...p, patientId: e.target.value }))}
                  className="w-full p-2 border rounded">
                  <option value="">-- Select patient --</option>
                  {patients.map(patient => (
                    <option key={patient.patientId} value={patient.patientId}>
                      {patient.name} ({patient.species})
                    </option>
                  ))}
                </select>
                {formErrors.patientId && <p className="text-brick text-sm mt-1">{formErrors.patientId}</p>}
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Veterinarian *</label>
                <select value={form.veterinarianId}
                  onChange={e => setForm(p => ({ ...p, veterinarianId: e.target.value }))}
                  className="w-full p-2 border rounded">
                  <option value="">-- Select veterinarian --</option>
                  {veterinarians.map(vet => (
                    <option key={vet.userId} value={vet.userId}>
                      Dr. {vet.firstName} {vet.lastName}
                    </option>
                  ))}
                </select>
                {formErrors.veterinarianId && <p className="text-brick text-sm mt-1">{formErrors.veterinarianId}</p>}
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Date *</label>
                <input type="date"
                    value={form.appointmentTime ? form.appointmentTime.slice(0, 10) : ''}
                    onChange={e => {
                    const time = form.appointmentTime ? form.appointmentTime.slice(11, 16) : '00:00';
                    setForm(p => ({ ...p, appointmentTime: `${e.target.value}T${time}` }));
                    }}
                    className="w-full p-2 border rounded" />
                </div>
                <div>
                <label className="block text-sm font-bold mb-1">Time *</label>
                <input type="time"
                    value={form.appointmentTime ? form.appointmentTime.slice(11, 16) : ''}
                    onChange={e => {
                    const date = form.appointmentTime ? form.appointmentTime.slice(0, 10) : '';
                    setForm(p => ({ ...p, appointmentTime: `${date}T${e.target.value}` }));
                    }}
                    className="w-full p-2 border rounded" />
                </div>
                {formErrors.appointmentTime && <p className="text-brick text-sm mt-1">{formErrors.appointmentTime}</p>}

              <div>
                <label className="block text-sm font-bold mb-1">Visit Type *</label>
                <input value={form.visitType}
                  onChange={e => setForm(p => ({ ...p, visitType: e.target.value }))}
                  className="w-full p-2 border rounded"
                  placeholder="e.g. Wellness Exam, Follow-up" />
                {formErrors.visitType && <p className="text-brick text-sm mt-1">{formErrors.visitType}</p>}
              </div>
              {editingAppointment && (
                <div>
                  <label className="block text-sm font-bold mb-1">Status</label>
                  <select value={form.status}
                    onChange={e => setForm(p => ({ ...p, status: e.target.value }))}
                    className="w-full p-2 border rounded">
                    <option value="SCHEDULED">Scheduled</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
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
                {editingAppointment ? 'Save Changes' : 'Schedule'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-paleOregano rounded-lg shadow-xl max-w-sm w-full p-6">
            <h3 className="text-lg font-bold mb-2">Remove Appointment</h3>
            <p className="mb-4">
              Remove the appointment for <strong>{deleteConfirm.patient?.name}</strong> on{' '}
              <strong>{new Date(deleteConfirm.appointmentTime).toLocaleString()}</strong>? This cannot be undone.
            </p>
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
            <h1 className="text-3xl font-bold">Scheduling</h1>
            {canCreate && (
              <button onClick={openAdd}
                className="bg-driedThyme hover:opacity-75 text-white px-4 py-2 rounded-md text-sm font-medium">
                + Schedule Appointment
              </button>
            )}
          </div>

          <div className="bg-paleOregano p-4 rounded-lg shadow mb-4 flex flex-wrap gap-4 items-end">
            <div>
              <label className="block text-sm font-bold mb-1">Date</label>
              <input type="date" value={filterDate}
                onChange={e => setFilterDate(e.target.value)}
                className="p-2 border rounded" />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1">Veterinarian</label>
              <select value={filterVeterinarianId}
                onChange={e => setFilterVeterinarianId(e.target.value)}
                className="p-2 border rounded">
                <option value="">All veterinarians</option>
                {veterinarians.map(vet => (
                  <option key={vet.userId} value={vet.userId}>
                    Dr. {vet.firstName} {vet.lastName}
                  </option>
                ))}
              </select>
            </div>
            {(filterDate || filterVeterinarianId) && (
              <button onClick={() => { setFilterDate(''); setFilterVeterinarianId(''); }}
                className="text-sm underline hover:opacity-75">
                Clear filters
              </button>
            )}
          </div>

          <div className="bg-paleOregano rounded-lg shadow overflow-hidden">
            {appointments.length === 0 ? (
              <p className="p-6 text-sm text-gray-500">No appointments found.</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-driedThyme text-white">
                  <tr>
                    <th className="text-left p-3">Date/Time</th>
                    <th className="text-left p-3">Patient</th>
                    <th className="text-left p-3">Veterinarian</th>
                    <th className="text-left p-3">Visit Type</th>
                    <th className="text-left p-3">Status</th>
                    {canManage && <th className="text-left p-3">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((appt, index) => (
                    <tr key={appt.appointmentId} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="p-3">{new Date(appt.appointmentTime).toLocaleString()}</td>
                      <td className="p-3 font-medium">{appt.patient?.name}</td>
                      <td className="p-3">Dr. {appt.veterinarian?.firstName} {appt.veterinarian?.lastName}</td>
                      <td className="p-3">{appt.visitType}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusBadge(appt.status)}`}>
                          {appt.status}
                        </span>
                      </td>
                      {canManage && (
                        <td className="p-3">
                          <div className="flex gap-2">
                            <button onClick={() => openEdit(appt)}
                              className="text-xs bg-driedThyme hover:opacity-75 text-white px-2 py-1 rounded">
                              Edit
                            </button>
                            <button onClick={() => setDeleteConfirm(appt)}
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

export default Scheduling;
