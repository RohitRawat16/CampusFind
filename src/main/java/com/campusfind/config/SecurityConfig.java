
package com.campusfind.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public UserDetailsService userDetailsService(
            PasswordEncoder passwordEncoder) {

        String username =
                System.getenv("CAMPUSFIND_ADMIN_USERNAME");

        String password =
                System.getenv("CAMPUSFIND_ADMIN_PASSWORD");

        if (username == null || username.isBlank()
                || password == null || password.isBlank()) {

            throw new IllegalStateException(
                    "Set CAMPUSFIND_ADMIN_USERNAME and " +
                    "CAMPUSFIND_ADMIN_PASSWORD before starting the app."
            );
        }

        UserDetails admin = User.builder()
                .username(username)
                .password(passwordEncoder.encode(password))
                .roles("ADMIN")
                .build();

        return new InMemoryUserDetailsManager(admin);
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        CookieCsrfTokenRepository csrfRepository =
                CookieCsrfTokenRepository.withHttpOnlyFalse();

        CsrfTokenRequestAttributeHandler csrfHandler =
                new CsrfTokenRequestAttributeHandler();

        http
            .authorizeHttpRequests(auth -> auth

                // Admin APIs: ADMIN role required
                .requestMatchers("/api/items/admin/**")
                .hasRole("ADMIN")

                // Admin dashboard page
                .requestMatchers("/admin-dashboard.html")
                .hasRole("ADMIN")

                // Public item APIs
                .requestMatchers("/api/items/**")
                .permitAll()

                // Public pages and resources
                .requestMatchers(
                    "/",
                    "/index.html",
                    "/lost.html",
                    "/found.html",
                    "/post.html",
                    "/details.html",
                    "/style.css",
                    "/script.js",
                    "/admin-style.css",
                    "/admin.js",
                    "/uploads/**"
                ).permitAll()

                .anyRequest().permitAll()
            )

            .csrf(csrf -> csrf
                .csrfTokenRepository(csrfRepository)
                .csrfTokenRequestHandler((request, response, token) -> {
                    token.get();
                    csrfHandler.handle(request, response, token);
                })
                // Public student report submission only
                .ignoringRequestMatchers("/api/items")
            )

            .formLogin(form -> form
                .defaultSuccessUrl("/admin-dashboard.html", true)
                .permitAll()
            )

            .logout(logout -> logout
                .logoutSuccessUrl("/login?logout")
                .permitAll()
            );

        return http.build();
    }
}
