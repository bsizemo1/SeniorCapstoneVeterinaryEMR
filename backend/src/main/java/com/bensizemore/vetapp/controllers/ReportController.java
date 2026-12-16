package com.bensizemore.vetapp.controllers;

import com.bensizemore.vetapp.dao.InventoryItemRepository;
import com.bensizemore.vetapp.entities.InventoryItem;

import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfWriter;
import com.lowagie.text.pdf.PdfPTable;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;


@RestController
@RequestMapping("/api/reports/inventory")
public class ReportController {
    
    private final InventoryItemRepository inventoryItemRepository;

    ReportController(InventoryItemRepository inventoryItemRepository){
        this.inventoryItemRepository = inventoryItemRepository;
    }

    @GetMapping("/csv")
    @PreAuthorize("hasAnyRole('VETERINARIAN', 'TECHNICIAN', 'ADMIN', 'OFFICE_MANAGER')")
    public ResponseEntity<byte[]> exportInventoryCsv() {
        List<InventoryItem> items = inventoryItemRepository.findAll();

        StringBuilder csv = new StringBuilder();
        csv.append("Name,Type,Quantity,Unit,Price\n");
        for(InventoryItem item : items){
            csv.append(csvField(item.getName())).append(",")
            .append(csvField(item.getType().toString())).append(",")
            .append(item.getQuantity()).append(",")
            .append(csvField(item.getUnit())).append(",")
            .append(item.getPrice()).append("\n");
            
        }

        byte[] body = csv.toString().getBytes(StandardCharsets.UTF_8);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv"));
        headers.setContentDispositionFormData("attachment", "inventory_report.csv");

        return ResponseEntity.ok().headers(headers).body(body);
    }

    @GetMapping("/pdf")
    @PreAuthorize("hasAnyRole('VETERINARIAN', 'TECHNICIAN', 'ADMIN', 'OFFICE_MANAGER')")
    public ResponseEntity<byte[]> exportInventoryPdf() throws DocumentException{
        List<InventoryItem> items = inventoryItemRepository.findAll();

        Document document = new Document();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        PdfWriter.getInstance(document, out);
        document.open();

        document.add(new Paragraph("Inventory Report"));
        document.add(new Paragraph("Generated: " + LocalDateTime.now().format(DateTimeFormatter.ofPattern("MMMM d, yyyy h:mm a"))));
        document.add(new Paragraph(" "));

        PdfPTable table = new PdfPTable(5);
        table.addCell("Name");
        table.addCell("Type");
        table.addCell("Quantity");
        table.addCell("Unit");
        table.addCell("Price");

        for(InventoryItem item : items){
            table.addCell(item.getName());
            table.addCell(item.getType().toString());
            table.addCell(String.valueOf(item.getQuantity()));
            table.addCell(item.getUnit());
            table.addCell("$" + item.getPrice());
        }

        document.add(table);
        document.close();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", "inventory_report.pdf");

        return ResponseEntity.ok().headers(headers).body(out.toByteArray());
    }

    private String csvField(String value){
        if(value == null) return"";
        if(value.contains(",")|| value.contains("\"") || value.contains("\n")){
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }

}
