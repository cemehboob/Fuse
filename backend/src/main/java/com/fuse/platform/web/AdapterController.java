package com.fuse.platform.web;

import com.fuse.platform.domain.Adapter;
import com.fuse.platform.store.FuseConfigStore;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/adapters")
public class AdapterController {

    private final FuseConfigStore store;

    public AdapterController(FuseConfigStore store) {
        this.store = store;
    }

    @GetMapping
    public List<Adapter> list() {
        return store.findAllAdapters();
    }
}
