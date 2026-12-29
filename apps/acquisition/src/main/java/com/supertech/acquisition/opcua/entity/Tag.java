package com.supertech.acquisition.opcua.entity;

import com.supertech.acquisition.opcua.enums.DeadbandType;
import com.supertech.acquisition.opcua.enums.LoggingMode;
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

    @Column(name = "tag_name", nullable = false)
    private String tagName;

    @Column(name = "opcua_server_config_id", nullable = false)
    private Long opcUaServerConfigId;

    @Column(name = "node_id", length = 500)
    private String nodeId;

    @Column(name = "data_type", nullable = false)
    private String dataType;

    @Column(name = "is_historized", nullable = false)
    private boolean isHistorized;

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

    @Column(nullable = false)
    private boolean deleted;
}
