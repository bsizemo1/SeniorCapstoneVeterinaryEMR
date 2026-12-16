import React, {useState, useEffect} from "react";
import { useNavigate } from "react-router-dom";
import api from '../api';
import Navbar from "./Navbar";
import { useAuth } from "../AuthContext";


const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
    const [clientCount, setClientCount] = useState(0);
    const [patientCount, setPatientCount] = useState(0);
    const [patients, setPatients] = useState([]);
    const [expandedNotes, setExpandedNotes] = useState({});
    const [showCheckoutConfirm, setShowCheckoutConfirm] = useState(false);
    const [patientToCheckout, setPatientToCheckout] = useState(null);

    const canView = (allowedRoles) => user && allowedRoles.includes(user.role);
    useEffect(() => {
        const fetchCounts = async () => {
            try {
                console.log("Fetching counts from API...");
                const [clientsRes, patientsRes, checkedInRes] = await Promise.all([

                    api.get("/api/clients/count"),
                    api.get("/api/patients/count"),
                    api.get("/api/patients/checked-in")
                ]);
                console.log("Clients response:", clientsRes.data);
                console.log("Patients response:", patientsRes.data);
                console.log("Gathering checked-in patients...",checkedInRes.data);
                console.log("Sample checked-in patient structure:", checkedInRes.data[0]);
                
                // Log all field names of the first patient to understand the structure
                if (checkedInRes.data && checkedInRes.data.length > 0) {
                    console.log("All fields in first patient:", Object.keys(checkedInRes.data[0]));
                    console.log("Full first patient object:", JSON.stringify(checkedInRes.data[0], null, 2));
                }
                
                setClientCount(clientsRes.data);
                setPatientCount(patientsRes.data);
                
                // Sort patients by check-in time (oldest first)
                const sortedPatients = checkedInRes.data.sort((a, b) => {
                    const timeA = new Date(a.checkInTime || a.checkinTime || a.check_in_time || a.checkInDateTime || a.visitTime || 0);
                    const timeB = new Date(b.checkInTime || b.checkinTime || b.check_in_time || b.checkInDateTime || b.visitTime || 0);
                    
                    return timeA - timeB; // Ascending order (oldest first)
                });
                
                setPatients(sortedPatients);

                console.log("Client count set to:", clientsRes.data);
                console.log("Patient count set to:", patientsRes.data);
            } catch (error) {
                console.error("Error fetching counts:", error);
                console.error("Error details:", error.response?.data);
            }
        };
        fetchCounts();
        const interval = setInterval(fetchCounts, 10000); // Refresh every 10 seconds
        return () => clearInterval(interval); // Cleanup on unmount
    }, []);

    const toggleNotes = (patientId) => {
      setExpandedNotes(prev => ({
        ...prev,
        [patientId]: !prev[patientId]
      }));
    };


    const handleCheckOut = async (patientId) => {
        // Find the patient for the confirmation dialog
        const patient = patients.find(p => p.patientId === patientId);
        setPatientToCheckout(patient);
        setShowCheckoutConfirm(true);
    };

    const confirmCheckout = async () => {
        try {
            console.log("Checking out patient with ID:", patientToCheckout.patientId);
            await api.post(`/api/patients/${patientToCheckout.patientId}/checkout`);
            setPatients(patients.filter(p => p.patientId !== patientToCheckout.patientId));
            console.log("Patient checked out successfully.");
        } catch (error) {
            console.error("Error checking out patient:", error);
            alert("Failed to check out patient. Please try again.");
        } finally {
            setShowCheckoutConfirm(false);
            setPatientToCheckout(null);
        }
    };

    const cancelCheckout = () => {
        setShowCheckoutConfirm(false);
        setPatientToCheckout(null);
    };

    return (
        <div className="min-h-screen">
            {/* Custom Checkout Confirmation Modal */}
            {showCheckoutConfirm && patientToCheckout && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-paleOregano p-6 rounded-lg shadow-xl max-w-md w-full mx-4">
                        <h3 className="text-lg font-semibold mb-4">Confirm Patient Checkout</h3>
                        <p className="mb-2">
                            Are you sure you want to check out <strong>{patientToCheckout.name}</strong>?
                        </p>
                        <p className="text-sm mb-6">
                            If this is done in error, you will need to check the patient in again.
                        </p>
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={cancelCheckout}
                                className="px-4 py-2 border border-shade-grown rounded-md bg-driedThyme opacity-90 hover:opacity-50 text-white"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmCheckout}
                                className="px-4 py-2 bg-brick text-white rounded-md hover:opacity-75"
                            >
                                Check Out
                            </button>
                        </div>
                    </div>
                </div>
            )}
            
     <Navbar />

      {/* Dashboard Content */}
      <div className="p-6 bg-driedThyme">
        <h1 className="text-3xl font-bold mb-6">Employee Dashboard</h1>
        {/*Stats Cards*/}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <div className="bg-paleOregano p-4 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-2">Total Clients</h2>
            <p className="text-2xl font-bold">{clientCount}</p>
          </div>
          <div className="bg-paleOregano p-4 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-2">Total Patients</h2>
            <p className="text-2xl font-bold">{patientCount}</p>
          </div>
          <div className="bg-paleOregano p-4 rounded shadow mt-6">
      <h2 className="text-xl font-semibold mb-3">Checked-In Patients</h2>
      {patients.length === 0 ? (
        <p>No patients currently checked in.</p>
      ) : (
        <ul className="space-y-2">
          {patients.map((p, index) => (
            <li key={p.patientId || p.id || index} className="border p-2 rounded">
              <div><strong>Patient:</strong> {p.name}</div>
              {p.alerts && p.alerts.filter(a => a.active).length > 0 && (
                <div className="bg-red-100 border-l-4 border-red-500 p-2 rounded mb-2 mt-1">
                  {p.alerts.filter(a => a.active).map((alert) => (
                    <div key={alert.alertId} className="text-sm text-red-800">
                      <strong>⚠ {alert.type}:</strong> {alert.message}
                    </div>
                  ))}
                </div>
              )}
              <div><strong>Species:</strong> {p.species}</div>
              <div><strong>Check-in Time:</strong> {
                p.checkInTime || p.checkinTime || p.check_in_time || p.checkInDateTime || p.visitTime ? 
                new Date(p.checkInTime || p.checkinTime || p.check_in_time || p.checkInDateTime || p.visitTime).toLocaleString() : 
                'N/A'
              }</div>
              {p.visits && p.visits.length > 0 && (() => {
                const currentVisit = p.visits.find(v => v.status !== 'CHECKED_OUT');
                return (
                  <>
                    {currentVisit && (
                      <div><strong>Reason for Visit:</strong> {currentVisit.reasonForVisit}</div>
                    )}
                    <div className="mt-2">
                      <button
                        className="text-md font-bold underline hover:opacity-75"
                        onClick={() => toggleNotes(p.patientId || p.id || index)}
                      >
                        {expandedNotes[p.patientId || p.id || index] ? "Hide Visit History" : "Show Visit History"}
                      </button>

                      {expandedNotes[p.patientId || p.id || index] && (
                        <ul className="list-disc list-inside mt-2 text-sm">
                          {[...p.visits]
                            .sort((a, b) => new Date(b.checkinTime) - new Date(a.checkinTime))
                            .map((visit) => (
                              <li key={visit.visitId}>
                                [{new Date(visit.checkinTime).toLocaleString()}] {visit.reasonForVisit} — {visit.status}
                              </li>
                            ))}
                        </ul>
                      )}
                    </div>
                  </>
                );
              })()}
              <br />
              {canView(['RECEPTIONIST', 'ADMIN', 'TECHNICIAN', 'VETERINARIAN']) && (()=> {
                const currentVisit = p.visits?.find(v => v.status !== 'CHECKED_OUT');
                return currentVisit ? (
                <button onClick={
                  ()=> navigate('/clinical-chart', {state: {patient: p, currentVisit}})}
                  className="bg-brick hover:opacity-75 text-white px-4 py-2 rounded-md text-sm font-medium mr-2"
                  >Open Chart</button>
              ):null;
              })()}
              {canView(['RECEPTIONIST', 'ADMIN', 'TECHNICIAN']) && (
                <button onClick={() => handleCheckOut(p.patientId)} className="bg-brick hover:opacity-75 text-white px-4 py-2 rounded-md text-sm font-medium">
                  Check Out
                </button>
              )}
            </li>
          ))}
          
        </ul>
      )}
    </div>
        </div>
        
      </div>
    </div>
  );
};

export default Dashboard;