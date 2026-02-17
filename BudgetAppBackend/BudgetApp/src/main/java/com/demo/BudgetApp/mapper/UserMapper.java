package com.demo.BudgetApp.mapper;

import com.demo.BudgetApp.dto.request.RegisterRequest;
import com.demo.BudgetApp.dto.request.UpdateProfileRequest;
import com.demo.BudgetApp.dto.response.AuthResponse;
import com.demo.BudgetApp.dto.response.UserResponse;
import com.demo.BudgetApp.model.User;


public class UserMapper {
    private UserMapper() {
        //Empty private constructor
    }

    public static User toEntity(RegisterRequest request) {
        return User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .password(request.getPassword())
                .phone(request.getPhone())
                .build();
    }

    public static AuthResponse toAuthResponse(User user, String token) {
        return AuthResponse.builder()
                .userId(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .token(token)
                .build();
    }

    public static UserResponse toUserResponse(User user) {
        return UserResponse.builder()
                .userId(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .phone(user.getPhone())
                .active(user.getActive())
                .createdAt(user.getCreatedAt())
                .lastLogin(user.getLastLogin())
                .build();
    }

    public static void updateUserFromRequest(User user, UpdateProfileRequest request) {
        if (request.getFirstName() != null)
            user.setFirstName(request.getFirstName());

        if (request.getLastName() != null)
            user.setLastName(request.getLastName());

        if (request.getEmail() != null)
            user.setEmail(request.getEmail());

        if (request.getPhone() != null)
            user.setPhone(request.getPhone());

    }
}