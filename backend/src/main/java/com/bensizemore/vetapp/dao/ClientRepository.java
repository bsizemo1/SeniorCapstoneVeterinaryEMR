package com.bensizemore.vetapp.dao;

import com.bensizemore.vetapp.entities.Client;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClientRepository extends JpaRepository<Client, Long> {
}
