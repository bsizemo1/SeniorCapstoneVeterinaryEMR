package com.bensizemore.vetapp.controllers;

import com.bensizemore.vetapp.dao.ChartEntryRepository;
import com.bensizemore.vetapp.dao.InventoryItemRepository;
import com.bensizemore.vetapp.dao.ProcedureRepository;
import com.bensizemore.vetapp.dao.UserRepository;
import com.bensizemore.vetapp.dao.VisitRepository;
import com.bensizemore.vetapp.dto.AdministeredMedsRequest;
import com.bensizemore.vetapp.dto.CarePlanEntryRequest;
import com.bensizemore.vetapp.dto.ProcedureOrderRequest;
import com.bensizemore.vetapp.dto.TechNoteRequest;
import com.bensizemore.vetapp.dto.VetNoteRequest;
import com.bensizemore.vetapp.entities.AdministeredMeds;
import com.bensizemore.vetapp.entities.CarePlanEntry;
import com.bensizemore.vetapp.entities.InventoryItem;
import com.bensizemore.vetapp.entities.ProcedureOrder;
import com.bensizemore.vetapp.entities.TechNote;
import com.bensizemore.vetapp.entities.User;
import com.bensizemore.vetapp.entities.VetNote;
import com.bensizemore.vetapp.entities.Visit;
import com.bensizemore.vetapp.entities.Procedure;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;





@RestController
@RequestMapping("/api/visits/{visitId}/chart-entries")
public class ChartEntryController {
    private final ProcedureRepository procedureRepository;
    private final InventoryItemRepository inventoryItemRepository;
    private final ChartEntryRepository chartEntryRepository;
    private final VisitRepository visitRepository;
    @Autowired
    private UserRepository userRepository;

    ChartEntryController(VisitRepository visitRepository, ChartEntryRepository chartEntryRepository, InventoryItemRepository inventoryItemRepository, ProcedureRepository procedureRepository) {
        this.visitRepository = visitRepository;
        this.chartEntryRepository = chartEntryRepository;
        this.inventoryItemRepository = inventoryItemRepository;
        this.procedureRepository = procedureRepository;
    }

    private User getCurrentUser(){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return userRepository.findByUsername(auth.getName())
            .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private Visit getVisit(Long visitId){
        return visitRepository.findById(visitId)
            .orElseThrow(()-> new RuntimeException("Visit not found by id " + visitId));
    }

    @PostMapping("/tech-notes")
    @PreAuthorize("hasAnyRole('TECHNICIAN', 'VETERINARIAN', 'ADMIN')")
    public ResponseEntity<TechNote> addTechNote(@PathVariable Long visitId, @Valid @RequestBody TechNoteRequest request){
        TechNote tnote = new TechNote();
        tnote.setVisit(getVisit(visitId));
        tnote.setCreatedBy(getCurrentUser());
        tnote.setObs(request.getObs());
        tnote.setTemp(request.getTemp());
        tnote.setWeightLbs(request.getWeightLbs());
        tnote.setHeartRate(request.getHeartRate());

        return ResponseEntity.ok(chartEntryRepository.save(tnote));
    }

    @PostMapping("/vet-notes")
    @PreAuthorize("hasAnyRole('VETERINARIAN', 'ADMIN')")
    public ResponseEntity<VetNote> addVetNote(@PathVariable Long visitId, @Valid @RequestBody VetNoteRequest request){
        VetNote vnote = new VetNote();
        vnote.setVisit(getVisit(visitId));
        vnote.setCreatedBy(getCurrentUser());
        vnote.setAssessment(request.getAssessment());
        vnote.setDiagnosis(request.getDiagnosis());
        vnote.setTreatmentPlan(request.getTreatmentPlan());
        

        return ResponseEntity.ok(chartEntryRepository.save(vnote));
    }
    @PostMapping("/care-plan-entries")
    @PreAuthorize("hasAnyRole('VETERINARIAN', 'ADMIN')")
    public ResponseEntity<CarePlanEntry> addCarePlanEntry(@PathVariable Long visitId, @Valid @RequestBody CarePlanEntryRequest request){
        CarePlanEntry cpEntry = new CarePlanEntry();
        cpEntry.setVisit(getVisit(visitId));
        cpEntry.setCreatedBy(getCurrentUser());
        cpEntry.setInstructions(request.getInstructions());
        

        return ResponseEntity.ok(chartEntryRepository.save(cpEntry));
    }

    @PostMapping("/administered-meds")
    @PreAuthorize("hasAnyRole('VETERINARIAN','TECHNICIAN', 'ADMIN')")
    public ResponseEntity<AdministeredMeds> addAdministeredMeds(@PathVariable Long visitId, @Valid @RequestBody AdministeredMedsRequest request) {
        InventoryItem item = inventoryItemRepository.findById(request.getInventoryItemId())
            .orElseThrow(()-> new RuntimeException("Inventory item not found"));

        if(item.getQuantity() < request.getQuantity()){
            throw new RuntimeException("Item is out of stock");
        }

        item.setQuantity(item.getQuantity() - request.getQuantity());
        inventoryItemRepository.save(item);

        AdministeredMeds entry = new AdministeredMeds();
        entry.setVisit(getVisit(visitId));
        entry.setCreatedBy(getCurrentUser());
        entry.setInventoryItem(item);
        entry.setDosage(request.getDosage());
        entry.setQuantity(request.getQuantity());
        entry.setUnitPrice(item.getPrice());

        
        return ResponseEntity.ok(chartEntryRepository.save(entry));
    }

    @PostMapping("/procedure-orders")
    @PreAuthorize("hasAnyRole('VETERINARIAN','TECHNICIAN', 'ADMIN')")
    public ResponseEntity<ProcedureOrder> addProcedureOrder(@PathVariable Long visitId, @Valid @RequestBody ProcedureOrderRequest request){
        Procedure procedure = procedureRepository.findById(request.getProcedureId())
            .orElseThrow(()-> new RuntimeException("Procedure not found"));

            ProcedureOrder order = new ProcedureOrder();
            order.setVisit(getVisit(visitId));
            order.setCreatedBy(getCurrentUser());
            order.setProcedure(procedure);
            order.setQuantity(request.getQuantity());
            order.setUnitPrice(procedure.getPrice());
            order.setNotes(request.getNotes());

            return ResponseEntity.ok(chartEntryRepository.save(order));
            
    }
    
    
    
    
}
