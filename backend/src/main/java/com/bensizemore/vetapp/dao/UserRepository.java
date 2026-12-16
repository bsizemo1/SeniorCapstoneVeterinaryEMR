package com.bensizemore.vetapp.dao;

import org.springframework.data.jpa.repository.JpaRepository;
import com.bensizemore.vetapp.entities.User;
import com.bensizemore.vetapp.entities.Roles;

import java.util.Optional;
import java.util.List;


public interface UserRepository extends JpaRepository<User,Long> {
    Optional<User> findByUsername(String username);

    List<User> findByRole(Roles role);
}