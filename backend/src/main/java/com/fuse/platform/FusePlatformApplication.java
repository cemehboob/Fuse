package com.fuse.platform;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class FusePlatformApplication {

    public static void main(String[] args) {
        SpringApplication.run(FusePlatformApplication.class, args);
    }
}
