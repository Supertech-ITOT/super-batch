alter table tag
add column opcua_server_config_id bigint not null,
add column node_id varchar(500) not null;


alter table tag
add constraint fk_tag_opcua_server_config foreign key (opcua_server_config_id) references opcua_server_config (id);


create index idx_tag_opcua_server_config_id on tag (opcua_server_config_id);


create unique index uk_tag_server_node_active on tag (opcua_server_config_id, node_id)
where
    deleted = false
    and opcua_server_config_id is not null
    and node_id is not null;