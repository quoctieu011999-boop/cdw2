package com.example.auth_service.service;

import com.example.auth_service.client.UserServiceClient;
import com.example.auth_service.dto.AuthRequest;
import com.example.auth_service.dto.AuthResponse;
import com.example.auth_service.dto.RefreshTokenRequest;
import com.example.auth_service.dto.RegisterRequest;
import com.example.auth_service.dto.UserCreateRequest;
import com.example.auth_service.entity.User;
import com.example.auth_service.repository.UserRepository;
import com.example.auth_service.util.JwtUtil;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private RedisTemplate<String, String> redisTemplate;

    @Autowired
    private UserServiceClient userServiceClient;

    // ================= REGISTER =================

    public String register(RegisterRequest request) {

        // Kiểm tra username đã tồn tại chưa
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username already exists");
        }

        // Lưu tài khoản vào Auth DB
        User user = new User();
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());

        userRepository.save(user);

        // Đồng bộ sang User Service
        UserCreateRequest dto = new UserCreateRequest();
        dto.setName(request.getName());

        // Nếu username chính là email thì nên dùng username
        dto.setEmail(request.getUsername());

        dto.setRole(request.getRole());
        dto.setPhoneNumber(request.getPhoneNumber());
        dto.setIdentityCard(request.getIdentityCard());
        dto.setDriverLicense(request.getDriverLicense());

        userServiceClient.createUser(dto);

        return "User registered successfully";
    }

    // ================= LOGIN =================

    public AuthResponse login(AuthRequest request) {

        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        String accessToken =
                jwtUtil.generateToken(user.getUsername(), user.getRole());

        String refreshToken =
                jwtUtil.generateRefreshToken(user.getUsername());

        return new AuthResponse(
                accessToken,
                refreshToken,
                user.getRole()
        );
    }

    // ================= REFRESH =================

    public AuthResponse refresh(RefreshTokenRequest request) {

        String refreshToken = request.getRefreshToken();

        if (!jwtUtil.validateRefreshToken(refreshToken)) {
            throw new RuntimeException("Refresh Token invalid");
        }

        String username = jwtUtil.extractUsername(refreshToken);

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String accessToken =
                jwtUtil.generateToken(user.getUsername(), user.getRole());

        return new AuthResponse(
                accessToken,
                refreshToken,
                user.getRole()
        );
    }

    // ================= LOGOUT =================

    public String logout(String accessToken) {

        redisTemplate.opsForValue().set(
                accessToken,
                "BLACKLIST",
                1,
                TimeUnit.HOURS
        );

        return "Logout successfully";
    }

}