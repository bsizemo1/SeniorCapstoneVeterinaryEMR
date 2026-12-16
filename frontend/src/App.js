import React from 'react';
import 'tailwindcss/tailwind.css';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom'; 
import './App.css';
import ClientForm from './components/ClientForm';
import PatientForm from './components/PatientForm';
import Dashboard from './components/Dashboard';
import Checkin from './components/Checkin';
import Login from './components/Login';
import ViewClient from './components/ViewClient';
import ViewPatient from './components/ViewPatient';
import PrivateRoute from './components/PrivateRoute';
import ClinicalChart from './components/ClinicalChart';
import Pharmacy from './components/Pharmacy';
import Procedures from './components/Procedures';
import Billing from './components/Billing';
import Scheduling from './components/Scheduling';
import { AuthProvider } from './AuthContext';


function App() {
    return (
        <AuthProvider>
            <Router>
                <Routes>
                    {/* Public route */}
                    <Route path="/login" element={<Login />} />

                    {/* Protected routes */}
                    <Route path="/dashboard" element={
                        <PrivateRoute>
                            <Dashboard />
                        </PrivateRoute>
                    } />
                    <Route path="/add-client" element={
                        <PrivateRoute>
                            <ClientForm />
                        </PrivateRoute>
                    } />
                    <Route path="/add-patient" element={
                        <PrivateRoute>
                            <PatientForm />
                        </PrivateRoute>
                    } />
                    <Route path="/checkin" element={
                        <PrivateRoute>
                            <Checkin />
                        </PrivateRoute>
                    } />
                    <Route path="/clients" element={
                        <PrivateRoute>
                            <ViewClient />
                        </PrivateRoute>
                    } />
                    <Route path="/patients" element={
                        <PrivateRoute>
                            <ViewPatient />
                        </PrivateRoute>
                    } />
                    <Route path="/clinical-chart" element={
                        <PrivateRoute>
                            <ClinicalChart />
                        </PrivateRoute>
                    } />
                    <Route path="/pharmacy" element={
                        <PrivateRoute>
                            <Pharmacy />
                        </PrivateRoute>
                    } />
                    <Route path="/procedures" element={
                        <PrivateRoute>
                            <Procedures />
                        </PrivateRoute>
                    } />
                    <Route path="/billing" element={
                        <PrivateRoute>
                            <Billing />
                        </PrivateRoute>
                    } />
                    <Route path="/scheduling" element={
                        <PrivateRoute>
                            <Scheduling />
                        </PrivateRoute>
                    } />

                    {/* Root route - redirect to login if not authenticated, dashboard if authenticated */}
                    <Route path="/" element={
                        <PrivateRoute>
                            <Navigate to="/dashboard" replace />
                        </PrivateRoute>
                    } />

                    {/* Catch all route - redirect to login if not authenticated */}
                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
            </Router>
        </AuthProvider>
    );
}

export default App;
