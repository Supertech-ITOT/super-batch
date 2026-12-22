package com.supertech.superbatch.report.dto;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import com.supertech.superbatch.report.enums.ConsumptionCalculationMode;
import com.supertech.superbatch.report.enums.ConsumptionGranularity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConsumptionReportResponse {
    private LocalDate startDate;
    private LocalDate endDate;
    private long totalDays;
    private LocalDate previousPeriodStart;
    private LocalDate previousPeriodEnd;
    private ConsumptionGranularity granularity;
    private ConsumptionCalculationMode calculationMode;
    private String unit;
    private Double costPerUnit;
    private Double targetPerPeriod;
    private boolean goodQualityOnly;
    private int dayStartHour;
    private ConsumptionSummary summary;
    private List<TagConsumptionSeries> tags;
    private List<ConsumptionPeriodRow> rows;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ConsumptionSummary {
        private double totalConsumption;
        private Double previousTotalConsumption;
        private Double changePercent;
        private double averagePerPeriod;
        private double peakValue;
        private String peakLabel;
        private String peakTagName;
        private double minValue;
        private String minLabel;
        private Double totalCost;
        private int totalDataPoints;
        private int badQualityCount;
        private int skippedNonNumericCount;
        private int targetExceededCount;
        private int periodCount;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TagConsumptionSeries {
        private Long tagId;
        private String name;
        private String tagName;
        private String dataType;
        private String controlModuleName;
        private double totalConsumption;
        private Double previousTotalConsumption;
        private Double changePercent;
        private double averagePerPeriod;
        private double peakValue;
        private String peakLabel;
        private double minValue;
        private String minLabel;
        private double sharePercent;
        private Double totalCost;
        private int dataPoints;
        private int badQualityCount;
        private List<ConsumptionBucket> buckets;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ConsumptionBucket {
        private String key;
        private String label;
        private LocalDate startDate;
        private LocalDate endDate;
        private Double openingValue;
        private Double closingValue;
        private double consumption;
        private Double previousConsumption;
        private Double changePercent;
        private double sharePercent;
        private double varianceFromAverage;
        private Double cost;
        private int dataPoints;
        private int badQualityCount;
        private boolean targetExceeded;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ConsumptionPeriodRow {
        private String key;
        private String label;
        private LocalDate startDate;
        private LocalDate endDate;
        private double totalConsumption;
        private Double previousTotalConsumption;
        private Double changePercent;
        private double sharePercent;
        private Double cost;
        private int dataPoints;
        private int badQualityCount;
        private boolean targetExceeded;
        private Map<String, Double> tagValues;
    }
}
