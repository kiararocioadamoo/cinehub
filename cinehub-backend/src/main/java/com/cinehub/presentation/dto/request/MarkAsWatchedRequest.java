package com.cinehub.presentation.dto.request;

import com.cinehub.domain.model.enums.MediaType;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.Instant;

@Data
public class MarkAsWatchedRequest {

    @NotNull
    private MediaType mediaType;

    private Double rating;

    private String review;

    private Instant watchedAt;
}
