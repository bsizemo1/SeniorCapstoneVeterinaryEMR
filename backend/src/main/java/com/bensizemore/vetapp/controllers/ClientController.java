package com.bensizemore.vetapp.controllers;

import com.bensizemore.vetapp.entities.Client;
import com.bensizemore.vetapp.dao.ClientRepository;
import com.bensizemore.vetapp.dto.ClientAlertRequest;
import com.bensizemore.vetapp.entities.Patient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;


@RestController
@RequestMapping("/api/clients")
public class ClientController {

    @Autowired
    private ClientRepository clientRepository;

    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'VETERINARIAN', 'ADMIN', 'OFFICE_MANAGER', 'TECHNICIAN')")
    @GetMapping  // This will map to /api/clients
    public List<Client> getAllClients() {
        return clientRepository.findAll();
    }

    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'VETERINARIAN', 'ADMIN','OFFICE_MANAGER', 'TECHNICIAN')")
    @GetMapping("/{clientId}/patients")  // This will map to /api/clients/{clientId}/patients
    public List<Patient> getPatientsByClientId(@PathVariable Long clientId) {
        Client client = clientRepository.findById(clientId)
                .orElseThrow(() -> new RuntimeException("Client not found with id: " + clientId));
        return client.getPatients();
    }
    @GetMapping("/count")
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'VETERINARIAN', 'ADMIN', 'OFFICE_MANAGER', 'TECHNICIAN')")
    public Long countClients() {
        return clientRepository.count();
    }

    @PostMapping  // This will map to /api/clients
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'VETERINARIAN', 'ADMIN', 'TECHNICIAN')")
    public Client addClient(@Valid @RequestBody Client client) {
        return clientRepository.save(client);
    }

    @PutMapping("/{clientId}")
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'VETERINARIAN', 'ADMIN', 'TECHNICIAN')")
    public Client updateClient(@PathVariable Long clientId, @Valid @RequestBody Client client) {
        Client existingClient = clientRepository.findById(clientId)
            .orElseThrow(() -> new RuntimeException("Client not found with id: " + clientId));

        existingClient.setFirstName(client.getFirstName());
        existingClient.setLastName(client.getLastName());
        existingClient.setAddress(client.getAddress());
        existingClient.setPhoneNumber(client.getPhoneNumber());
        existingClient.setEmail(client.getEmail());

        return clientRepository.save(existingClient);
    }

    @PostMapping("/{clientId}/alerts")
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'VETERINARIAN', 'ADMIN', 'TECHNICIAN')")
    public ResponseEntity<Client> addClientAlert(@PathVariable Long clientId, @Valid @RequestBody ClientAlertRequest request){
        Client client = clientRepository.findById(clientId)
            .orElseThrow(() -> new RuntimeException("Client not found by id: " + clientId));
        
        client.setClientAlerts(request.getClientAlerts());

        return ResponseEntity.ok(clientRepository.save(client));
    
    }
    
    
}