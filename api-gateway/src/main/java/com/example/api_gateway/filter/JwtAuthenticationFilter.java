package com.example.api_gateway.filter;

import org.springframework.http.HttpHeaders;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.ReactiveSecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.web.server.WebFilter;
import org.springframework.web.server.WebFilterChain;
import reactor.core.publisher.Mono;

@Component
public class JwtAuthenticationFilter implements WebFilter {

    // TODO: Khai báo JwtUtil của bạn ở đây
    // private final JwtUtil jwtUtil;
    
    // public JwtAuthenticationFilter(JwtUtil jwtUtil) {
    //     this.jwtUtil = jwtUtil;
    // }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, WebFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        
        // 1. Lấy token từ header
        String token = extractToken(request);

        // 2. Kiểm tra token (Dùng JwtUtil của bạn)
        if (token != null /* && jwtUtil.validateToken(token) */) {
            
            // 3. Nếu hợp lệ, tạo đối tượng Authentication
            // Authentication auth = jwtUtil.getAuthentication(token);
            
            // 4. Lưu vào Context của WebFlux và cho phép request đi tiếp
            // return chain.filter(exchange)
            //      .contextWrite(ReactiveSecurityContextHolder.withAuthentication(auth));
        }

        // Nếu không có token hoặc token sai, cứ cho đi tiếp (SecurityConfig sẽ tự chặn lại và ném lỗi 401)
        return chain.filter(exchange);
    }

    private String extractToken(ServerHttpRequest request) {
        String bearerToken = request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        return null;
    }
}