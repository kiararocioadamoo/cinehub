package com.cinehub.presentation.dto.request;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class AvatarUpdateRequest {

    @Size(max = 2_000_000, message = "Avatar URL too long")
    private String avatarUrl;
}
