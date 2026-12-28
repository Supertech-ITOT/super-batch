package com.supertech.acquisition.opcua.util;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Objects;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

import org.eclipse.milo.opcua.stack.core.types.builtin.StatusCode;
import org.springframework.stereotype.Component;

import com.supertech.acquisition.opcua.entity.Tag;
import com.supertech.acquisition.opcua.enums.DeadbandType;
import com.supertech.acquisition.opcua.enums.LoggingMode;

@Component
public class OpcUaLoggingEvaluator {

    private final ConcurrentHashMap<Long, TagLogState> stateMap = new ConcurrentHashMap<>();

    /**
     * Returns the exact timestamp to log if the reading should be persisted,
     * or {@code null} if it should be skipped.
     * For PERIODIC tags, timestamps snap to exact clock boundaries (e.g. 10:00, 10:05, 10:10).
     */
    public LocalDateTime resolveLogTimestamp(Tag tag, String valueString, LocalDateTime now) {
        LoggingMode mode = tag.getLoggingMode() != null ? tag.getLoggingMode() : LoggingMode.ON_CHANGE;
        TagLogState previous = stateMap.get(tag.getId());

        if (mode == LoggingMode.PERIODIC) {
            int intervalMinutes = tag.getLoggingInterval() != null && tag.getLoggingInterval() > 0
                    ? tag.getLoggingInterval()
                    : 1;
            LocalDateTime slot = alignToIntervalSlot(now, intervalMinutes);
            if (previous == null || slot.isAfter(previous.lastTimestamp())) {
                return slot;
            }
            return null;
        }

        if (previous == null || exceedsDeadband(tag, previous.lastValue(), valueString)) {
            return now.withNano(0);
        }
        return null;
    }

    public void recordLogged(Long tagId, String valueString, LocalDateTime timestamp) {
        stateMap.put(tagId, new TagLogState(valueString, timestamp));
    }

    public void retainOnly(Set<Long> activeTagIds) {
        stateMap.keySet().retainAll(activeTagIds);
    }

    public String formatQuality(StatusCode statusCode) {
        if (statusCode == null) {
            return "UNKNOWN";
        }
        if (statusCode.isGood()) {
            return "GOOD";
        }
        if (statusCode.isBad()) {
            return "BAD";
        }
        return "UNCERTAIN";
    }

    private LocalDateTime alignToIntervalSlot(LocalDateTime now, int intervalMinutes) {
        long epochMinutes = now.toEpochSecond(ZoneOffset.UTC) / 60L;
        long alignedEpochMinutes = (epochMinutes / intervalMinutes) * intervalMinutes;
        return LocalDateTime.ofEpochSecond(alignedEpochMinutes * 60L, 0, ZoneOffset.UTC);
    }

    private boolean exceedsDeadband(Tag tag, String previousValue, String currentValue) {
        if (Objects.equals(previousValue, currentValue)) {
            return false;
        }

        Double prevNum = tryParseDouble(previousValue);
        Double currNum = tryParseDouble(currentValue);
        if (prevNum == null || currNum == null) {
            return true;
        }

        double deadband = tag.getDeadbandValue() != null && tag.getDeadbandValue() >= 0
                ? tag.getDeadbandValue()
                : 0.0;
        double delta = Math.abs(currNum - prevNum);
        if (deadband == 0.0) {
            return delta > 0.0;
        }

        DeadbandType type = tag.getDeadbandType() != null ? tag.getDeadbandType() : DeadbandType.ABSOLUTE;
        if (type == DeadbandType.PERCENTAGE) {
            if (prevNum == 0.0) {
                return currNum != 0.0;
            }
            return (delta / Math.abs(prevNum)) * 100.0 >= deadband;
        }
        return delta >= deadband;
    }

    private Double tryParseDouble(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return Double.parseDouble(value.trim());
        } catch (NumberFormatException ignored) {
            return null;
        }
    }

    private record TagLogState(String lastValue, LocalDateTime lastTimestamp) {
    }
}
