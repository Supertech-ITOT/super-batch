package com.supertech.superbatch.report.service;

import com.supertech.superbatch.report.dto.OnOffReportRequest;
import com.supertech.superbatch.report.dto.OnOffReportResponse;

public interface OnOffReportService {

    OnOffReportResponse generateOnOffReport(OnOffReportRequest request);
}
