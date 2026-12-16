package com.bensizemore.vetapp.controllers;

import com.bensizemore.vetapp.dao.UserRepository;
import com.bensizemore.vetapp.entities.User;
import com.bensizemore.vetapp.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import com.bensizemore.vetapp.dto.UserInfoReponse;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:3000", "http://192.168.0.81:3000"}, 
             allowCredentials = "true",
             maxAge = 3600)
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User loginData) {
    Optional<User> userOpt = userRepository.findByUsername(loginData.getUsername());
    
    if (userOpt.isPresent()) {
        User user = userOpt.get();
        if (passwordEncoder.matches(loginData.getPassword(), user.getPassword())) {
            String token = jwtTokenProvider.generateToken(user.getUsername());
            
            Map<String, String> response = new HashMap<>();
            response.put("token", token);
            response.put("message", "Login successful");
            return ResponseEntity.ok(response);
        }
    }
    
    return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid username or password");
    }
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        
        UserInfoReponse userInfo = new UserInfoReponse(
                user.getUsername(),
                user.getFirstName(),
                user.getLastName(),
                user.getRole()
        );
        
        return ResponseEntity.ok(userInfo);
    }
}