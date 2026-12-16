import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Select from 'react-select';
import api from '../api'; // Import the API
import Navbar from './Navbar';
import { useAuth } from '../AuthContext';

const Checkin = () => {
    const [patients, setPatients] = useState([]);
    const [clients, setClients] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [selectedClient, setSelectedClient] = useState(null);
    const [reason, setReason] = useState('');
    const [notification, setNotification] = useState(null);
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();

useEffect(() => {
    const fetchClients = async () => {
      const res = await api.get("/api/clients");
      setClients(res.data.map(c => ({
        value: c.clientId,  // Changed from c.id to c.clientId
        label: `${c.firstName} ${c.lastName}`,
        ...c
      })));
    };
    fetchClients();
}, []);

// Handle client passed via navigation state
useEffect(() => {
  if (location.state?.selectedClient) {
    // Find the client in the format expected by react-select
    const clientForSelect = {
      value: location.state.selectedClient.clientId,
      label: `${location.state.selectedClient.firstName} ${location.state.selectedClient.lastName}`,
      ...location.state.selectedClient
    };
    setSelectedClient(clientForSelect);
    // Clear the state to prevent it from persisting
    navigate('/checkin', { replace: true });
  }
}, [location.state, navigate]);

  useEffect(() => {
    if (selectedClient) {
      console.log("Selected client patients:", selectedClient.patients);
      setPatients(
        selectedClient.patients.map(p => {
          console.log("Mapping patient:", p);
          console.log("Patient patientId:", p.patientId);
          return {
            value: p.patientId,
            label: p.name,
            patientID: p.patientId, // Keep original field name
            id: p.patientId, // Also set as id for compatibility
            ...p
          };
        })
      );
    } else {
      setPatients([]);
    }
  }, [selectedClient]);

  const canView = (allowedRoles) => user && allowedRoles.includes(user.role);

  if (!canView(['RECEPTIONIST', 'ADMIN', 'TECHNICIAN'])) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="p-6 max-w-xl mx-auto bg-paleOregano rounded-lg shadow-lg mt-6 text-center">
          <h2 className="text-2xl font-semibold mb-4">Access Restricted</h2>
          <p>You do not have permission to check in patients.</p>
        </div>
      </div>
    );
  }

  const handleCheckIn = async () => {
    if (!selectedClient) {
      navigate("/add-client");
      return;
    }
    if (!selectedPatient) {
      navigate("/add-patient");
      return;
    }

    // Enhanced debug logging
    console.log("Selected Patient full object:", selectedPatient);
    console.log("Selected Patient keys:", Object.keys(selectedPatient));
    console.log("Patient ID (id):", selectedPatient.id);
    console.log("Patient ID (patientId):", selectedPatient.patientId);
    console.log("Client ID of selected patient:", selectedPatient.clientId);
    console.log("Patient value:", selectedPatient.value);

    const patientId = selectedPatient.patientId || selectedPatient.id || selectedPatient.value;
    console.log("Final patient ID to use:", patientId);
    
    if (!patientId) {
      setNotification({ type: 'error', message: 'Patient ID is missing. Please select a patient again.' });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    try {
      await api.post(
        `/api/patients/${patientId}/checkin`,
        { reason: reason },
        {
          headers: {
            "Content-Type": "application/json"
          }
        }
      );
      setNotification({ 
        type: 'success', 
        message: `${selectedPatient.label || selectedPatient.name} has been successfully checked in!`,
        persistent: true // Mark as persistent so it doesn't auto-hide
      });
      setReason("");
      setSelectedClient(null);
      setSelectedPatient(null);
    } catch (err) {
      console.error("Check-in failed", err);
      console.error("Error details:", err.response?.data);
      setNotification({ type: 'error', message: 'Check-in failed. Please try again.' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  const handleCheckInAnother = () => {
    setNotification(null);
    // Form is already reset, just clear the notification
  };

  const handleReturnToDashboard = () => {
    navigate('/dashboard');
  };
    return (
        <div className="min-h-screen">
            {/* Custom CSS for slide-down animation */}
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
            
            {/* Backdrop Overlay - only show for persistent success notifications */}
            {notification && notification.type === 'success' && notification.persistent && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-40"></div>
            )}
            
            {/* Notification Toast */}
            {notification && (
                <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 p-6 rounded-lg shadow-xl z-50 text-lg border-2 border-dashed border-white font-medium min-w-80 text-center transition-all duration-500 ease-out ${
                    notification.type === 'success' ? 'bg-driedThyme text-white' : 'bg-brick text-white'
                } animate-slideDown`}>
                    <div className="mb-4">{notification.message}</div>
                    {notification.type === 'success' && notification.persistent && (
                        <div className="flex gap-3 justify-center">
                            <button
                                onClick={handleCheckInAnother}
                                className="bg-paleOregano hover:opacity-75 text-shade-grown px-4 py-2 rounded-md text-sm font-medium"
                            >
                                Check-in Another Patient
                            </button>
                            <button
                                onClick={handleReturnToDashboard}
                                className="bg-white hover:opacity-75 text-driedThyme px-4 py-2 rounded-md text-sm font-medium"
                            >
                                Return to Dashboard
                            </button>
                        </div>
                    )}
                </div>
            )}
            
            <Navbar />
      <div className="p-6 max-w-xl mx-auto bg-paleOregano rounded-lg shadow-lg mt-6">
      <h2 className="text-2xl font-semibold mb-4">Patient Check-In</h2>

      <label className="block mb-2">Select Client:</label>
      <Select
        options={clients}
        value={selectedClient}
        onChange={setSelectedClient}
        placeholder="Search or select client"
      />

      {selectedClient && (
        <>
          <label className="block mt-4 mb-2">Select Patient:</label>
          <Select
            options={patients}
            value={selectedPatient}
            onChange={setSelectedPatient}
            placeholder="Search or select patient"
          />
        </>
      )}

      {selectedPatient && (
        <>
          <label className="block mt-4 mb-2">Reason for Visit:</label>
          <textarea
            className="w-full border p-2 rounded"
            value={reason}
            onChange={e => setReason(e.target.value)}
          />
          <button
            className="mt-2 w-full bg-driedThyme hover:opacity-75 text-white px-4 py-2 rounded-md text-sm font-medium"
            onClick={handleCheckIn}
          >
            Submit Check-In
          </button>
        </>
      )}
    </div>
    </div>
    )
  }
export default Checkin;
