import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api';
import Navbar from './Navbar';
import { useAuth } from '../AuthContext';
import { isValidEmail, isValidPhone } from '../utilities/validators';

const ViewClient = () => {
  const { user } = useAuth();
  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredClients, setFilteredClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [editFormData, setEditFormData] = useState({});
  const [saving, setSaving] = useState(false);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [alertText, setAlertText] = useState('');
  const [submittingAlert, setSubmittingAlert] = useState(false);
  const [showClientAlertNotification, setShowClientAlertNotification] = useState(false);
  const [showCheckinModal, setShowCheckinModal] = useState(false);
  const [checkinPatient, setCheckinPatient] = useState(null);
  const [checkinReason, setCheckinReason] = useState('');
  const [checkinLoading, setCheckinLoading] = useState(false);
  const [checkinNotification, setCheckinNotification] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const [editErrors, setEditErrors] = useState({});

  const canView = (allowedRoles) => user && allowedRoles.includes(user.role);

  // Fetch all clients on component mount
  useEffect(() => {
    fetchClients();
  }, []);
  // Check if a client was passed via navigation state
  useEffect(() => {
      if (location.state?.selectedClient) {
        setSelectedClient(location.state.selectedClient);
        // Clear the state to prevent it from persisting
        navigate('/clients', { replace: true });
      }
    }, [location.state, navigate]);

  // Filter clients based on search term
  useEffect(() => {
    if (searchTerm === '') {
      setFilteredClients(clients);
    } else {
      const term = searchTerm.toLowerCase();
      const fullName = (client)=> `${client.firstName} ${client.lastName}`.toLowerCase();
      const filtered = clients.filter(client =>
        client.firstName.toLowerCase().includes(term) ||
        client.lastName.toLowerCase().includes(term) ||
        fullName(client).includes(term) ||
        client.phoneNumber.includes(searchTerm)
      );
      setFilteredClients(filtered);
    }
  }, [searchTerm, clients]);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/clients');
      setClients(response.data);
      setFilteredClients(response.data);
    } catch (error) {
      console.error('Error fetching clients:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClientSelect = (client) => {
    setSelectedClient(client);
    // Reset edit state when selecting a new client
    setEditMode(false);
    setEditFormData({});
    
    // Show alert notification if client has alerts
    if (client.clientAlerts && client.clientAlerts.trim()) {
      setShowClientAlertNotification(true);
    }
  };

  const handleBackToList = () => {
    setSelectedClient(null);
    // Reset edit state when going back to list
    setEditMode(false);
    setEditFormData({});
  };

  const handleEditClick = () => {
    setEditFormData({
      firstName: selectedClient.firstName,
      lastName: selectedClient.lastName,
      email: selectedClient.email,
      phoneNumber: selectedClient.phoneNumber,
      address: selectedClient.address
    });
    setEditMode(true);
  };

  const handleEditCancel = () => {
    setEditMode(false);
    setEditFormData({});
    setEditErrors({});
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    if(!editFormData.firstName?.trim()) newErrors.firstName = "First name is required";
    if(!editFormData.lastName?.trim()) newErrors.lastName = "Last name is required";
    if(!editFormData.address?.trim()) newErrors.address = "Address is required";
    if(!editFormData.phoneNumber?.trim()) {
      newErrors.phoneNumber = "Phone number is required";
    }else if(!isValidPhone(editFormData.phoneNumber)){
      newErrors.phoneNumber = "Enter a valid phone number";
    }
    if(!editFormData.email?.trim()){
      newErrors.email = "Email is required";
    }else if(!isValidEmail(editFormData.email)){
      newErrors.email = "Enter a valid email address";
    }

    if(Object.keys(newErrors).length > 0){
      setEditErrors(newErrors);
      return;
    }
    setEditErrors({});

    setSaving(true);
    try{
      const response = await api.put(`/api/clients/${selectedClient.clientId}`, editFormData);
      setSelectedClient(response.data);
      setClients(prev => prev.map(client =>
        client.clientId === selectedClient.clientId ? response.data : client
      ));
      setEditMode(false);
      setEditFormData({});
      setEditErrors({});
    }catch (error){
      console.error('Error updated client: ', error);
      if(error.response?.status === 400 && typeof error.response.data === 'object') {
        setEditErrors(error.response.data);
      }else{
        console.error('Error response:', error.response?.data);
      }
    }finally{
        setSaving(false);
    }; 
  }

  const handleAddAlert = () => {
    setShowAlertModal(true);
    setAlertText('');
  };

  const handleAlertCancel = () => {
    setShowAlertModal(false);
    setAlertText('');
  };

  const handleAlertSubmit = async (e) => {
    e.preventDefault();
    
    if (!alertText.trim()) {
      alert('Please enter an alert message.');
      return;
    }
    
    setSubmittingAlert(true);
    
    try {
      console.log('Submitting alert for client ID:', selectedClient.clientId);
      console.log('Alert text:', alertText);
      
      // Create the alert with timestamp (same format as check-in notes)
      const timestamp = new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
      
      const alertWithTimestamp = `[${timestamp}] ${alertText.trim()}`;
      
      // Prepare the alert data - append to existing alerts or create new
      let updatedAlerts = '';
      if (selectedClient.clientAlerts && selectedClient.clientAlerts.trim()) {
        updatedAlerts = selectedClient.clientAlerts + '\n' + alertWithTimestamp;
      } else {
        updatedAlerts = alertWithTimestamp;
      }
      
      const response = await api.post(`/api/clients/${selectedClient.clientId}/alerts`, {
        clientAlerts: updatedAlerts
      });
      
      console.log('Alert response:', response.data);
      
      // Update the selected client with new alert data
      setSelectedClient(response.data);
      
      // Update the clients list
      setClients(prev => prev.map(client => 
        client.clientId === selectedClient.clientId ? response.data : client
      ));
      
      setShowAlertModal(false);
      setAlertText('');
      
      alert('Alert added successfully!');
      
    } catch (error) {
      console.error('Error adding alert:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      
      let errorMessage = 'Failed to add alert. ';
      if (error.response?.data?.message) {
        errorMessage += error.response.data.message;
      } else if (error.response?.status === 404) {
        errorMessage += 'Client not found.';
      } else if (error.response?.status === 400) {
        errorMessage += 'Invalid alert data provided.';
      } else {
        errorMessage += 'Please try again.';
      }
      
      alert(errorMessage);
    } finally {
      setSubmittingAlert(false);
    }
  };

  const handleDeleteAlert = async (indexToDelete) => {
    const alertLines = selectedClient.clientAlerts.split('\n'). filter(alert => alert.trim());
    const updatedAlerts = alertLines.filter((_, idx) => idx !== indexToDelete).join('\n');

    try{
      const response = await api.post(`/api/clients/${selectedClient.clientId}/alerts`,{
        clientAlerts: updatedAlerts
      });

      setSelectedClient(response.data);
      setClients(prev => prev.map(client => client.clientId === selectedClient.clientId ? response.data : client
      ));
    } catch (error){
      console.error('Error deleting alert:', error);
      alert('Failed to delete alert. Please try again.');
    }
  };

  const handleAcknowledgeClientAlert = () => {
    setShowClientAlertNotification(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-driedThyme flex items-center justify-center">
        <div className="bg-paleOregano p-6 rounded-lg shadow-xl">
          <h2 className="text-xl mb-4">Loading clients...</h2>
        </div>
      </div>
    );
  }
  const handlePatientSelect = (patient) => {
    navigate('/patients', { state: { selectedPatient: patient } });
  };

  const handleQuickCheckin = (patient) => {
    setCheckinPatient(patient);
    setShowCheckinModal(true);
  };

  const handleCheckinSubmit = async () => {
    if (!checkinReason.trim()) {
      setCheckinNotification({ type: 'error', message: 'Please enter a reason for the visit.' });
      setTimeout(() => setCheckinNotification(null), 3000);
      return;
    }

    setCheckinLoading(true);
    try {
      await api.post(
        `/api/patients/${checkinPatient.patientId}/checkin`,
        { reason: checkinReason },
        {
          headers: {
            "Content-Type": "application/json"
          }
        }
      );
      
      setCheckinNotification({ 
        type: 'success', 
        message: `${checkinPatient.name} has been successfully checked in!`
      });
      
      // Reset form and close modal
      setCheckinReason('');
      setShowCheckinModal(false);
      setCheckinPatient(null);
      
      // Auto-hide success notification after 5 seconds
      setTimeout(() => setCheckinNotification(null), 5000);
      
    } catch (err) {
      console.error("Check-in failed", err);
      setCheckinNotification({ type: 'error', message: 'Check-in failed. Please try again.' });
      setTimeout(() => setCheckinNotification(null), 3000);
    } finally {
      setCheckinLoading(false);
    }
  };

  const handleCheckinCancel = () => {
    setShowCheckinModal(false);
    setCheckinReason('');
    setCheckinPatient(null);
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Main Content */}
      <div className="p-6 bg-driedThyme min-h-screen">
        {!selectedClient ? (
          // Client List View
          <div className="max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-3xl font-bold">Client Search</h1>
              
              {canView(['RECEPTIONIST', 'ADMIN', 'TECHNICIAN', 'VETERINARIAN']) && (
                <button 
                  onClick={() => navigate("/add-client")}
                  className="bg-driedThyme hover:opacity-75 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  Add New Client
                </button>
              )}
            </div>

            {/* Search Bar */}
            <div className="bg-paleOregano p-4 rounded-lg shadow-md mb-6">
              <input
                type="text"
                placeholder="Search clients by name or phone number"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-driedThyme"
              />
            </div>

            {/* Results Count */}
            <div className="mb-4">
              <p className="text-lg font-semibold">
                {filteredClients.length} client{filteredClients.length !== 1 ? 's' : ''} found
              </p>
            </div>

            {/* Client Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredClients.map((client) => (
                <div key={client.clientId} className="bg-paleOregano p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                  <div className="mb-3">
                    <h3 className="text-xl font-bold">{client.firstName} {client.lastName}</h3>
                  </div>
                  <div className="space-y-2 text-sm">
                    <p><strong>Email:</strong> {client.email}</p>
                    <p><strong>Phone:</strong> {client.phoneNumber}</p>
                    <p><strong>Address:</strong> {client.address}</p>
                    {client.patients && (
                      <p><strong>Pets:</strong> {client.patients.length} patient{client.patients.length !== 1 ? 's' : ''}</p>
                    )}
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => handleClientSelect(client)}
                      className="bg-driedThyme hover:opacity-75 text-white px-3 py-2 rounded text-sm font-medium flex-1"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {filteredClients.length === 0 && searchTerm && (
              <div className="text-center py-8">
                <p className="text-lg">No clients found matching "{searchTerm}"</p>
                <p className="text-sm mt-2">Try a different search term or add a new client.</p>
              </div>
            )}
          </div>
        ) : (
          // Client Detail View
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center mb-6">
              <button
                onClick={handleBackToList}
                className="bg-paleOregano hover:opacity-75 px-4 py-2 rounded-md text-sm font-medium mr-4"
              >
                ← Back to List
              </button>
              <h1 className="text-3xl font-bold">Client Details</h1>
            </div>

            {/* Page-Level Alert Banner */}
            {selectedClient.clientAlerts && selectedClient.clientAlerts.trim() && (
              <div className="mb-6 bg-red-100 border-l-4 border-r-4 border-red-500 p-4 rounded-lg shadow-md">
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-500 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3 flex-1">
                    <h3 className="text-sm font-bold text-red-800">
                      ⚠️ Client Alert{selectedClient.clientAlerts.split('\n').filter(alert => alert.trim()).length > 1 ? 's' : ''} on File
                    </h3>
                    <div className="mt-2 text-sm text-red-700">
                      <p className="font-medium">This client has important alert{selectedClient.clientAlerts.split('\n').filter(alert => alert.trim()).length > 1 ? 's' : ''} - please review before proceeding.</p>
                      <p className="text-xs mt-1 text-red-600">See full alert details in the Client Alerts section below.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-paleOregano p-6 rounded-lg shadow-md">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  {!editMode ? (
                    // Display Mode
                    <>
                      <h2 className="text-2xl font-bold mb-4">{selectedClient.firstName} {selectedClient.lastName}</h2>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-sm font-bold text-shade-grown">Email</label>
                          <p className="text-lg">{selectedClient.email}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-shade-grown">Phone</label>
                          <p className="text-lg">{selectedClient.phoneNumber}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-shade-grown">Address</label>
                          <p className="text-lg">{selectedClient.address}</p>
                        </div>
                      </div>
                    </>
                  ) : (
                    // Edit Mode
                    <>
                      <h2 className="text-2xl font-bold mb-4">Edit Client Information</h2>
                      <form onSubmit={handleEditSubmit} noValidate className="space-y-4">
                        <div>
                          <label className="block text-sm font-bold text-shade-grown mb-1">First Name</label>
                          <input
                            type="text"
                            name="firstName"
                            value={editFormData.firstName}
                            onChange={handleEditChange}
                            className="w-full border p-2 rounded-md"
                            required
                          />
                          {editErrors.firstName && <p className="text-brick text-sm mt-1">{editErrors.firstName}</p>}

                        </div>
                        <div>
                          <label className="block text-sm font-bold text-shade-grown mb-1">Last Name</label>
                          <input
                            type="text"
                            name="lastName"
                            value={editFormData.lastName}
                            onChange={handleEditChange}
                            className="w-full border p-2 rounded-md"
                            required
                          />
                          {editErrors.lastName && <p className="text-brick text-sm mt-1">{editErrors.lastName}</p>}

                        </div>
                        <div>
                          <label className="block text-sm font-bold text-shade-grown mb-1">Email</label>
                          <input
                            type="email"
                            name="email"
                            value={editFormData.email}
                            onChange={handleEditChange}
                            className="w-full border p-2 rounded-md"
                            required
                          />
                          {editErrors.email && <p className="text-brick text-sm mt-1">{editErrors.email}</p>}

                        </div>
                        <div>
                          <label className="block text-sm font-bold text-shade-grown mb-1">Phone</label>
                          <input
                            type="text"
                            name="phoneNumber"
                            value={editFormData.phoneNumber}
                            onChange={handleEditChange}
                            className="w-full border p-2 rounded-md"
                            required
                          />
                          {editErrors.phoneNumber && <p className="text-brick text-sm mt-1">{editErrors.phoneNumber}</p>}

                        </div>
                        <div>
                          <label className="block text-sm font-bold text-shade-grown mb-1">Address</label>
                          <textarea
                            name="address"
                            value={editFormData.address}
                            onChange={handleEditChange}
                            className="w-full border p-2 rounded-md"
                            rows="3"
                            required
                          />
                          {editErrors.address && <p className="text-brick text-sm mt-1">{editErrors.address}</p>}

                        </div>
                        <div className="flex space-x-2 pt-4">
                          <button
                            type="submit"
                            disabled={saving}
                            className={`flex-1 ${saving ? 'bg-gray-400' : 'bg-driedThyme hover:opacity-75'} text-white px-4 py-2 rounded-md text-sm font-medium`}
                          >
                            {saving ? 'Saving...' : 'Save Changes'}
                          </button>
                          <button
                            type="button"
                            onClick={handleEditCancel}
                            disabled={saving}
                            className={`flex-1 ${saving ? 'bg-gray-300' : 'bg-gray-500 hover:opacity-75'} text-white px-4 py-2 rounded-md text-sm font-medium`}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    </>
                  )}
                </div>

                <div>
                  <h3 className="text-xl font-bold mb-4">Actions</h3>
                  <div className="space-y-3">
                    {!editMode && (
                      <button 
                        onClick={handleEditClick}
                        className="w-full bg-driedThyme hover:opacity-75 text-white px-4 py-2 rounded-md text-sm font-medium"
                      >
                        Edit Client Info
                      </button>
                    )}
                    
                    {canView(['RECEPTIONIST', 'ADMIN', 'TECHNICIAN', 'VETERINARIAN']) && (
                      <button 
                        onClick={() => navigate("/add-patient", { state: { selectedClient: selectedClient } })}
                        className="w-full bg-driedThyme hover:opacity-75 text-white px-4 py-2 rounded-md text-sm font-medium"
                      >
                        Add New Patient
                      </button>
                    )}
                    {canView(['RECEPTIONIST', 'ADMIN', 'TECHNICIAN']) && (
                    <button 
                      onClick={() => navigate("/checkin", { state: { selectedClient: selectedClient } })}
                      className="w-full bg-driedThyme hover:opacity-75 text-white px-4 py-2 rounded-md text-sm font-medium"
                    >
                      Check-in Patient
                    </button>
                    )}
                    <button 
                      onClick={handleAddAlert}
                      className="w-full bg-brick hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                    >
                      Add Alert
                    </button>
                  </div>
                </div>
              </div>

              {/* Client Alerts Section - Only show if alerts exist */}
              {selectedClient.clientAlerts && selectedClient.clientAlerts.trim() && (
                <div className="mt-6">
                  <h3 className="text-xl font-bold mb-4 text-brick">Client Alerts</h3>
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="space-y-2">
                      {selectedClient.clientAlerts.split('\n').filter(alert => alert.trim()).map((alert, index) => (
                        <div key={index} className="text-sm text-red-800 bg-red-100 p-2 rounded border-l-4 border-red-400 flex justify-between items-center">
                          <span>{alert.trim()}</span>
                          <button
                            onClick={() => handleDeleteAlert(index)}
                            className="ml-3 text-red-600 hover:text-red-900 font-bold"
                            title="Delete alert"
                          >
                            Delete Alert
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Patients Section */}
              {selectedClient.patients && selectedClient.patients.length > 0 && (
                <div className="mt-8">
                  <h3 className="text-xl font-bold mb-4">Patients ({selectedClient.patients.length})</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {selectedClient.patients.map((patient) => (
                      <div key={patient.patientId} className="bg-driedThyme p-4 rounded-lg shadow-lg">
                        <div className="mb-3">
                          <h4 className="font-bold text-white text-lg">{patient.name}</h4>
                        </div>
                        
                        <div className="space-y-1 mb-4">
                          <p className="text-white text-sm"><strong>Species:</strong> {patient.species}</p>
                          <p className="text-white text-sm"><strong>Breed:</strong> {patient.breed}</p>
                          <p className="text-white text-sm"><strong>Age:</strong> {patient.age} years</p>
                          {patient.weight && (
                            <p className="text-white text-sm"><strong>Weight:</strong> {patient.weight} lbs</p>
                          )}
                          {patient.color && (
                            <p className="text-white text-sm"><strong>Color:</strong> {patient.color}</p>
                          )}
                        </div>
                        
                        <div className="space-y-2">
                          <button 
                            onClick={() => handlePatientSelect(patient)} 
                            className="w-full bg-paleOregano hover:opacity-75 text-shade-grown px-3 py-2 rounded-md text-sm font-medium"
                          >
                            View Details
                          </button>
                          
                          {canView(['RECEPTIONIST', 'ADMIN', 'TECHNICIAN']) && (
                            <button 
                              onClick={() => handleQuickCheckin(patient)}
                              className="w-full bg-brick hover:opacity-75 text-white px-3 py-2 rounded-md text-sm font-medium"
                            >
                              Quick Check-in
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* No Patients Message */}
              {selectedClient.patients && selectedClient.patients.length === 0 && (
                <div className="mt-8 text-center py-8 bg-driedThyme rounded-lg">
                  <p className="text-lg text-white font-medium mb-4">No patients registered for this client yet.</p>
                  <button 
                    onClick={() => navigate("/add-patient", { state: { selectedClient: selectedClient } })}
                    className="bg-paleOregano hover:opacity-75 text-white px-6 py-3 rounded-md text-sm font-medium"
                  >
                    Add First Patient
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Check-in Notification Toast */}
      {checkinNotification && (
        <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 p-4 rounded-lg shadow-xl z-50 text-lg font-medium min-w-80 text-center transition-all duration-500 ease-out ${
          checkinNotification.type === 'success' ? 'bg-driedThyme text-white' : 'bg-brick text-white'
        }`}>
          {checkinNotification.message}
        </div>
      )}

      {/* Check-in Modal */}
      {showCheckinModal && checkinPatient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-paleOregano rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="text-xl font-bold mb-4">Check-in {checkinPatient.name}</h3>
              
              <div className="mb-4">
                <label className="block text-sm font-bold text-shade-grown mb-2">
                  Reason for Visit *
                </label>
                <textarea
                  value={checkinReason}
                  onChange={(e) => setCheckinReason(e.target.value)}
                  placeholder="Enter the reason for today's visit..."
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-driedThyme resize-none"
                  rows="4"
                  disabled={checkinLoading}
                />
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={handleCheckinCancel}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-md text-sm font-medium"
                  disabled={checkinLoading}
                >
                  Cancel
                </button>
                <button
                  onClick={handleCheckinSubmit}
                  className="flex-1 bg-brick hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50"
                  disabled={checkinLoading || !checkinReason.trim()}
                >
                  {checkinLoading ? 'Checking in...' : 'Check-in Patient'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Client Alert Notification Modal */}
      {showClientAlertNotification && selectedClient && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg mx-4 shadow-2xl">
            <div className="flex items-start mb-4">
              <div className="flex-shrink-0">
                <svg className="h-8 w-8 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3 flex-1">
                <h3 className="text-lg font-bold text-red-800 mb-2">
                  ⚠️ IMPORTANT CLIENT ALERT{selectedClient.clientAlerts.split('\n').filter(alert => alert.trim()).length > 1 ? 'S' : ''}
                </h3>
                <p className="text-sm text-red-700 font-medium mb-4">
                  {selectedClient.firstName} {selectedClient.lastName} has the following alert{selectedClient.clientAlerts.split('\n').filter(alert => alert.trim()).length > 1 ? 's' : ''} on their account:
                </p>
              </div>
            </div>
            
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 max-h-60 overflow-y-auto">
              <div className="space-y-3">
                {selectedClient.clientAlerts.split('\n').filter(alert => alert.trim()).map((alert, index) => (
                  <div key={index} className="text-sm text-red-800 bg-red-100 p-3 rounded border-l-4 border-red-400">
                    {alert.trim()}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-6">
              <p className="text-sm text-yellow-800">
                <strong>Please review these alerts before proceeding with any services.</strong>
              </p>
            </div>
            
            <div className="flex justify-center">
              <button
                onClick={handleAcknowledgeClientAlert}
                className="px-6 py-3 bg-brick text-white rounded-lg hover:bg-red-700 transition-colors font-medium text-base"
              >
                I Acknowledge These Alerts
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Alert Modal */}
      {showAlertModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-bold text-shade-grown mb-4">Add Client Alert</h3>
            
            <form onSubmit={handleAlertSubmit}>
              <div className="mb-4">
                <label htmlFor="alertText" className="block text-sm font-medium text-shade-grown mb-2">
                  Alert Message *
                </label>
                <textarea
                  id="alertText"
                  value={alertText}
                  onChange={(e) => setAlertText(e.target.value)}
                  placeholder="Enter alert message (e.g., 'Client requires extra assistance with large dogs', 'Payment issues - cash only', etc.)"
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-driedThyme focus:border-transparent"
                  disabled={submittingAlert}
                  required
                />
              </div>
              
              <div className="text-sm text-gray-600 mb-4">
                <p>Alert will be timestamped and stored with client record.</p>
              </div>
              
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={handleAlertCancel}
                  className="px-4 py-2 text-shade-grown bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
                  disabled={submittingAlert}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brick text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={submittingAlert || !alertText.trim()}
                >
                  {submittingAlert ? (
                    <span className="flex items-center">
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Adding...
                    </span>
                  ) : (
                    'Add Alert'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewClient;
