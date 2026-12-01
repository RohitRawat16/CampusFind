package com.campusfind.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HomeController {

    @GetMapping("/api/hello")
    public String home() {
        return "Welcome to Lost & Found Portal!";
    }
}