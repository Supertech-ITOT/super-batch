
package com.supertech.gateway.security.License;

import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class LicenseStartupValidator {
    private final LicenseValidationService licenseValidationService;
    private final LicenseStatusService licenseStatusService;

    @EventListener(ApplicationReadyEvent.class)
    public void validateOnStartup() {
        try {
            boolean valid = licenseValidationService.isLicenseValid();
            licenseStatusService.updateLicenseStatus(valid);
            log.info("Startup license validation completed. Valid: {}", valid);
        } catch (Exception e) {
            licenseStatusService.updateLicenseStatus(false);
            log.error("License validation failed on startup: {}", e.getMessage());
        }
    }
}
