package com.bensizemore.vetapp.controllers;

import com.bensizemore.vetapp.dao.InvoiceRepository;
import com.bensizemore.vetapp.dao.LineItemRepository;
import com.bensizemore.vetapp.dao.VisitRepository;
import com.bensizemore.vetapp.dto.LineItemRequest;
import com.bensizemore.vetapp.entities.*;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;




@RestController
public class InvoiceController {
    

    private final InvoiceRepository invoiceRepository;
    private final VisitRepository visitRepository;
    private final LineItemRepository lineItemRepository;

    InvoiceController(InvoiceRepository invoiceRepository, VisitRepository visitRepository, LineItemRepository lineItemRepository){
        this.invoiceRepository = invoiceRepository;
        this.visitRepository = visitRepository;
        this.lineItemRepository = lineItemRepository;
    }

    @PostMapping("/api/visits/{visitId}/invoice")
    @PreAuthorize("hasAnyRole('VETERINARIAN', 'ADMIN', 'OFFICE_MANAGER', 'RECEPTIONIST')")
    public ResponseEntity<Invoice> generateInvoice(@PathVariable Long visitId){
        Visit visit = visitRepository.findById(visitId)
            .orElseThrow(()-> new RuntimeException("Visit not found"));

        return invoiceRepository.findByVisit_VisitId(visitId)
            .map(ResponseEntity::ok)
            .orElseGet(()-> {
                List<ChartEntry> billableEntries = visit.getChartEntries().stream()
                    .filter(e -> e instanceof ProcedureOrder || e instanceof AdministeredMeds)
                    .collect(Collectors.toList());

                if(billableEntries.isEmpty()){
                    throw new RuntimeException("No billable orders found for this visit");
                }

                Invoice invoice = new Invoice();
                invoice.setVisit(visit);
                invoice.setInvoiceStatus(InvoiceStatus.OPEN);

                for(ChartEntry entry : billableEntries){
                    LineItem line = new LineItem();
                    line.setInvoice(invoice);

                    if(entry instanceof ProcedureOrder order){
                        line.setDescription(order.getProcedure().getName());
                        line.setQuantity(order.getQuantity());
                        line.setUnitPrice(order.getUnitPrice());
                    }else if(entry instanceof AdministeredMeds meds){
                        line.setDescription(meds.getInventoryItem().getName());
                        line.setQuantity(meds.getQuantity());
                        line.setUnitPrice(meds.getUnitPrice());
                    }

                invoice.getLineItems().add(line);
                }

                return ResponseEntity.ok(invoiceRepository.save(invoice));
            });
    }

    @GetMapping("/api/visits/{visitId}/invoice")
    @PreAuthorize("hasAnyRole('VETERINARIAN', 'TECHNICIAN', 'ADMIN', 'RECEPTIONIST', 'OFFICE_MANAGER')")
    public ResponseEntity<Invoice> getInvoice(@PathVariable Long visitId) {
        return invoiceRepository.findByVisit_VisitId(visitId)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }    

        

    @PutMapping("/api/invoices/{invoiceId}/finalize")
    @PreAuthorize("hasAnyRole('VETERINARIAN', 'ADMIN', 'RECEPTIONIST', 'OFFICE_MANAGER')")
    public ResponseEntity<Invoice> finalizeInvoice(@PathVariable Long invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
            .orElseThrow(()-> new RuntimeException("invoice not found"));

        invoice.setInvoiceStatus(InvoiceStatus.FINALIZED);
        return ResponseEntity.ok(invoiceRepository.save(invoice));
    }

    @PostMapping("/api/invoices/{invoiceId}/line-items")
    @PreAuthorize("hasAnyRole('VETERINARIAN', 'ADMIN', 'OFFICE_MANAGER', 'RECEPTIONIST')")
    public ResponseEntity<Invoice> addLineItem(@PathVariable Long invoiceId, @Valid @RequestBody LineItemRequest request){
        Invoice invoice = invoiceRepository.findById(invoiceId)
            .orElseThrow(()-> new RuntimeException("Invoice not found"));
        if(invoice.getInvoiceStatus() == InvoiceStatus.FINALIZED){
            throw new RuntimeException("Cannot modify a finalized invoice");
        }

        LineItem li = new LineItem();
        li.setInvoice(invoice);
        li.setDescription(request.getDescription());
        li.setQuantity(request.getQuantity());
        li.setUnitPrice(request.getUnitPrice());
        invoice.getLineItems().add(li);

        return ResponseEntity.ok(invoiceRepository.save(invoice));

    }

    @PutMapping("/api/invoices/{invoiceId}/line-items/{lineItemId}")
    @PreAuthorize("hasAnyRole('VETERINARIAN', 'ADMIN', 'OFFICE_MANAGER', 'RECEPTIONIST')")
    public ResponseEntity<Invoice> updateLineItem(@PathVariable Long invoiceId, @PathVariable Long lineItemId, @Valid @RequestBody LineItemRequest request) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
            .orElseThrow(()-> new RuntimeException("invoice not found"));
        if(invoice.getInvoiceStatus() == InvoiceStatus.FINALIZED){
            throw new RuntimeException("Cannot modify a finalized invoice");
        }
        LineItem li = lineItemRepository.findById(lineItemId)
            .orElseThrow(()-> new RuntimeException("line item not found"));
        li.setDescription(request.getDescription());
        li.setQuantity(request.getQuantity());
        li.setUnitPrice(request.getUnitPrice());
        lineItemRepository.save(li);

        return ResponseEntity.ok(invoiceRepository.findById(invoiceId).get());
    }

    @DeleteMapping("/api/invoices/{invoiceId}/line-items/{lineItemId}")
    @PreAuthorize("hasAnyRole('VETERINARIAN', 'ADMIN', 'OFFICE_MANAGER', 'RECEPTIONIST')")
    public ResponseEntity<Invoice> deleteLineItem(@PathVariable Long invoiceId, @PathVariable Long lineItemId){
        Invoice invoice = invoiceRepository.findById(invoiceId)
            .orElseThrow(()-> new RuntimeException("invoice not found"));
        if(invoice.getInvoiceStatus() == InvoiceStatus.FINALIZED){
            throw new RuntimeException("Cannot modify a finalized invoice");
        }
        lineItemRepository.deleteById(lineItemId);
        invoice.getLineItems().removeIf(li -> li.getLineItemId().equals(lineItemId));
        
        return ResponseEntity.ok(invoice);
    }
    
}
