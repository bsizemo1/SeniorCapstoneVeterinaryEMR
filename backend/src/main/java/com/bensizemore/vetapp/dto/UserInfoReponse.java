package com.bensizemore.vetapp.dto;

import com.bensizemore.vetapp.entities.Roles;
import lombok.AllArgsConstructor;
import lombok.Getter;


@Getter
@AllArgsConstructor
public class UserInfoReponse {
    private String username;
    private String firstName;
    private String lastName;
    private Roles role;
}
