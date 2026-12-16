package com.bensizemore.vetapp.controllers;

import com.bensizemore.vetapp.dao.UserRepository;
import com.bensizemore.vetapp.entities.User;
import com.bensizemore.vetapp.security.JwtTokenProvider;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtTokenProvider jwtTokenProvider;

    @InjectMocks
    private AuthController authController;

    @Test
    void login_withIncorrectPassword_returnsUnauthorized() {
        User existingUser = new User();
        existingUser.setUsername("drpatel");
        existingUser.setPassword("hashedPassword");

        User loginAttempt = new User();
        loginAttempt.setUsername("drpatel");
        loginAttempt.setPassword("wrongPassword");

        when(userRepository.findByUsername("drpatel")).thenReturn(Optional.of(existingUser));
        when(passwordEncoder.matches("wrongPassword", "hashedPassword")).thenReturn(false);

        ResponseEntity<?> response = authController.login(loginAttempt);

        assertEquals(HttpStatus.UNAUTHORIZED, response.getStatusCode());
        assertEquals("Invalid username or password", response.getBody());
    }

    @Test
    void login_withCorrectCredentials_returnsTokenAndOk() {
        User existingUser = new User();
        existingUser.setUsername("drpatel");
        existingUser.setPassword("hashedPassword");

        User loginAttempt = new User();
        loginAttempt.setUsername("drpatel");
        loginAttempt.setPassword("roletest");

        when(userRepository.findByUsername("drpatel")).thenReturn(Optional.of(existingUser));
        when(passwordEncoder.matches("roletest", "hashedPassword")).thenReturn(true);
        when(jwtTokenProvider.generateToken("drpatel")).thenReturn("mock-jwt-token");

        ResponseEntity<?> response = authController.login(loginAttempt);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        Map<?, ?> body = (Map<?, ?>) response.getBody();
        assertEquals("mock-jwt-token", body.get("token"));
    }
}
