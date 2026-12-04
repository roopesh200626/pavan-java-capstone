package com.foodrescue.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Forwards React SPA client-side routes to index.html when served from Spring Boot.
 */
@Controller
public class SpaController {

    @GetMapping({
            "/",
            "/login",
            "/register",
            "/donor-dashboard",
            "/ngo-dashboard",
            "/volunteer-dashboard",
            "/admin-dashboard"
    })
    public String forwardSpaRoutes() {
        return "forward:/index.html";
    }
}
