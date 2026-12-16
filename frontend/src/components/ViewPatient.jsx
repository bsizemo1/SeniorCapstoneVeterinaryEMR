import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api';
import Navbar from './Navbar';
import { useAuth } from '../AuthContext';

const ViewPatient = () => {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCheckinModal, setShowCheckinModal] = useState(false);
  const [checkinReason, setCheckinReason] = useState('');
  const [checkinLoading, setCheckinLoading] = useState(false);
  const [notification, setNotification] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editFormData, setEditFormData] = useState({});
  const navigate = useNavigate();
  const location = useLocation();
  const [editErrors, setEditErrors] = useState({});


  const canView = (allowedRoles) => user && allowedRoles.includes(user.role);

  
  useEffect(() => {
    if (location.state?.selectedPatient) {
      setSelectedPatient(location.state.selectedPatient);
      
      navigate('/patients', { replace: true });
    }
  }, [location.state, navigate]);

  
  useEffect(() => {
    fetchPatientsAndClients();
  }, []);

  
  useEffect(() => {
    if (searchTerm === '') {
      setFilteredPatients(patients);
    } else {
      const filtered = patients.filter(patient => {
        const client = clients.find(c => c.clientId === patient.clientId);
        return (
          patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          patient.species.toLowerCase().includes(searchTerm.toLowerCase()) ||
          patient.breed.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (client && client.firstName.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (client && client.lastName.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (client && client.email.toLowerCase().includes(searchTerm.toLowerCase()))
        );
      });
      
     
      const sortedFiltered = filtered.sort((a, b) => 
        a.name.toLowerCase().localeCompare(b.name.toLowerCase())
      );
      
      setFilteredPatients(sortedFiltered);
    }
  }, [searchTerm, patients, clients]);

  const fetchPatientsAndClients = async () => {
    try {
      setLoading(true);
      
      const [patientsResponse, clientsResponse] = await Promise.all([
        api.get('/api/patients'),
        api.get('/api/clients')
      ]);
      
      console.log('Patients API response:', patientsResponse.data);
      console.log('Clients API response:', clientsResponse.data);
      
  
      if (patientsResponse.data && patientsResponse.data.length > 0) {
        console.log('First patient structure:', patientsResponse.data[0]);
        console.log('Patient clientId:', patientsResponse.data[0].clientId);
      }
      

      const sortedPatients = patientsResponse.data.sort((a, b) => 
        a.name.toLowerCase().localeCompare(b.name.toLowerCase())
      );
      
      setPatients(sortedPatients);
      setClients(clientsResponse.data);
      setFilteredPatients(sortedPatients);
      
    } catch (error) {
      console.error('Error fetching patients and clients:', error);
    } finally {
      setLoading(false);
    }
  };


    const handleEditClick = () => {
    setEditFormData({
        name: selectedPatient.name,
        species: selectedPatient.species,
        breed: selectedPatient.breed,
        sex: selectedPatient.sex,
        age: selectedPatient.age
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
  if (!editFormData.name?.trim()) newErrors.name = "Name is required";
  if (!editFormData.species?.trim()) newErrors.species = "Species is required";
  if (!editFormData.breed?.trim()) newErrors.breed = "Breed is required";
  if(!editFormData.sex?.trim()) newErrors.sex = "Sex is required";
  if (editFormData.age === "" || editFormData.age === null || editFormData.age === undefined) {
    newErrors.age = "Age is required";
  } else if (isNaN(editFormData.age) || Number(editFormData.age) < 0) {
    newErrors.age = "Age must be a non-negative number";
  }

  if (Object.keys(newErrors).length > 0) {
    setEditErrors(newErrors);
    return;
  }
  setEditErrors({});

  try {
    const payload = { ...editFormData, age: Number(editFormData.age) };
    const response = await api.put(`/api/patients/${selectedPatient.patientId}`, payload);

    setSelectedPatient(response.data);
    setPatients(prevPatients =>
      prevPatients.map(patient =>
        patient.patientId === selectedPatient.patientId ? response.data : patient
      )
    );
    setFilteredPatients(prevFiltered =>
      prevFiltered.map(patient =>
        patient.patientId === selectedPatient.patientId ? response.data : patient
      )
    );

    setNotification({ type: 'success', message: `${editFormData.name}'s information has been updated successfully!` });
    setEditMode(false);
    setEditFormData({});
    setEditErrors({});
    setTimeout(() => setNotification(null), 5000);

  } catch (error) {
    console.error('Error updating patient:', error);
    if (error.response?.status === 400 && typeof error.response.data === 'object') {
      setEditErrors(error.response.data);
    } else {
      setNotification({ type: 'error', message: 'Failed to update patient information. Please try again.' });
      setTimeout(() => setNotification(null), 3000);
    }
  }
};



  const getClientForPatient = (patient) => {
    return clients.find(client => client.clientId === patient.clientId);
  };

  const handlePatientSelect = (patient) => {
  
    setEditMode(false);
    setEditFormData({});
    setSelectedPatient(patient);
  };

  const handleBackToList = () => {

    setEditMode(false);
    setEditFormData({});
    setSelectedPatient(null);
  };

  const handleClientSelect = (client) => {
    navigate('/clients', { state: { selectedClient: client } });
  };
  
  const handleCheckin = (patient) => {
    setShowCheckinModal(true);
  };

  const handleCheckinSubmit = async () => {
    if (!checkinReason.trim()) {
      setNotification({ type: 'error', message: 'Please enter a reason for the visit.' });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    setCheckinLoading(true);
    try {
      await api.post(
        `/api/patients/${selectedPatient.patientId}/checkin`,
        { reason: checkinReason },
        {
          headers: {
            "Content-Type": "application/json"
          }
        }
      );
      
      setNotification({ 
        type: 'success', 
        message: `${selectedPatient.name} has been successfully checked in!`
      });
      
      setCheckinReason('');
      setShowCheckinModal(false);
      
      setTimeout(() => setNotification(null), 5000);
      
    } catch (err) {
      console.error("Check-in failed", err);
      setNotification({ type: 'error', message: 'Check-in failed. Please try again.' });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setCheckinLoading(false);
    }
  };

  const handleCheckinCancel = () => {
    setShowCheckinModal(false);
    setCheckinReason('');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-driedThyme flex items-center justify-center">
        <div className="bg-paleOregano p-6 rounded-lg shadow-xl">
          <h2 className="text-xl mb-4">Loading patients...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <style jsx>{`
        @keyframes slideDown {
          from {
            transform: translateX(-50%) translateY(-100%);
            opacity: 0;
          }
          to {
            transform: translateX(-50%) translateY(0);
            opacity: 1;
          }
        }
        .animate-slideDown {
          animation: slideDown 0.5s ease-out;
        }
      `}</style>
      
      {/* Notification Toast */}
      {notification && (
        <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 p-4 rounded-lg shadow-xl z-50 text-lg font-medium min-w-80 text-center transition-all duration-500 ease-out ${
          notification.type === 'success' ? 'bg-driedThyme text-white' : 'bg-brick text-white'
        } animate-slideDown`}>
          {notification.message}
        </div>
      )}

      {/* Check-in Modal */}
      {showCheckinModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-paleOregano rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="text-xl font-bold mb-4">Check-in {selectedPatient?.name}</h3>
              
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

      <Navbar />

      {/* Main Content */}
      <div className="p-6 bg-driedThyme min-h-screen">
        {!selectedPatient ? (
          <div className="max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-3xl font-bold">Patient Search</h1>
              
              {canView(['RECEPTIONIST', 'ADMIN', 'TECHNICIAN', 'VETERINARIAN']) && (
                <button 
                  onClick={() => navigate("/add-patient")}
                  className="bg-driedThyme hover:opacity-75 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  Add New Patient
                </button>
              )}
            </div>

            {/* Search Bar */}
            <div className="bg-paleOregano p-4 rounded-lg shadow-md mb-6">
              <input
                type="text"
                placeholder="Search patients by name, species, breed, or owner..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-driedThyme"
              />
            </div>

            {/* Results Count */}
            <div className="mb-4">
              <p className="text-lg font-semibold">
                {filteredPatients.length} patient{filteredPatients.length !== 1 ? 's' : ''} found
              </p>
            </div>

            {/* Patient Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPatients.map((patient) => {
                const client = getClientForPatient(patient);
                return (
                  <div key={patient.patientId} className="bg-paleOregano p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                    <div className="mb-3">
                      <h3 className="text-xl font-bold">{patient.name}</h3>
                      <div className="text-sm">
                        <p><strong>Species: {patient.species}</strong></p>
                        <p><strong>Breed: {patient.breed}</strong></p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      
                      {client && (
                        <p><strong>Owner:</strong> {client.firstName} {client.lastName}</p>
                      )}
                      {client && (
                        <p><strong>Contact:</strong> {client.phoneNumber}</p>
                      )}
                      
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() => handlePatientSelect(patient)}
                        className="bg-driedThyme hover:opacity-75 text-white px-3 py-2 rounded text-sm font-medium flex-1"
                      >
                        View Details
                      </button>
                      
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredPatients.length === 0 && searchTerm && (
              <div className="text-center py-8">
                <p className="text-lg">No patients found matching "{searchTerm}"</p>
                <p className="text-sm mt-2">Try a different search term or add a new patient.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center mb-6">
              <button
                onClick={handleBackToList}
                className="bg-paleOregano hover:opacity-75 px-4 py-2 rounded-md text-sm font-medium mr-4"
              >
                ← Back to List
              </button>
              <h1 className="text-3xl font-bold">Patient Details</h1>
            </div>

            <div className="bg-paleOregano p-6 rounded-lg shadow-md">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  {!editMode ? (
                    <>
                      <h2 className="text-2xl font-bold mb-4">{selectedPatient.name}</h2>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-sm font-bold text-shade-grown">Species</label>
                          <p className="text-lg">{selectedPatient.species}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-shade-grown">Breed</label>
                          <p className="text-lg">{selectedPatient.breed}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-shade-grown">Sex</label>
                          <p className="text-lg">{selectedPatient.sex}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-shade-grown">Age</label>
                          <p className="text-lg">{selectedPatient.age} years old</p>
                        </div>
                        
                        {selectedPatient.visits && selectedPatient.visits.length > 0 && (
                          <div>
                            <label className="block text-sm font-bold text-shade-grown">Visit History</label>
                            <div className="bg-driedThyme text-white p-3 rounded mt-1">
                              <ul className="list-disc list-inside text-sm space-y-1">
                                {[...selectedPatient.visits]
                                  .sort((a, b) => new Date(b.checkinTime) - new Date(a.checkinTime))
                                  .map((visit) => (
                                    <li key={visit.visitId}>
                                      [{new Date(visit.checkinTime).toLocaleString()}] {visit.reasonForVisit} — {visit.status}
                                      {visit.checkoutTime && ` (checked out ${new Date(visit.checkoutTime).toLocaleString()})`}
                                    </li>
                                  ))}
                              </ul>
                            </div>
                          </div>
                        )}

                      </div>
                    </>
                  ) : (
                    <>
                      <h2 className="text-2xl font-bold mb-4">Edit Patient Information</h2>
                      <form onSubmit={handleEditSubmit} noValidate className="space-y-4">
                        <div>
                          <label className="block text-sm font-bold text-shade-grown mb-1">Name *</label>
                          <input
                            type="text"
                            name="name"
                            value={editFormData.name || ''}
                            onChange={handleEditChange}
                            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:border-driedThyme"
                            required
                          />
                          {editErrors.name && <p className="text-brick text-sm mt-1">{editErrors.name}</p>}
                        </div>
                        
                        <div>
                          <label className="block text-sm font-bold text-shade-grown mb-1">Species *</label>
                          <input
                            type="text"
                            name="species"
                            value={editFormData.species || ''}
                            onChange={handleEditChange}
                            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:border-driedThyme"
                            required
                          />
                          {editErrors.species && <p className="text-brick text-sm mt-1">{editErrors.species}</p>}
                        </div>
                        
                        <div>
                          <label className="block text-sm font-bold text-shade-grown mb-1">Breed *</label>
                          <input
                            type="text"
                            name="breed"
                            value={editFormData.breed || ''}
                            onChange={handleEditChange}
                            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:border-driedThyme"
                            required
                          />
                          {editErrors.breed && <p className="text-brick text-sm mt-1">{editErrors.breed}</p>}
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-shade-grown mb-1">Sex *</label>
                          <select
                            name="sex"
                            value={editFormData.sex || ''}
                            onChange={handleEditChange}
                            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:border-driedThyme"
                            required
                          >
                            <option value="">Select Sex</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                          </select>
                          {editErrors.sex && <p className="text-brick text-sm mt-1">{editErrors.sex}</p>}
                        </div>
                        
                        <div>
                          <label className="block text-sm font-bold text-shade-grown mb-1">Age *</label>
                          <input
                            type="number"
                            name="age"
                            value={editFormData.age || ''}
                            onChange={handleEditChange}
                            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:border-driedThyme"
                            min="0"
                            required
                          />
                          {editErrors.age && <p className="text-brick text-sm mt-1">{editErrors.age}</p>}
                        </div>
                        
                        <div className="flex gap-3 pt-4">
                          <button
                            type="button"
                            onClick={handleEditCancel}
                            className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-md text-sm font-medium"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="flex-1 bg-driedThyme hover:opacity-75 text-white px-4 py-2 rounded-md text-sm font-medium"
                          >
                            Save Changes
                          </button>
                        </div>
                      </form>
                    </>
                  )}
                </div>

                <div>
                  <h3 className="text-xl font-bold mb-4">Actions</h3>
                  <div className="space-y-3">
                    {!editMode ? (
                      <button onClick={handleEditClick} className="w-full bg-driedThyme hover:opacity-75 text-white px-4 py-2 rounded-md text-sm font-medium">
                        Edit Patient Info
                      </button>
                    ) : (
                      <div className="bg-gray-100 p-3 rounded-md">
                        <p className="text-sm text-gray-600">Complete or cancel editing to access other actions.</p>
                      </div>
                    )}
                    {!editMode && canView(['RECEPTIONIST', 'TECHNICIAN', 'VETERINARIAN', 'ADMIN']) && (() => {
                      const visits = selectedPatient.visits;
                      if(!visits || visits.length === 0) return null;
                      const recentVisit = [...visits].sort((a, b) => new Date(b.checkinTime) - new Date(a.checkinTime))[0];
                      return (
                        <button
                          onClick={() => navigate('/clinical-chart', { state: { patient: selectedPatient, recentVisit } })}
                          className="w-full bg-driedThyme hover:opacity-75 text-white px-4 py-2 rounded-md text-sm font-medium"
                        >
                          View Patient Chart
                        </button>
                      )
                    })()}
                    {!editMode && canView(['RECEPTIONIST', 'ADMIN', 'TECHNICIAN','VETERINARIAN']) && (
                      <button 
                        onClick={() => handleCheckin(selectedPatient)}
                        className="w-full bg-brick hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                      >
                        Check-in Patient
                      </button>
                    )}
                    
                  </div>

                  {/* Owner Information */}
                  {!editMode && (() => {
                    const client = getClientForPatient(selectedPatient);
                    return client ? (
                      <div className="mt-6">
                        <h4 className="text-lg font-bold mb-3">Owner Information</h4>
                        <div className="bg-driedThyme p-4 rounded-lg text-white">
                          <p className="font-semibold">{client.firstName} {client.lastName}</p>
                          <p className="text-sm">{client.email}</p>
                          <p className="text-sm">{client.phoneNumber}</p>
                          <p className="text-sm">{client.address}</p>
                          <button 
                            onClick={() => handleClientSelect(client)}
                            className="mt-2 w-full bg-paleOregano hover:opacity-75 text-white px-4 py-2 rounded-md text-sm font-medium"
                          >
                            View Owner Details
                          </button>
                        </div>
                      </div>
                    ) : null;
                  })()}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewPatient;
