
package com.supertech.gateway.security.License;

import java.util.concurrent.atomic.AtomicBoolean;
import org.springframework.stereotype.Service;

@Service
public class LicenseStatusService {

    private final AtomicBoolean licenseValid = new AtomicBoolean(false);

    public boolean isLicenseValid() {
        return licenseValid.get();
    }

    public void updateLicenseStatus(boolean valid) {
        licenseValid.set(valid);
    }
}
