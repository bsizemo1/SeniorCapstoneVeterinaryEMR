import React, { useState , useEffect } from "react";
import Select from "react-select";
import { useNavigate, useLocation } from "react-router-dom";
import api from '../api'; // Import the API
import Navbar from './Navbar';

function PatientForm() {
    const[formData, setFormData] = useState({
        name: "",
        species: "",
        breed: "",
        sex: "",
        age: "",
        clientId: "null", // This will hold the selected client ID

    });
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [errors, setErrors] = useState({});

  // Predefined list of animal species
  const animalSpecies = [
    "Dog",
    "Cat", 
    "Exotic",
    "Other"
  ];

  // Fetch clients on mount
  useEffect(() => {
    if (submitted) {
      const timer = setTimeout(() => {
        navigate("/"); // redirect to home page after submission
      }, 2000); // wait 2 seconds

      return () => clearTimeout(timer); // cleanup
    }
    api.get("/api/clients")
      .then((res) => {
        console.log("API Response data:", res.data); // Keep minimal logging
        
        // Check if res.data is an array
        if (Array.isArray(res.data)) {
          const options = res.data.map(client => ({
            value: client.clientId,
            label: `${client.firstName} ${client.lastName}`
          }));
          setClients(options);
          console.log("Clients loaded successfully:", options.length, "clients");
        } else {
          console.error("Expected array but got:", typeof res.data);
          setClients([]);
        }
      })
      .catch((err) => {
        console.error("Error fetching clients:", err);
      });
  }, [submitted, navigate]);

  // Handle client passed via navigation state
  useEffect(() => {
    if (location.state?.selectedClient) {
      // Create the client option for react-select
      const clientOption = {
        value: location.state.selectedClient.clientId,
        label: `${location.state.selectedClient.firstName} ${location.state.selectedClient.lastName}`
      };
      setSelectedClient(clientOption);
      // Update form data with the selected client ID
      setFormData(prev => ({ ...prev, clientId: location.state.selectedClient.clientId }));
      // Clear the state to prevent it from persisting
      navigate('/add-patient', { replace: true });
    }
  }, [location.state, navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev)=>({...prev, [name]: value }));
    };

    const handleClientChange = (selectedOption) => {
        setSelectedClient(selectedOption);
        setFormData(prev => ({ ...prev, clientId: selectedOption.value }));
    };

    const validate = (data) => {
      const newErrors = {};
      if(!data.name.trim()) newErrors.name = "Patient name is required";
      if(!data.species.trim()) newErrors.species = "Patient species is required";
      if(!data.breed.trim()) newErrors.breed = "Patient breed is required";
      if(!data.sex.trim()) newErrors.sex = "Patient sex is required";
      if(data.age === "" || data.age === null){
        newErrors.age = "Patient age is required";
      }else if(isNaN(data.age) || Number(data.age) < 0) {
        newErrors.age = "Patient age must be a non-negative number";
      }
      if(!data.clientId || data.clientId === "null"){
        newErrors.clientId = "Please select a client";
      }
      return newErrors;
    }

    const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate(formData);
    if(Object.keys(validationErrors).length > 0){
      setErrors(validationErrors);
      return;
    }
    setErrors({});

    const payload = {...formData, age: Number(formData.age)};

    
    
    // Log the JSON payload being submitted
    console.log("Submitting patient data:", JSON.stringify(formData, null, 2));
   // Number(formData.age); // Ensure age is a number
    
    try {
      await api.post("/api/patients?clientId=" + formData.clientId, payload);
      setSubmitted(true);
    } catch (err) {
      if(err.response?.status === 400 && typeof err.response.data === 'object'){
        setErrors(err.response.data);
      }else{
        console.error("Submission failed", err);
      }
    }
  };
  if (submitted) {
    return (
      <div className="max-w-md mx-auto p-4 text-center">
        <h2 className="text-xl font-bold text-green-600">Thank you!</h2>
        <p>Patient information has been submitted.</p>
        <p>Redirecting to the Home page...</p>
      </div>
    );
  }
    return (
    <div className="min-h-screen">
    <Navbar />
      <div className="p-6 bg-driedThyme">
        <form onSubmit={handleSubmit} noValidate className="max-w-md mx-auto p-4 bg-paleOregano shadow rounded">
          <h1 className="text-2xl font-bold mb-4">Patient Submission</h1>

      <input
        className="block w-full border p-2 mb-2"
        name="name"
        placeholder="Name"
        value={formData.name}
        onChange={handleChange}
        required
      />
      {errors.name && <p className="text-brick text-sm mb-2">{errors.name}</p>}
      <select
        className="block w-full border p-2 mb-2 bg-white"
        name="species"
        value={formData.species}
        onChange={handleChange}
        required
      >
        <option value="">Select Species</option>
        {animalSpecies.map((species, index) => (
          <option key={index} value={species}>
            {species}
          </option>
        ))}
      </select>
      {errors.species && <p className="text-brick text-sm mb-2">{errors.species}</p>}

      <input
        className="block w-full border p-2 mb-2"
        name="breed"
        placeholder="Breed"
        value={formData.breed}
        onChange={handleChange}
        required
      />
      {errors.breed && <p className="text-brick text-sm mb-2">{errors.breed}</p>}
      
      <select
        className="block w-full border p-2 mb-2 bg-white"
        name="sex"
        value={formData.sex}
        onChange={handleChange}
        required>
          <option value="">Select Sex</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
      </select>
      {errors.sex && <p className="text-brick text-sm mb-2">{errors.sex}</p>}
      <input
        className="block w-full border p-2 mb-4"
        name="age"
        placeholder="Age"
        value={formData.age}
        onChange={handleChange}
        required
      />
      {errors.age && <p className="text-brick text-sm mb-2">{errors.age}</p>}

      <Select
        options={clients}
        value={selectedClient}
        onChange={handleClientChange}
        placeholder="Select a client..."
        isSearchable
      />
      {errors.clientId && <p className="text-brick text-sm mb-2">{errors.clientId}</p>}

      <br/>
      <button
        type="submit"
        className="w-full bg-driedThyme hover:opacity-75 text-white p-2 rounded"
      >
        Submit
      </button>
        </form>
      </div>
    </div>
  );
}

export default PatientForm;

