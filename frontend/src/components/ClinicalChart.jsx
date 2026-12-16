import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../api';
import Navbar from './Navbar';
import { useAuth } from '../AuthContext';

const ClinicalChart = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(location.state?.patient);
  const activeVisit = patient?.visits?.find((v => v.status !== 'CHECKED_OUT'));
  const currentVisit = location.state?.currentVisit;
  const [notification, setNotification] = useState(null);

  const [techNoteForm, setTechNoteForm] = useState({ obs: '', temp: '', weightLbs: '', heartRate: '' });
  const [showTechForm, setShowTechForm] = useState(false);

  const [vetNoteForm, setVetNoteForm] = useState({ assessment: '', diagnosis: '', treatmentPlan: '' });
  const [showVetForm, setShowVetForm] = useState(false);

  const [proceduresForm, setProceduresForm] = useState({ procedureId: '', quantity: 1, notes: '' });
  const [showProcedures, setShowProcedures] = useState(false);
  const [procedures, setProcedures] = useState([]);

  const [carePlanForm, setCarePlanForm] = useState({ instructions: '' });
  const [showCarePlanForm, setShowCarePlanForm] = useState(false);
  const [medsForm, setMedsForm] = useState({inventoryItemId: '', dosage: '', quantity: 1});
  const [showMedsForm, setShowMedsForm] = useState(false);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [alertForm, setAlertForm] = useState({ type: 'BEHAVIOR', message: '' });
  const [expandVisits, setExpandVisits] = useState({});
  const [editingAlert, setEditingAlert] = useState(null);

  const canView = (roles) => user && roles.includes(user.role);

  const notify = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const refreshPatient = async () => {
    const res = await api.get(`/api/patients/${patient.patientId}`);
    setPatient(res.data);
  };

  useEffect(() => {
    if (patient?.patientId) {
      refreshPatient();
    }
  }, []);

  useEffect(()=> {
    api.get('/api/inventory').then(res => setInventoryItems(res.data)).catch(()=>{});
  },[]);

  useEffect(()=>{
    api.get('/api/procedures').then(res => setProcedures(res.data)).catch(()=> {});
  },[]);

  const submitTechNote = async () => {
    try {
      await api.post(`/api/visits/${activeVisit?.visitId}/chart-entries/tech-notes`, {
        obs: techNoteForm.obs || null,
        temp: techNoteForm.temp ? parseFloat(techNoteForm.temp) : null,
        weightLbs: techNoteForm.weightLbs ? parseFloat(techNoteForm.weightLbs) : null,
        heartRate: techNoteForm.heartRate ? parseInt(techNoteForm.heartRate) : null,
      });
      setTechNoteForm({ obs: '', temp: '', weightLbs: '', heartRate: '' });
      setShowTechForm(false);
      await refreshPatient();
      notify('success', 'Tech note added.');
    } catch { notify('error', 'Failed to add tech note.'); }
  };

  const submitVetNote = async () => {
    try {
      await api.post(`/api/visits/${activeVisit?.visitId}/chart-entries/vet-notes`, vetNoteForm);
      setVetNoteForm({ assessment: '', diagnosis: '', treatmentPlan: '' });
      setShowVetForm(false);
      await refreshPatient();
      notify('success', 'Vet note added.');
    } catch { notify('error', 'Failed to add vet note.'); }
  };

  const submitCarePlan = async () => {
    try {
      await api.post(`/api/visits/${activeVisit?.visitId}/chart-entries/care-plan-entries`, carePlanForm);
      setCarePlanForm({ instructions: '' });
      setShowCarePlanForm(false);
      await refreshPatient();
      notify('success', 'Care plan entry added.');
    } catch { notify('error', 'Failed to add care plan entry.'); }
  };

  const submitMeds = async () => {
    if(!medsForm.inventoryItemId || !medsForm.dosage.trim()){
      notify('error', 'Please select a medication and enter its dosage.');
      return;
    }
    try{
      await api.post(`/api/visits/${activeVisit?.visitId}/chart-entries/administered-meds`,{
        inventoryItemId: Number(medsForm.inventoryItemId),
        dosage: medsForm.dosage,
        quantity: Number(medsForm.quantity) || 1,
      });
      setMedsForm({inventoryItemId: '', dosage: '', quantity: 1});
      setShowMedsForm(false);
      await refreshPatient();
      api.get('/api/inventory').then(res => setInventoryItems(res.data)).catch(()=> {});
      notify('success', 'Medications administered successfully.');
    }catch(err){
      notify('error', err.response?.data || 'Medication administration failed');
    }
  };

  const submitOrder = async () => {
    if(!proceduresForm.procedureId) {
      notify('error', 'Please select a procedure.');
      return;
    }
    try{
      await api.post(`/api/visits/${activeVisit?.visitId}/chart-entries/procedure-orders`,{
        procedureId: Number(proceduresForm.procedureId),
        quantity: Number(proceduresForm.quantity) || 1,
        notes: proceduresForm.notes || null,

      });
      setProceduresForm({procedureId: '', quantity: 1, notes: ''});
      setShowProcedures(false);
      await refreshPatient();
      notify('success', 'Procedure ordered.');
    }catch(err){
      notify('error', err.response?.data || 'Procedure order failed.')
    }
  };

  const submitAlert = async () => {
    try {
      if (editingAlert) {
        await api.put(`/api/patients/alerts/${editingAlert.alertId}`, alertForm);
        notify('success', 'Alert updated.');
      } else {
        await api.post(`/api/patients/${patient.patientId}/alerts`, alertForm);
        notify('success', 'Alert added.');
      }
      setShowAlertModal(false);
      setEditingAlert(null);
      setAlertForm({ type: 'BEHAVIOR', message: '' });
      await refreshPatient();
    } catch { notify('error', 'Failed to save alert.'); }
  };

  const deleteAlert = async (alertId) => {
    try {
      await api.delete(`/api/patients/alerts/${alertId}`);
      await refreshPatient();
      notify('success', 'Alert removed.');
    } catch { notify('error', 'Failed to remove alert.'); }
  };

  const openEditAlert = (alert) => {
    setEditingAlert(alert);
    setAlertForm({ type: alert.type, message: alert.message, active: alert.active });
    setShowAlertModal(true);
  };

  if (!patient) {
    return (
      <div className="min-h-screen bg-driedThyme flex items-center justify-center">
        <div className="bg-paleOregano p-6 rounded-lg">
          <p>No patient data. <button onClick={() => navigate('/dashboard')} className="underline">Return to Dashboard</button></p>
        </div>
      </div>
    );
  }

  const displayVisit = activeVisit ?? [...(patient.visits ?? [])].sort((a,b)=> new Date(b.checkinTime) - new Date(a.checkinTime))[0];
  const allVisits = [...(patient.visits ?? [])].sort((a,b)=> new Date(b.checkinTime) - new Date(a.checkinTime));
  const allAppointments = [...(patient.appointments ?? [])].sort((a, b) => new Date(a.appointmentTime) - new Date(b.appointmentTime));
  const activeAlerts = patient.alerts?.filter(a => a.active) || [];

  const renderChartEntry = (entry) => {
    const authorTech = `${entry.createdBy?.firstName ?? ''} ${entry.createdBy?.lastName ?? ''}`.trim();
    const authorVet = `${entry.createdBy?.lastName ?? ''}`.trim();
    const ts = new Date(entry.timestamp).toLocaleString();
    switch (entry.entryType) {
      case 'TECH_NOTE':
        return (
          <div key={entry.entryId} className="border-l-4 border-blue-400 pl-3 py-2 bg-white rounded">
            <div className="text-xs text-gray-500 mb-1">{ts} by {authorTech} (Technician)</div>
            {entry.obs && <p><strong>Observations:</strong> {entry.obs}</p>}
            <div className="flex gap-4 text-sm mt-1 flex-wrap">
              {entry.temp != null && <span>Temp: {entry.temp}°F</span>}
              {entry.weightLbs != null && <span>Weight: {entry.weightLbs} lbs</span>}
              {entry.heartRate != null && <span>HR: {entry.heartRate} bpm</span>}
            </div>
          </div>
        );
      case 'VET_NOTE':
        return (
          <div key={entry.entryId} className="border-l-4 border-green-500 pl-3 py-2 bg-white rounded">
            <div className="text-xs text-gray-500 mb-1">{ts} by Dr. {authorVet}</div>
            {entry.assessment && <p><strong>Assessment:</strong> {entry.assessment}</p>}
            {entry.diagnosis && <p><strong>Diagnosis:</strong> {entry.diagnosis}</p>}
            {entry.treatmentPlan && <p><strong>Treatment Plan:</strong> {entry.treatmentPlan}</p>}
          </div>
        );
      case 'CARE_PLAN_ENTRY':
        return (
          <div key={entry.entryId} className="border-l-4 border-yellow-500 pl-3 py-2 bg-white rounded">
            <div className="text-xs text-gray-500 mb-1">{ts} by Dr. {authorVet}</div>
            <p><strong>Care Plan:</strong> {entry.instructions}</p>
            <span className="text-xs bg-yellow-100 px-2 py-0.5 rounded">{entry.status}</span>
          </div>
        );
      case 'ADMINISTERED_MEDS':
          return(
            <div key={entry.entryId} className="border-l-4 border-purple-500 pl-3 py-2 bg-white rounded">
              <div className="text-xs text-gray-500 mb-1">{ts} by {authorTech}</div>
              <p><strong>Administered:</strong> {entry.inventoryItem?.name} ({entry.inventoryItem?.type})</p>
              <p><strong>Dosage:</strong> {entry.dosage}</p>
              <p><strong>Quantity: </strong>{entry.quantity}</p>
            </div>
          );
      case 'PROCEDURE_ORDER':
          return(
            <div key={entry.entryId} className="border-l-4 border-indigo-500 pl-3 py-2 bg-white rounded">
              <div className="text-xs text-gray-500 mb-1">{ts} by Dr. {authorVet}</div>
              <p><strong>Ordered:</strong> {entry.procedure?.name} ({entry.procedure?.type})</p>
              <p><strong>Qty:</strong> {entry.quantity} &ndash; <strong>Unit Price:</strong> ${Number(entry.unitPrice).toFixed(2)} &ndash; <strong>Total:</strong> ${(entry.quantity * Number(entry.unitPrice)).toFixed(2)}</p>
              {entry.notes && <p><strong>Notes:</strong> {entry.notes}</p>}
            </div>
          );
      default:
        return null;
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

      {showAlertModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-paleOregano rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold mb-4">{editingAlert ? 'Edit Alert' : 'Add Patient Alert'}</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-bold mb-1">Type</label>
                <select value={alertForm.type} onChange={e => setAlertForm(p => ({ ...p, type: e.target.value }))}
                  className="w-full p-2 border rounded">
                  <option value="BEHAVIOR">Behavior</option>
                  <option value="DRUG_INTERACTION">Drug Interaction</option>
                  <option value="MEDICAL">Medical</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Message *</label>
                <textarea value={alertForm.message} onChange={e => setAlertForm(p => ({ ...p, message: e.target.value }))}
                  className="w-full p-2 border rounded resize-none" rows="3" placeholder="Describe the alert..." />
              </div>
              {editingAlert && (
                <div className="flex items-center gap-2">
                  <input type="checkbox" checked={alertForm.active !== false}
                    onChange={e => setAlertForm(p => ({ ...p, active: e.target.checked }))} />
                  <label className="text-sm">Active</label>
                </div>
              )}
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => { setShowAlertModal(false); setEditingAlert(null); setAlertForm({ type: 'BEHAVIOR', message: '' }); }}
                className="flex-1 bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded text-sm">Cancel</button>
              <button onClick={submitAlert} disabled={!alertForm.message.trim()}
                className="flex-1 bg-brick hover:opacity-75 text-white px-4 py-2 rounded text-sm disabled:opacity-50">
                {editingAlert ? 'Update' : 'Add Alert'}
              </button>
            </div>
          </div>
        </div>
      )}

      <Navbar />

      <div className="p-6 bg-driedThyme min-h-screen">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center mb-4">
            <button onClick={() => navigate('/dashboard')} className="bg-paleOregano hover:opacity-75 px-4 py-2 rounded-md text-sm font-medium mr-4">
              ← Dashboard
            </button>
            <h1 className="text-3xl font-bold"> Patient name: {patient.name}</h1>
          </div>

          
          <div className="bg-paleOregano p-4 rounded-lg shadow mb-4 flex flex-wrap gap-4 text-sm">
            <span><strong>Species:</strong> {patient.species}</span>
            <span><strong>Breed:</strong> {patient.breed}</span>
            <span><strong>Sex:</strong> {patient.sex}</span>
            <span><strong>Age:</strong> {patient.age} yrs</span>
            <span><strong>Visit reason:</strong> {displayVisit?.reasonForVisit}</span>
            <span><strong>Check-in Time:</strong> {displayVisit ? new Date(displayVisit.checkinTime).toLocaleString() : 'N/A'}</span>
          </div>

          {/* Alerts */}
          {activeAlerts.length > 0 && (
            <div className="space-y-2 mb-4">
              {activeAlerts.map(alert => (
                <div key={alert.alertId} className="bg-red-100 border-l-4 border-red-500 p-3 rounded flex items-start justify-between">
                  <div>
                    <strong className="text-red-800">⚠ {alert.type}:</strong>
                    <span className="text-red-800 ml-1">{alert.message}</span>
                  </div>
                  {canView(['TECHNICIAN', 'VETERINARIAN', 'ADMIN']) && (
                    <div className="flex gap-3 ml-3 shrink-0">
                      <button onClick={() => openEditAlert(alert)} className="text-xs underline text-red-700 hover:text-red-900">Edit</button>
                      <button onClick={() => deleteAlert(alert.alertId)} className="text-xs underline text-red-700 hover:text-red-900">Remove</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {canView(['TECHNICIAN', 'VETERINARIAN', 'ADMIN']) && (
            <div className="mb-4">
              <button onClick={() => setShowAlertModal(true)}
                className="bg-red-600 hover:opacity-75 text-white px-3 py-1.5 rounded text-sm font-medium">
                + Add Patient Alert
              </button>
            </div>
          )}

          {/* Forms */}
          {activeVisit && (
          <div className="bg-paleOregano p-4 rounded-lg shadow mb-4">
            <h2 className="text-lg font-bold mb-3">Add Chart Entry</h2>
            <div className="space-y-3">

              {canView(['TECHNICIAN', 'VETERINARIAN', 'ADMIN']) && (
                <div>
                  <button onClick={() => setShowTechForm(p => !p)}
                    className="bg-brick hover:opacity-75 text-white px-3 py-1.5 rounded text-sm font-medium w-full text-left">
                    {showTechForm ? '▲' : '▼'} Tech Notes
                  </button>
                  {showTechForm && (
                    <div className="mt-2 p-3 border border-brick rounded space-y-2 bg-paleOregano">
                      <textarea placeholder="Observations" value={techNoteForm.obs}
                        onChange={e => setTechNoteForm(p => ({ ...p, obs: e.target.value }))}
                        className="w-full p-2 border rounded resize-none" rows="3" />
                      <div className="grid grid-cols-3 gap-2">
                        <input placeholder="Temp (°F)" type="number" value={techNoteForm.temp}
                          onChange={e => setTechNoteForm(p => ({ ...p, temp: e.target.value }))}
                          className="p-2 border rounded" />
                        <input placeholder="Weight (lbs)" type="number" value={techNoteForm.weightLbs}
                          onChange={e => setTechNoteForm(p => ({ ...p, weightLbs: e.target.value }))}
                          className="p-2 border rounded" />
                        <input placeholder="HR (bpm)" type="number" value={techNoteForm.heartRate}
                          onChange={e => setTechNoteForm(p => ({ ...p, heartRate: e.target.value }))}
                          className="p-2 border rounded" />
                      </div>
                      <button onClick={submitTechNote}
                        className="bg-brick hover:opacity-75 text-white px-4 py-2 rounded text-sm">
                        Save Tech Note
                      </button>
                    </div>
                  )}
                </div>
              )}

              {canView(['VETERINARIAN', 'ADMIN']) && (
                <div>
                  <button onClick={() => setShowVetForm(p => !p)}
                    className="bg-brick hover:opacity-75 text-white px-3 py-1.5 rounded text-sm font-medium w-full text-left">
                    {showVetForm ? '▲' : '▼'} Veterinarian Note
                  </button>
                  {showVetForm && (
                    <div className="mt-2 p-3 border border-brick rounded space-y-2 bg-paleOregano">
                      <textarea placeholder="Assessment" value={vetNoteForm.assessment}
                        onChange={e => setVetNoteForm(p => ({ ...p, assessment: e.target.value }))}
                        className="w-full p-2 border rounded resize-none" rows="3" />
                      <input placeholder="Diagnosis" value={vetNoteForm.diagnosis}
                        onChange={e => setVetNoteForm(p => ({ ...p, diagnosis: e.target.value }))}
                        className="w-full p-2 border rounded" />
                      <textarea placeholder="Treatment Plan" value={vetNoteForm.treatmentPlan}
                        onChange={e => setVetNoteForm(p => ({ ...p, treatmentPlan: e.target.value }))}
                        className="w-full p-2 border rounded resize-none" rows="3" />
                      <button onClick={submitVetNote}
                        className="bg-brick hover:opacity-75 text-white px-4 py-2 rounded text-sm">
                        Save Vet Note
                      </button>
                    </div>
                  )}
                </div>
              )}

              {canView(['VETERINARIAN', 'ADMIN']) && (
                <div>
                  <button onClick={() => setShowCarePlanForm(p => !p)}
                    className="bg-brick hover:opacity-75 text-white px-3 py-1.5 rounded text-sm font-medium w-full text-left">
                    {showCarePlanForm ? '▲' : '▼'} Care Plan Entry
                  </button>
                  {showCarePlanForm && (
                    <div className="mt-2 p-3 border border-brick rounded space-y-2 bg-paleOregano">
                      <textarea placeholder="Instructions" value={carePlanForm.instructions}
                        onChange={e => setCarePlanForm(p => ({ ...p, instructions: e.target.value }))}
                        className="w-full p-2 border rounded resize-none" rows="3" />
                      <button onClick={submitCarePlan} disabled={!carePlanForm.instructions.trim()}
                        className="bg-brick hover:opacity-75 text-white px-4 py-2 rounded text-sm disabled:opacity-50">
                        Save Care Plan Entry
                      </button>
                    </div>
                  )}
                </div>
              )}
              {canView(['TECHNICIAN', 'VETERINARIAN', 'ADMIN']) && (
                <div>
                  <button onClick={() => setShowMedsForm(p => !p)}
                    className="bg-brick hover:opacity-75 text-white px-3 py-1.5 rounded text-sm font-medium w-full text-left">
                    {showMedsForm ? '▲' : '▼'} Medication Administration
                  </button>
                  {showMedsForm && (
                    <div className="mt-2 p-3 border border-brick rounded space-y-2 bg-paleOregano">
                      <select value={medsForm.inventoryItemId}
                        onChange={e => setMedsForm(p => ({ ...p, inventoryItemId: e.target.value }))}
                        className="w-full p-2 border rounded">
                        <option value="">-- Select medication/vaccine --</option>
                        {inventoryItems.map(item => (
                          <option key={item.itemId} value={item.itemId} disabled={item.quantity === 0}>
                            {item.name} ({item.type}) — {item.quantity} {item.unit} remaining
                            {item.quantity === 0 ? ' [OUT OF STOCK]' : ''}
                          </option>
                        ))}
                      </select>
                      <input type="number" min="1" placeholder="Quantity" value={medsForm.quantity}
                        onChange={e => setMedsForm(p => ({...p, quantity: e.target.value}))}
                        className="w-full p-2 border rounded"/>
                      <input placeholder="Dosage (e.g. 250mg, 1 dose)" value={medsForm.dosage}
                        onChange={e => setMedsForm(p => ({ ...p, dosage: e.target.value }))}
                        className="w-full p-2 border rounded" />
                      <button onClick={submitMeds}
                        className="bg-brick hover:opacity-75 text-white px-4 py-2 rounded text-sm">
                        Save Administration
                      </button>
                    </div>
                  )}
                </div>
              )}
              {canView(['VETERINARIAN', 'ADMIN']) && (
                <div>
                  <button onClick={() => setShowProcedures(p => !p)}
                    className="bg-brick hover:opacity-75 text-white px-3 py-1.5 rounded text-sm font-medium w-full text-left">
                    {showProcedures ? '▲' : '▼'} Order Procedure
                  </button>
                  {showProcedures && (
                    <div className="mt-2 p-3 border border-brick rounded space-y-2 bg-paleOregano">
                      <select value={proceduresForm.procedureId}
                        onChange={e => setProceduresForm(p => ({ ...p, procedureId: e.target.value }))}
                        className="w-full p-2 border rounded">
                        <option value="">-- Select procedure --</option>
                        {procedures.map(proc => (
                          <option key={proc.procedureId} value={proc.procedureId}>
                            {proc.name} ({proc.type}) — ${Number(proc.price).toFixed(2)}
                          </option>
                        ))}
                      </select>
                      <input type="number" min="1" placeholder="Quantity" value={proceduresForm.quantity}
                        onChange={e => setProceduresForm(p => ({ ...p, quantity: e.target.value }))}
                        className="w-full p-2 border rounded" />
                      <input placeholder="Notes (optional)" value={proceduresForm.notes}
                        onChange={e => setProceduresForm(p => ({ ...p, notes: e.target.value }))}
                        className="w-full p-2 border rounded" />
                      <button onClick={submitOrder}
                        className="bg-brick hover:opacity-75 text-white px-4 py-2 rounded text-sm">
                        Place Order
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>)}
          
          {/* Appointments */}
            <div className="bg-paleOregano p-4 rounded-lg shadow mb-4">
              <h2 className="text-lg font-bold mb-3">
                Appointments ({allAppointments.length})
              </h2>
              {allAppointments.length === 0 ? (
                <p className="text-sm text-gray-500">No appointments on record.</p>
              ) : (
                <div className="space-y-2">
                  {allAppointments.map(appt => (
                    <div key={appt.appointmentId} className="flex items-center justify-between bg-white p-3 rounded border-l-4 border-driedThyme">
                      <div className="text-sm">
                        <p className="font-medium">{new Date(appt.appointmentTime).toLocaleString()}</p>
                        <p className="text-gray-600">{appt.visitType} — Dr. {appt.veterinarian?.firstName} {appt.veterinarian?.lastName}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        appt.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                        appt.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {appt.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>


          {/* Entry History */}
          <div className="bg-paleOregano p-4 rounded-lg shadow">
            <h2 className="text-lg font-bold mb-3">
              Visit History ({allVisits.length} {allVisits.length === 1 ? 'visit' : 'visits'})
            </h2>
            {allVisits.length === 0 ? (
              <p className="text-sm text-gray-500">No visits on record.</p>
            ) : (
              <div className="space-y-2">
                {allVisits.map((visit, index) => {
                  const isExpanded = index === 0
                    ? expandVisits[visit.visitId] !== false
                    : expandVisits[visit.visitId] === true;
                  const entries = [...(visit.chartEntries ?? [])].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
                  return (
                    <div key={visit.visitId}>
                      <button
                        onClick={() => setExpandVisits(prev => ({ ...prev, [visit.visitId]: !isExpanded }))}
                        className="bg-driedThyme hover:opacity-75 text-white px-3 py-1.5 rounded text-sm font-medium w-full text-left"
                      >
                        {isExpanded ? '▲' : '▼'} {new Date(visit.checkinTime).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} — {visit.reasonForVisit} ({entries.length} {entries.length === 1 ? 'entry' : 'entries'}) [{visit.status}]
                      </button>
                      {isExpanded && (
                        <div className="mt-2 space-y-2">
                          {entries.length === 0 ? (
                            <p className="text-sm text-gray-500 pl-3">No chart entries for this visit.</p>
                          ) : (
                            entries.map(renderChartEntry)
                          )}
                          {canView(['VETERINARIAN', 'ADMIN', 'RECEPTIONIST', 'OFFICE_MANAGER']) && (
                          <div className="pt-2 border-t border-gray-200 mt-2">
                            <button
                              onClick={() => navigate('/billing', { state: { patient, visit } })}
                              className="text-xs bg-brick hover:opacity-75 text-white px-3 py-1.5 rounded font-medium">
                              View / Generate Invoice
                            </button>
                          </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClinicalChart;