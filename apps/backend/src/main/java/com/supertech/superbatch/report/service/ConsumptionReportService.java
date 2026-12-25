package com.supertech.superbatch.report.service;

import com.supertech.superbatch.report.dto.ConsumptionReportRequest;
import com.supertech.superbatch.report.dto.ConsumptionReportResponse;

public interface ConsumptionReportService {

    ConsumptionReportResponse generateConsumptionReport(ConsumptionReportRequest request);
}
