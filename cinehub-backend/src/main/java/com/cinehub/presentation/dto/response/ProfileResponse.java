package com.cinehub.presentation.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ProfileResponse {

    private String username;
    private String displayName;
    private String avatarUrl;
}
