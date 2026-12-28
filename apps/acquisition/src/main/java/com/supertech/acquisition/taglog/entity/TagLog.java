package com.supertech.acquisition.taglog.entity;

import java.time.LocalDateTime;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "tag_log")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TagLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "tag_id", nullable = false)
    private Long tagId;

    @Column(name = "value", nullable = false, columnDefinition = "TEXT")
    private String value;

    @Column(name = "quality", length = 50)
    private String quality;

    @Column(name = "timestamp", nullable = false)
    private LocalDateTime timestamp;
}