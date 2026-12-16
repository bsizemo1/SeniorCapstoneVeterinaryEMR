package com.bensizemore.vetapp;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.bensizemore.vetapp.dao.UserRepository;
import com.bensizemore.vetapp.entities.Roles;
import com.bensizemore.vetapp.entities.User;
import org.springframework.core.env.Environment;

@SpringBootApplication
public class VetAppApplication {

    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(VetAppApplication.class);
        System.out.println("Working Directory = " + System.getProperty("user.dir"));
        System.out.println("Classpath = " + System.getProperty("java.class.path"));
        app.run(args);
    }

    @Bean
    CommandLineRunner init(UserRepository userRepository, PasswordEncoder passwordEncoder, Environment env) {
        return args -> {
            System.out.println("Active profiles: " + String.join(", ", env.getActiveProfiles()));
            if (userRepository.findByUsername("admin").isEmpty()) {
                User user = new User();
                user.setUsername("admin");
                user.setPassword(passwordEncoder.encode("riker1"));
                user.setFirstName("admin");
                user.setLastName("account");
                user.setRole(Roles.ADMIN);
                userRepository.save(user);
                System.out.println("Test user created: admin / riker1");
            }
        };
    }
}