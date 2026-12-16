package com.bensizemore.vetapp.controllers;

import com.bensizemore.vetapp.dao.UserRepository;
import com.bensizemore.vetapp.entities.Roles;
import com.bensizemore.vetapp.entities.User;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;

    UserController(UserRepository userRepository){
        this.userRepository = userRepository;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'VETERINARIAN', 'ADMIN', 'OFFICE_MANAGER', 'TECHNICIAN')")
    public List<User> getUsers(@RequestParam Roles role){
        return userRepository.findByRole(role);
    }
    
}
