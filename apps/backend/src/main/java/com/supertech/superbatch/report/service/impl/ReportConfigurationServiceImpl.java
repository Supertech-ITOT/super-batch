package com.supertech.superbatch.report.service.impl;

import java.io.IOException;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.supertech.superbatch.audit.dto.BatchAuditRequest;
import com.supertech.superbatch.audit.enums.BatchAuditAction;
import com.supertech.superbatch.audit.service.BatchAuditService;
import com.supertech.superbatch.common.exception.BadRequestException;
import com.supertech.superbatch.common.service.CompanyFileStorageService;
import com.supertech.superbatch.manager.license.annotation.RequiresLicense;
import com.supertech.superbatch.manager.module.enums.EntityType;
import com.supertech.superbatch.manager.module.enums.ModuleType;
import com.supertech.superbatch.manager.permission.annotation.RequiresPermission;
import com.supertech.superbatch.report.service.ReportConfigurationService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@RequiresPermission(ModuleType.REPORT)
@RequiresLicense()
public class ReportConfigurationServiceImpl implements ReportConfigurationService {

    private final CompanyFileStorageService companyFileStorageService;
    private final BatchAuditService batchAuditService;

    @Override
    public String getCompanyLogo() {
        return companyFileStorageService.getCompanyLogo();
    }

    @Override
    public void uploadCompanyLogo(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Company logo file is required.");
        }

        String contentType = file.getContentType();
        if (contentType == null || !contentType.equals("image/png")) {
            throw new BadRequestException("Only PNG images are allowed.");
        }

        try {
            companyFileStorageService.save(file.getBytes(), "logo.png");
            batchAuditService.save(BatchAuditRequest.builder()
                    .entity(EntityType.REPORT_CONFIGURATION)
                    .module(ModuleType.REPORT)
                    .action(BatchAuditAction.UPDATED)
                    .newData(Map.of("companyLogo", "logo.png", "sizeBytes", file.getSize()))
                    .build());
        } catch (IOException e) {
            throw new BadRequestException("Failed to read company logo file.");
        }
    }

    @Override
    public void deleteCompanyLogo() {
        companyFileStorageService.deleteCompanyLogo();
        batchAuditService.save(BatchAuditRequest.builder()
                .entity(EntityType.REPORT_CONFIGURATION)
                .module(ModuleType.REPORT)
                .action(BatchAuditAction.DELETED)
                .oldData(Map.of("companyLogo", "logo.png"))
                .build());
    }
}