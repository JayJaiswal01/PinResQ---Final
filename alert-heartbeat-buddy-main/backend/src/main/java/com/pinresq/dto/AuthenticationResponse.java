package com.pinresq.dto;

public class AuthenticationResponse {
    private String token;
    private UserDto user;

    public AuthenticationResponse() {}

    public AuthenticationResponse(String token, UserDto user) {
        this.token = token;
        this.user = user;
    }

    public static AuthenticationResponseBuilder builder() {
        return new AuthenticationResponseBuilder();
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    public UserDto getUser() { return user; }
    public void setUser(UserDto user) { this.user = user; }

    public static class UserDto {
        private String id;
        private String name;
        private String email;
        private String phone;
        private String role;
        private String createdAt;

        public UserDto() {}

        public UserDto(String id, String name, String email, String phone, String role, String createdAt) {
            this.id = id;
            this.name = name;
            this.email = email;
            this.phone = phone;
            this.role = role;
            this.createdAt = createdAt;
        }

        public static UserDtoBuilder builder() {
            return new UserDtoBuilder();
        }

        // Getters and Setters
        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
        public String getCreatedAt() { return createdAt; }
        public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }

        public static class UserDtoBuilder {
            private String id;
            private String name;
            private String email;
            private String phone;
            private String role;
            private String createdAt;

            public UserDtoBuilder id(String id) { this.id = id; return this; }
            public UserDtoBuilder name(String name) { this.name = name; return this; }
            public UserDtoBuilder email(String email) { this.email = email; return this; }
            public UserDtoBuilder phone(String phone) { this.phone = phone; return this; }
            public UserDtoBuilder role(String role) { this.role = role; return this; }
            public UserDtoBuilder createdAt(String createdAt) { this.createdAt = createdAt; return this; }

            public UserDto build() {
                return new UserDto(id, name, email, phone, role, createdAt);
            }
        }
    }

    public static class AuthenticationResponseBuilder {
        private String token;
        private UserDto user;

        public AuthenticationResponseBuilder token(String token) { this.token = token; return this; }
        public AuthenticationResponseBuilder user(UserDto user) { this.user = user; return this; }

        public AuthenticationResponse build() {
            return new AuthenticationResponse(token, user);
        }
    }
}
