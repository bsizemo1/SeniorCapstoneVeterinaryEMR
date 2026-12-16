import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from '../api';
import Navbar from './Navbar';
import { isValidEmail, isValidPhone } from '../utilities/validators'

function ClientForm() {
    const[formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        address: "",
        phoneNumber: "",
        email: "",

})
    const[submitted, setSubmitted] = useState(false);
    const[errors, setErrors] = useState({});
    const navigate = useNavigate();
    useEffect(() => {
    if (submitted) {
      const timer = setTimeout(() => {
        navigate("/add-patient"); // redirect to patient form after submission
      }, 2000); // wait 2 seconds

      return () => clearTimeout(timer); // cleanup
    }
  }, [submitted, navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev)=>({...prev, [name]: value }));
    };

    const validate = (data) => {
      const newErrors = {};
      if(!data.firstName.trim()) newErrors.firstName = "First name is required";
      if(!data.lastName.trim()) newErrors.lastName = "Last name is required";
      if(!data.address.trim()) newErrors.address = "Address is required";
      if(!data.phoneNumber.trim()){
        newErrors.phoneNumber = "Phone number is required";
      }else if(!isValidPhone(data.phoneNumber)){
        newErrors.phoneNumber = "Enter a valid phone number"
      }
      if(!data.email.trim()){
        newErrors.email = "Email is required";
      }else if(!isValidEmail(data.email)){
        newErrors.email = "Enter a valid email address";
      }
      return newErrors;
    };

    const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validate(formData);
    if(Object.keys(validationErrors).length>0){
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    try {
      await api.post("/api/clients", formData);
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
        <p>Client information has been submitted.</p>
        <p>Redirecting to pet submission page...</p>
      </div>
    );
  }
    return (
    <div className="min-h-screen">
    <Navbar />
      <div className="p-6 bg-driedThyme">
        <form onSubmit={handleSubmit} noValidate className="max-w-md mx-auto p-4 bg-paleOregano shadow rounded">
          <h1 className="text-2xl font-bold mb-4">Client Submission</h1>

      <input
        className="block w-full border p-2 mb-2"
        name="firstName"
        placeholder="First Name"
        value={formData.firstName}
        onChange={handleChange}
        required
      />
      {errors.firstName && <p className="text-brick text-sm mb-2">{errors.firstName}</p>}
      <input
        className="block w-full border p-2 mb-2"
        name="lastName"
        placeholder="Last Name"
        value={formData.lastName}
        onChange={handleChange}
        required
      />
      {errors.lastName && <p className="text-brick text-sm mb-2">{errors.lastName}</p>}
      <input
        className="block w-full border p-2 mb-2"
        name="address"
        placeholder="Address"
        value={formData.address}
        onChange={handleChange}
        required
      />
      {errors.address && <p className="text-brick text-sm mb-2">{errors.address}</p>}
      <input
        className="block w-full border p-2 mb-4"
        name="phoneNumber"
        placeholder="Phone Number"
        value={formData.phoneNumber}
        onChange={handleChange}
        required
      />
      {errors.phoneNumber && <p className="text-brick text-sm mb-2">{errors.phoneNumber}</p>}
      <input
        className="block w-full border p-2 mb-4"
        name="email"
        placeholder="Email"
        value={formData.email}
        onChange={handleChange}
        required
      />
      {errors.email && <p className="text-brick text-sm mb-2">{errors.email}</p>}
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

export default ClientForm;

