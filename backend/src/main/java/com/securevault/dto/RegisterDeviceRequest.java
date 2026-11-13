package com.securevault.dto;

import jakarta.validation.constraints.NotBlank;

public class RegisterDeviceRequest {

    @NotBlank(message = "Device token không được để trống")
    private String deviceToken;

    private String deviceName = "iPhone 12 Pro Max";

    public RegisterDeviceRequest() {
    }

    public RegisterDeviceRequest(String deviceToken, String deviceName) {
        this.deviceToken = deviceToken;
        this.deviceName = deviceName;
    }

    public String getDeviceToken() {
        return deviceToken;
    }

    public void setDeviceToken(String deviceToken) {
        this.deviceToken = deviceToken;
    }

    public String getDeviceName() {
        return deviceName;
    }

    public void setDeviceName(String deviceName) {
        this.deviceName = deviceName;
    }
}

