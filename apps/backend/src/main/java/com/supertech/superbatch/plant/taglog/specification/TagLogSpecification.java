package com.supertech.superbatch.plant.taglog.specification;

import java.time.LocalDateTime;

import org.springframework.data.jpa.domain.Specification;

import com.supertech.superbatch.plant.taglog.entity.TagLog;

public class TagLogSpecification {

    private TagLogSpecification() {
    }

    public static Specification<TagLog> hasTagName(String tagName) {
        return (root, query, cb) -> tagName == null || tagName.isBlank()
                ? cb.conjunction()
                : cb.like(
                        cb.lower(root.get("tag").get("tagName")),
                        "%" + tagName.trim().toLowerCase() + "%");
    }

    public static Specification<TagLog> hasControlModuleId(Long controlModuleId) {
        return (root, query, cb) -> controlModuleId == null
                ? cb.conjunction()
                : cb.equal(
                        root.get("tag").get("controlModule").get("id"),
                        controlModuleId);
    }

    public static Specification<TagLog> hasEquipmentId(Long equipmentId) {
        return (root, query, cb) -> equipmentId == null
                ? cb.conjunction()
                : cb.equal(
                        root.get("tag").get("controlModule").get("equipment").get("id"),
                        equipmentId);
    }

    public static Specification<TagLog> loggedAfter(LocalDateTime startDate) {
        return (root, query, cb) -> startDate == null
                ? cb.conjunction()
                : cb.greaterThanOrEqualTo(root.get("timestamp"), startDate);
    }

    public static Specification<TagLog> loggedBefore(LocalDateTime endDate) {
        return (root, query, cb) -> endDate == null
                ? cb.conjunction()
                : cb.lessThanOrEqualTo(root.get("timestamp"), endDate);
    }
}