package com.supertech.superbatch.report.service;

import com.supertech.superbatch.report.dto.ConsumptionReportRequest;
import com.supertech.superbatch.report.dto.ConsumptionReportResponse;
import com.supertech.superbatch.report.dto.ConsumptionSampleSeedRequest;
import com.supertech.superbatch.report.dto.ConsumptionSampleSeedResponse;

public interface ConsumptionReportService {

    ConsumptionReportResponse generateConsumptionReport(ConsumptionReportRequest request);

    ConsumptionSampleSeedResponse seedSampleTagLogs(ConsumptionSampleSeedRequest request);
}
