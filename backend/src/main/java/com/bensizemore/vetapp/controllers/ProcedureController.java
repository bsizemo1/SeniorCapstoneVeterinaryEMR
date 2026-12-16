package com.bensizemore.vetapp.controllers;

import com.bensizemore.vetapp.dao.ProcedureRepository;
import com.bensizemore.vetapp.entities.Procedure;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;





@RestController
@RequestMapping("/api/procedures")
public class ProcedureController {
    
    private final ProcedureRepository procedureRepository;

    ProcedureController(ProcedureRepository procedureRepository){
        this.procedureRepository = procedureRepository;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('VETERINARIAN', 'TECHNICIAN', 'ADMIN')")
    public List<Procedure> getAllProcedures() {
        return procedureRepository.findAll();
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('VETERINARIAN', 'ADMIN')")
    public ResponseEntity<Procedure> addProcedure(@Valid @RequestBody Procedure procedure){
        return ResponseEntity.ok(procedureRepository.save(procedure));
    }
    

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('VETERINARIAN', 'ADMIN')")
    public ResponseEntity<Procedure> updateProcedure(@PathVariable Long id, @Valid @RequestBody Procedure procedure) {
        Procedure existingProcedure = procedureRepository.findById(id)
            .orElseThrow(()-> new RuntimeException("Procedure not found with id: " + id));

        existingProcedure.setName(procedure.getName());
        existingProcedure.setType(procedure.getType());
        existingProcedure.setDescription(procedure.getDescription());
        existingProcedure.setPrice(procedure.getPrice());
        existingProcedure.setActive(procedure.getActive());
        
        
        return ResponseEntity.ok(procedureRepository.save(existingProcedure));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('VETERINARIAN', 'ADMIN')")
    public ResponseEntity<Void>deleteProcedure(@PathVariable Long id){
        procedureRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
    
    

}
