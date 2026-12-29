package com.supertech.superbatch.plant.tag.entity;

import java.time.LocalDateTime;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import com.supertech.superbatch.manager.user.entity.User;
import com.supertech.superbatch.plant.controlmodule.entity.ControlModule;
import com.supertech.superbatch.plant.opcua.entity.OpcUaServerConfig;
import com.supertech.superbatch.plant.tag.enums.DeadbandType;
import com.supertech.superbatch.plant.tag.enums.LoggingMode;
import com.supertech.superbatch.plant.tag.enums.TagDataType;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "tag")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Tag {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String description;

    @Column(nullable = false, unique = true)
    private String tagName;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "opcua_server_config_id")
    private OpcUaServerConfig opcUaServerConfig;

    @Column(name = "node_id", length = 500)
    private String nodeId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TagDataType dataType;

    @Column(name = "engineering_unit", length = 100)
    private String engineeringUnit;

    @Column(name = "is_historized", nullable = false)
    @Builder.Default
    private boolean isHistorized = false;

    @Enumerated(EnumType.STRING)
    @Column(name = "logging_mode", length = 50)
    private LoggingMode loggingMode;

    @Column(name = "logging_interval")
    private Integer loggingInterval;

    @Column(name = "deadband_value")
    private Double deadbandValue;

    @Enumerated(EnumType.STRING)
    @Column(name = "deadband_type", length = 50)
    private DeadbandType deadbandType;

    @Column(name = "true_state_text", length = 255)
    private String trueStateText;

    @Column(name = "false_state_text", length = 255)
    private String falseStateText;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "control_module_id", nullable = false)
    private ControlModule controlModule;

    @Column(nullable = false)
    @Builder.Default
    private boolean deleted = false;

    private LocalDateTime deletedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "deleted_by_id")
    private User deletedBy;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}