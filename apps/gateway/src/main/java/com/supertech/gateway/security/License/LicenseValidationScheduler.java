
package com.supertech.gateway.security.License;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class LicenseValidationScheduler {

    private final LicenseValidationService licenseValidationService;
    private final LicenseStatusService licenseStatusService;

    @Scheduled(initialDelayString = "${license.validation.interval}", fixedDelayString = "${license.validation.interval}")
    public void validateLicense() {

        try {
            boolean valid = licenseValidationService.isLicenseValid();

            licenseStatusService.updateLicenseStatus(valid);

            log.info("Scheduled license validation completed. Valid: {}", valid);

        } catch (Exception e) {

            licenseStatusService.updateLicenseStatus(false);

            log.error("Scheduled license validation failed: {}", e.getMessage());
        }
    }
}
