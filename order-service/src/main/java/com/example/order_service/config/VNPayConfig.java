package com.example.order_service.config;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class VNPayConfig {

    public static String hmacSHA512(String key, String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA512");
            SecretKeySpec secretKey =
                    new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA512");

            mac.init(secretKey);

            byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));

            StringBuilder sb = new StringBuilder();

            for (byte b : hash) {
                sb.append(String.format("%02x", b));
            }

            return sb.toString();

        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    public static String hashAllFields(Map<String, String> fields, String secretKey) {

    List<String> fieldNames = new ArrayList<>();

    for (String key : fields.keySet()) {
        if (key.equals("vnp_SecureHash") || key.equals("vnp_SecureHashType")) {
            continue;
        }

        String value = fields.get(key);

        if (value != null && !value.isEmpty()) {
            fieldNames.add(key);
        }
    }

    Collections.sort(fieldNames);

    StringBuilder hashData = new StringBuilder();

    for (int i = 0; i < fieldNames.size(); i++) {

        String key = fieldNames.get(i);
        String value = fields.get(key);

        hashData.append(key);
        hashData.append("=");
        hashData.append(value);

        if (i < fieldNames.size() - 1) {
            hashData.append("&");
        }
    }

    System.out.println("HASH DATA:");
    System.out.println(hashData);

    return hmacSHA512(secretKey, hashData.toString());
}
}
