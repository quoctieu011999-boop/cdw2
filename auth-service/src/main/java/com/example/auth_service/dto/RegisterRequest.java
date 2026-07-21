package com.example.auth_service.dto;

public class RegisterRequest {

    // Auth
    private String username;
    private String password;
    private String role;

    // User Profile
    private String name;
    private String email;
    private String phoneNumber;
    private String identityCard;
    private String driverLicense;

    public RegisterRequest() {
    }

    public RegisterRequest(
            String username,
            String password,
            String role,
            String name,
            String email,
            String phoneNumber,
            String identityCard,
            String driverLicense) {

        this.username = username;
        this.password = password;
        this.role = role;

        this.name = name;
        this.email = email;
        this.phoneNumber = phoneNumber;
        this.identityCard = identityCard;
        this.driverLicense = driverLicense;
    }

    // ================= AUTH =================

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    // ================= USER =================

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public String getIdentityCard() {
        return identityCard;
    }

    public void setIdentityCard(String identityCard) {
        this.identityCard = identityCard;
    }

    public String getDriverLicense() {
        return driverLicense;
    }

    public void setDriverLicense(String driverLicense) {
        this.driverLicense = driverLicense;
    }
}