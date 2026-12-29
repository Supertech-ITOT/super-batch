package com.supertech.superbatch.report.dto;

import java.time.LocalDateTime;
import java.util.*;
import com.supertech.superbatch.report.enums.ConsumptionGranularity;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OnOffReportResponse {
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private long totalDays;
    private LocalDateTime previousPeriodStart;
    private LocalDateTime previousPeriodEnd;
    private ConsumptionGranularity granularity;
    private boolean goodQualityOnly;
    private int dayStartHour;
    private OnOffSummary summary;
    private List<TagOnOffSeries> tags;
    private List<OnOffPeriodRow> rows;
    private List<OnOffSession> sessions;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OnOffSummary {
        private long totalRunSeconds;
        private double totalRunHours;
        private long totalOffSeconds;
        private double utilizationPercent;
        private Long previousTotalRunSeconds;
        private Double changePercent;
        private int totalStartCount;
        private long averageSessionSeconds;
        private long longestSessionSeconds;
        private long peakBucketSeconds;
        private String peakLabel;
        private String peakTagName;
        private int totalDataPoints;
        private int badQualityCount;
        private int skippedInvalidCount;
        private int periodCount;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TagOnOffSeries {
        private Long tagId;
        private String description;
        private String tagName;
        private String dataType;
        private String controlModuleName;
        private long totalRunSeconds;
        private double totalRunHours;
        private long totalOffSeconds;
        private double utilizationPercent;
        private Long previousTotalRunSeconds;
        private Double changePercent;
        private double sharePercent;
        private int startCount;
        private long averageSessionSeconds;
        private long longestSessionSeconds;
        private boolean currentlyOn;
        private String trueStateText;
        private String falseStateText;
        private int dataPoints;
        private int badQualityCount;
        private List<OnOffBucket> buckets;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OnOffBucket {
        private String key;
        private String label;
        private LocalDateTime startDate;
        private LocalDateTime endDate;
        private long runSeconds;
        private double runHours;
        private long offSeconds;
        private double utilizationPercent;
        private Long previousRunSeconds;
        private Double changePercent;
        private int startCount;
        private int dataPoints;
        private int badQualityCount;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OnOffPeriodRow {
        private String key;
        private String label;
        private LocalDateTime startDate;
        private LocalDateTime endDate;
        private long totalRunSeconds;
        private double totalRunHours;
        private Long previousTotalRunSeconds;
        private Double changePercent;
        private int startCount;
        private int dataPoints;
        private int badQualityCount;
        private Map<String, Double> tagRunHours;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OnOffSession {
        private Long tagId;
        private String description;
        private String tagName;
        private LocalDateTime startTime;
        private LocalDateTime endTime;
        private long durationSeconds;
        private double durationHours;
        private boolean running;
        private String statusText;
    }
}
