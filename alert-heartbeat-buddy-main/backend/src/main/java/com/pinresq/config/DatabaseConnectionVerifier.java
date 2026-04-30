package com.pinresq.config;

import com.zaxxer.hikari.HikariDataSource;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;

@Component
public class DatabaseConnectionVerifier {

    private static final Logger log = LoggerFactory.getLogger(DatabaseConnectionVerifier.class);

    private final DataSource dataSource;
    private final JdbcTemplate jdbcTemplate;

    public DatabaseConnectionVerifier(DataSource dataSource) {
        this.dataSource = dataSource;
        this.jdbcTemplate = new JdbcTemplate(dataSource);
    }

    @EventListener(ApplicationReadyEvent.class)
    public void logDatabaseConnectionInfo() {
        try {
            String databaseName = jdbcTemplate.queryForObject("SELECT DATABASE()", String.class);
            String port = jdbcTemplate.queryForObject("SELECT @@port", String.class);
            String hostname = jdbcTemplate.queryForObject("SELECT @@hostname", String.class);

            if (dataSource instanceof HikariDataSource hikari) {
                log.info("Connected to MySQL: jdbcUrl='{}', user='{}', database='{}', host='{}', port='{}'",
                        hikari.getJdbcUrl(),
                        hikari.getUsername(),
                        databaseName,
                        hostname,
                        port
                );
            } else {
                log.info("Connected to MySQL: database='{}', host='{}', port='{}' (DataSource: {})",
                        databaseName,
                        hostname,
                        port,
                        dataSource.getClass().getName()
                );
            }
        } catch (Exception e) {
            log.error("Database connection check failed. Verify spring.datasource.* configuration.", e);
        }
    }
}

