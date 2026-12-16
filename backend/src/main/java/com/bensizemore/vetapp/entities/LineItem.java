package com.bensizemore.vetapp.entities;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;


@Entity
@Table(name="line_item")
@Getter
@Setter
public class LineItem {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "line_item_id")
    private Long lineItemId;

    @JsonBackReference
    @ManyToOne
    @JoinColumn(name = "invoice_id", nullable = false)
    private Invoice invoice;

   @NotBlank
   @Column(name = "description", nullable = false)
   private String description;

   @Min(value = 1,message = "Quantity must be at least 1")
   @Column(name = "quantity", nullable = false)
   private Integer quantity;

   @Column(name = "unit_price", nullable = false)
   private BigDecimal unitPrice;

   public BigDecimal getLineTotal(){
        return unitPrice.multiply(BigDecimal.valueOf(quantity));
   }
}
