package com.supertech.superbatch.plant.taglog.entity;

import java.time.LocalDateTime;
import com.supertech.superbatch.plant.tag.entity.Tag;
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

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tag_id", nullable = false)
    private Tag tag;

    @Column(name = "value", nullable = false, columnDefinition = "TEXT")
    private String value;

    @Column(name = "quality", length = 50)
    private String quality;

    @Column(name = "timestamp", nullable = false)
    private LocalDateTime timestamp;
}