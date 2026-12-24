package com.supertech.superbatch.report.service;

import com.supertech.superbatch.report.dto.ConsumptionSampleSeedResponse;
import com.supertech.superbatch.report.dto.OnOffReportRequest;
import com.supertech.superbatch.report.dto.OnOffReportResponse;
import com.supertech.superbatch.report.dto.OnOffSampleSeedRequest;

public interface OnOffReportService {
    OnOffReportResponse generateOnOffReport(OnOffReportRequest request);

    ConsumptionSampleSeedResponse seedSampleTagLogs(OnOffSampleSeedRequest request);
}
