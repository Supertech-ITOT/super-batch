create table
    control_module (
        id BIGSERIAL primary key,
        name varchar(255) not null,
        description varchar(500),
        control_module_type varchar(255) not null,
        equipment_id bigint not null,
        deleted boolean not null default false,
        deleted_at timestamp,
        deleted_by_id bigint,
        created_at timestamp,
        updated_at timestamp,
        constraint fk_control_module_equipment foreign key (equipment_id) references equipment (id),
        constraint fk_control_module_deleted_by foreign key (deleted_by_id) references users (id)
    );


create table
    tag (
        id BIGSERIAL primary key,
        name varchar(255) not null,
        tag_name varchar(255) not null unique,
        description varchar(500),
        data_type varchar(255) not null,
        control_module_id bigint not null,
        deleted boolean not null default false,
        deleted_at timestamp,
        deleted_by_id bigint,
        created_at timestamp,
        updated_at timestamp,
        constraint fk_tag_control_module foreign key (control_module_id) references control_module (id),
        constraint fk_tag_deleted_by foreign key (deleted_by_id) references users (id)
    );